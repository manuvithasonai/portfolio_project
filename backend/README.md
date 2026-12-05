# Aarohan backend

Express API foundation for the Aarohan Student Portfolio & Performance Management Platform. It uses MongoDB/Mongoose, JWT and bcrypt support dependencies, Zod configuration validation, Helmet, rate limiting, CORS, Multer, and Cloudinary.

The application API currently includes authentication and admin student management routes under `/api/v1`.

## Setup

1. Use Node.js 20 or newer and start MongoDB.
2. Run `npm install` from this directory.
3. Copy `.env.example` to `.env` and set a long random JWT secret, MongoDB URI, frontend CLIENT_URL, and Cloudinary credentials.
4. Run `npm run dev`.

The API will listen on `http://localhost:5000`. Keep `.env` private.

See [API.md](API.md) for the endpoint and access-control reference.

## Database

Set MONGODB_URI to a local MongoDB database (for example, mongodb://127.0.0.1:27017/aarohan) or a MongoDB Atlas connection string. Models for users, projects, marks, certificates, assessments, notifications, and audit logs live in src/models; each has createdAt and updatedAt timestamps. Declared indexes are built at startup in every environment, including unique username, email, Aarohan ID, and portfolio slug indexes, plus project owner and status indexes. Existing duplicate values must be resolved before unique indexes can be created.

## Initial admin account

Public/student creation always assigns the `STUDENT` role. Do not add an
unrestricted admin signup endpoint. Create the first authorized admin from a
trusted deployment environment or the server's private shell:

1. Set `MONGODB_URI`, `ADMIN_NAME`, `ADMIN_USERNAME`, `ADMIN_EMAIL`, and a
   strong `ADMIN_PASSWORD` (at least 12 characters and no more than 72 UTF-8
   bytes) in the backend environment. Do not commit these values.
2. From `backend`, run `npm run seed:admin` once. The script hashes the password
   with bcrypt, marks the account to require a password change at first sign-in,
   and skips creation if an admin already exists.
3. Remove `ADMIN_PASSWORD` from the environment after the seed completes and
   securely deliver the initial credential to the authorized administrator.

The script never updates an existing account. If a student already uses the
configured username or email, choose unused values before running the seed.

## Authentication API

Authentication routes are mounted under `/api/v1/auth`:

- `POST /students/register` creates an inactive `STUDENT`; an admin must activate it.
- `POST /students/login` and `POST /admin/login` authenticate the matching role.
- `GET /me` returns the current safe user profile.
- `POST /logout` revokes the current token. `POST /change-password` changes the
  password and revokes previous tokens; it also completes a required temporary
  password change.

Successful login sets a `HttpOnly`, `SameSite=Strict` cookie; production adds
the `Secure` flag. Browser clients must send requests with credentials enabled.
JWTs contain the user ID (`sub` and `userId`) and role, and `protect` validates
the signature, expiry, account status, role, and token version. `authorizeAdmin`
and `authorizeStudent` enforce role access. Password hashes are excluded from
queries by default and are never included in response payloads.

## Admin student management API

All endpoints below are under `/api/v1/admin` and require an authenticated
`ADMIN`:

- `POST /students` creates an active student, generates a unique Aarohan ID and
  temporary password, and returns the temporary password once. The account role
  is always `STUDENT`, and `mustChangePassword` is set.
- `GET /students` lists students with `page`, `limit`, `q`, `searchBy` (`name`,
  `aarohanId`, or `username`), `isActive`, `course`, and
  `mustChangePassword` filters.
- `GET /students/:studentId` views a student's details; `PATCH` on that path
  edits profile and account identity fields.
- `PATCH /students/:studentId/status` accepts `{ "isActive": true|false }` to
  activate or deactivate an account. Deactivation revokes existing JWTs.
- `POST /students/:studentId/password-reset` generates a new temporary
  password, revokes existing JWTs, and returns that password once. Send it to
  the student through a separate secure channel.
- `GET /students/:studentId/projects` returns that student's paginated projects.
- `GET /students/:studentId/performance` returns marks and an aggregate score
  summary.

Student responses never include password hashes. Temporary passwords are
returned only in the successful create/reset response and are never persisted
in plaintext.

## Student profile API

Student profile endpoints are under `/api/v1/student` and require an active
`STUDENT` session:

- `GET /profile` gets the signed-in student's profile; `PATCH /profile` updates
  full name, phone, course, or preferred language.
- `PUT /profile/skills` accepts `{ "skills": ["...", "..."] }`.
- `PUT /profile/github` and `PUT /profile/linkedin` update the matching HTTPS
  profile URL.
- `PATCH /profile/portfolio` updates `portfolioUrl` and/or `portfolioSlug`.
- `POST /profile/photo` and `POST /profile/resume` accept multipart form data
  with a `file` field. Photos accept JPEG, PNG, or WebP up to 5 MB; resumes
  accept PDF up to 10 MB. These uploads require Cloudinary credentials.

Every update uses a strict field allowlist. Students cannot change Aarohan ID,
role, account permissions, marks, verification state, or project scores through
these routes. Configure Cloudinary in the backend environment before enabling
uploads.

## Project management API

Student project endpoints are under `/api/v1/student/projects` and require a
student session. Students can create projects, list/filter their own projects,
read by ID, update their own details, and delete their own projects. Ownership
is taken from the authenticated session and is never accepted from the request.
The project payload includes the requested project fields; `slug` is generated
from `projectName` when omitted. GitHub URLs must use HTTPS on github.com;
deployment and screenshot URLs must use HTTPS.

Admin project endpoints are under `/api/v1/admin/projects` and require an
admin session. `GET /` lists all projects with pagination and status/search
filters; `GET /:projectId` views one project; `POST /:projectId/verify` marks
it verified; `POST /:projectId/reject` requires `{ "reason": "..." }`; and
`PATCH /:projectId/score` accepts `{ "projectScore": 0-100 }` for verified
projects. Editing project content after verification or rejection returns its
verification status to `PENDING`. Verification and score fields cannot be set
by student create/update requests.

## Cloudinary asset handling

The backend uploads to Cloudinary using `CLOUDINARY_CLOUD_NAME`,
`CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`; configure all three on the
server only. Uploads use in-memory buffers and are not written to the local
filesystem. Profile photos and project screenshots use the `image` resource
type; resumes and certificate PDFs use `raw`. Images are JPEG, PNG, or WebP;
PDF uploads are checked by MIME type and file signature. Profile photos are
limited to one file per request and 5 MB, screenshots to 10 files per request
and 5 MB each, and resume/certificate PDFs to one file per request and 10 MB.

Cloudinary `secure_url` and `public_id` values are stored in MongoDB. Public IDs
are omitted from API responses. Uploads and deletions require the authenticated
student to own the relevant profile, project, or certificate. Replacing or
removing an asset updates MongoDB and then deletes the previous Cloudinary
asset; responses include `assetCleanupPending` if Cloudinary cleanup needs a
retry. Project deletion and certificate deletion also remove their uploaded
assets on a best-effort basis.

Project screenshot files use `POST /api/v1/student/projects/:projectId/screenshots`
with multipart `files` (up to 10), and are removed with
`DELETE /api/v1/student/projects/:projectId/screenshots/:screenshotId`. Certificate
metadata can be created/listed at `/api/v1/student/certificates`; upload a file
with `POST /:certificateId/file`, remove it with `DELETE /:certificateId/file`,
or delete the certificate and its file with `DELETE /:certificateId`.

## Marks and performance

Admins manage assessment definitions and marks under `/api/v1/admin/performance`.
Assessments use the categories `JAVASCRIPT`, `REACT`, `NODE_JS`, `MONGODB`,
`PYTHON_AIML`, `PROJECT`, `MOCK_INTERVIEW`, and `ATTENDANCE`. Create an
assessment with a title, category, and positive `maximumMarks`; then record a
student mark with `studentId`, `assessmentId`, and `obtainedMarks`. Admins can
update assessment details and marks. Once marks exist, an assessment's category
and maximum marks are locked so saved mark snapshots remain valid.

Students can read only their own records under `/api/v1/student`: `GET /marks`
returns paginated marks, `GET /assessment-history` returns their saved,
assessment-linked history, and `GET /performance` returns overall percentage
and progress by category. Percentages use each saved mark's obtained and maximum
values. Empty history returns no skill rows and a null overall percentage; the
API creates no default or synthetic marks.

## Certificate management

Students can create/list their own certificate records under
`/api/v1/student/certificates`, upload or replace their own PDF at
`POST /:certificateId/file`, download it at `GET /:certificateId/download`, and
remove only the file with `DELETE /:certificateId/file`. Students cannot delete
or revoke the certificate record.

Admins can assign a certificate with `POST /api/v1/admin/certificates` using a
`studentId` and certificate metadata, list all records with `GET /`, upload or
replace its PDF with `POST /:certificateId/file`, and download it with
`GET /:certificateId/download`. `POST /:certificateId/revoke` revokes a record
with an optional reason; `DELETE /:certificateId` permanently removes the
record and attempts to delete its Cloudinary asset. Admin routes require an
admin session. Download endpoints redirect to a Cloudinary attachment URL.

## Public portfolios

`GET /api/v1/public/portfolio/:slug` serves a portfolio only when its student
is active and has enabled `portfolioIsPublic`. It includes profile fields
selected for public display and only projects marked `isPublic` with
`verificationStatus: VERIFIED`. It does not return marks, audit logs, project
scores, verification metadata, owner IDs, or private projects.

Students configure visibility at `PATCH /api/v1/student/profile/portfolio` with
`portfolioIsPublic`, `portfolioShowEmail`, and/or `portfolioShowPhone` (alongside
`portfolioUrl` or `portfolioSlug`). Portfolios default to private. Enabling
public visibility without an existing slug generates a unique slug from the
student username. Email and phone are omitted unless their respective show flag
is explicitly enabled.

## Admin analytics

`GET /api/v1/admin/analytics` requires an admin session and runs MongoDB
aggregation pipelines against users, projects, and saved marks. It returns
student totals and account states; project totals by status and verification;
average score for verified projects with an admin-assigned score; student
performance overall and by assessment category; project technology counts; and
monthly registrations, project creation, and mark updates for the last 12 months.
Months without recorded activity are omitted. Empty datasets return zero counts
and null percentages/averages where no denominator or scored record exists.

## Security controls

The API applies Helmet, an explicit CORS origin allowlist, global and
credential-route rate limits, strict Zod request schemas, and a request guard
that rejects MongoDB operator/dotted keys in request bodies and query strings.
JWTs are signature/expiry/role/account/version checked in `protect`; role and
ownership checks are enforced on protected routes. Passwords use bcrypt,
uploads use memory buffers with type/signature, size, count, and owner checks,
and production error responses replace internal 5xx details with a generic
message without returning stack traces.

Admin logins, logouts, password changes, student management, project review and
scoring, assessment/mark changes, and certificate assignment/upload/revocation
or deletion are written to `auditlogs`. Audit entries record the acting admin,
resource, action, request IP/user agent, and limited change metadata; passwords
and file contents are never included.

## Production deployment

1. Provision a Node.js 20+ service and a MongoDB Atlas database (or a private
   managed MongoDB deployment). Use a database user restricted to this database
   and configure the database network allowlist for the backend host.
2. Deploy the `backend` directory as the service root. Install dependencies
   with `npm ci` when a lockfile is available, otherwise use `npm install`.
   Start with `npm start` (the entry point is `src/server.js`).
3. Configure `NODE_ENV=production`, `PORT` as supplied by the host,
   `MONGODB_URI`, a unique random `JWT_SECRET` of at least 32 characters,
   `JWT_EXPIRES_IN`, and `CLIENT_URL` with the exact browser origin(s) allowed
   to call the API. Multiple origins may be comma-separated. Configure all
   three Cloudinary variables to enable uploads. Set secrets only in the host's
   secret/environment settings; do not deploy `.env` files.
4. Deploy the API behind HTTPS. The production JWT cookie is marked `Secure`,
   so browser authentication requires HTTPS. Ensure the proxy forwards the
   original client IP correctly if rate limiting should use it.
5. Run `npm run seed:admin` once from a trusted deployment shell after setting
   `ADMIN_NAME`, `ADMIN_USERNAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. Remove
   the temporary `ADMIN_PASSWORD` secret after successful seeding. Never expose
   seed credentials in build logs.
6. Confirm startup reports a MongoDB connection and that model indexes were
   created. Review the host logs for startup errors; do not expose internal
   error details to clients.

Keep `JWT_SECRET` stable while existing sessions need to remain valid. Rotate
it deliberately to invalidate all current sessions. Back up MongoDB and
configure Cloudinary access/retention separately according to operational
needs.

