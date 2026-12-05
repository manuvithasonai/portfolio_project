# API reference

Base path: `/api/v1`. JSON endpoints use `Content-Type: application/json` unless
the endpoint accepts a multipart upload. Protected routes accept the JWT in the
HttpOnly cookie set at login; clients must send credentials. IDs are MongoDB
ObjectIds. Validation errors return HTTP 400 with field issues. Unauthenticated
requests return 401, role/ownership failures return 403 or 404, and unexpected
production errors return a generic 500 response.

## Authentication

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/students/register` | Public | Register an inactive student; role is always `STUDENT`. |
| POST | `/auth/students/login` | Public | Student login; sets the HttpOnly JWT cookie. |
| POST | `/auth/admin/login` | Public | Admin login; sets the HttpOnly JWT cookie. |
| GET | `/auth/me` | Signed in | Get the current safe user record. |
| POST | `/auth/logout` | Signed in | Revoke the current token and clear its cookie. |
| POST | `/auth/change-password` | Signed in | Change password and revoke earlier tokens. |

## Admin students

All routes below require `ADMIN` and use `/admin` as the path prefix.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/students` | Create a student, generate Aarohan ID and one-time temporary password. |
| GET | `/students` | Search, filter, and paginate students. |
| GET | `/students/:studentId` | Read a student's safe details. |
| PATCH | `/students/:studentId` | Edit allowed student fields. |
| PATCH | `/students/:studentId/status` | Activate/deactivate an account. |
| POST | `/students/:studentId/password-reset` | Issue a temporary password requiring change. |
| GET | `/students/:studentId/projects` | View that student's projects. |
| GET | `/students/:studentId/performance` | View that student's performance. |

## Student profile and projects

All routes below require an active `STUDENT` session. Profile paths are under
`/student`; project paths are under `/student/projects`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET/PATCH | `/profile` | Read/update own permitted profile fields. |
| PUT | `/profile/skills` | Replace skills list. |
| PUT | `/profile/github` | Set GitHub profile URL. |
| PUT | `/profile/linkedin` | Set LinkedIn profile URL. |
| PATCH | `/profile/portfolio` | Change public settings and portfolio slug. |
| POST/DELETE | `/profile/photo` | Upload/remove profile photo (`file`, multipart). |
| POST/DELETE | `/profile/resume` | Upload/remove resume PDF (`file`, multipart). |
| POST/GET | `/projects` | Create/list own projects. |
| GET/PATCH/DELETE | `/projects/:projectId` | Read/update/delete an owned project. |
| POST | `/projects/:projectId/screenshots` | Upload screenshots (`files`, multipart). |
| DELETE | `/projects/:projectId/screenshots/:screenshotId` | Remove screenshot. |

## Admin project review

All routes require `ADMIN` under `/admin/projects`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | List/search/filter projects. |
| GET | `/:projectId` | Read a project. |
| POST | `/:projectId/verify` | Verify a project. |
| POST | `/:projectId/reject` | Reject with a reason. |
| PATCH | `/:projectId/score` | Assign/update project score. |

## Marks and assessments

Admins use `/admin/performance`; students use `/student` and can only see their
own saved records.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST/GET | `/admin/performance/assessments` | Admin | Create/list assessments. |
| PATCH | `/admin/performance/assessments/:assessmentId` | Admin | Update assessment metadata. |
| POST/GET | `/admin/performance/marks` | Admin | Record/list marks. |
| PATCH | `/admin/performance/marks/:markId` | Admin | Update a saved mark. |
| GET | `/admin/performance/students/:studentId/performance` | Admin | View one student's performance. |
| GET | `/student/marks` | Student | List own marks. |
| GET | `/student/assessment-history` | Student | Read own assessment history. |
| GET | `/student/performance` | Student | Read own aggregate and skills progress. |

## Certificates

Student routes are under `/student/certificates`; admin routes are under
`/admin/certificates`. Student records are private to their owner.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST/GET | `/student/certificates` | Student | Create/list own certificate metadata. |
| POST | `/student/certificates/:certificateId/file` | Student | Upload/replace own PDF (`file`, multipart). |
| GET | `/student/certificates/:certificateId/download` | Student | Download own certificate. |
| DELETE | `/student/certificates/:certificateId/file` | Student | Remove own certificate file. |
| POST/GET | `/admin/certificates` | Admin | Assign/list certificate records. |
| POST | `/admin/certificates/:certificateId/file` | Admin | Upload/replace PDF (`file`, multipart). |
| GET | `/admin/certificates/:certificateId/download` | Admin | Download a certificate. |
| POST | `/admin/certificates/:certificateId/revoke` | Admin | Revoke record with optional reason. |
| DELETE | `/admin/certificates/:certificateId` | Admin | Delete record and associated Cloudinary file. |

## Public and analytics

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/public/portfolio/:slug` | Public | Read only explicitly public profile and verified public projects. |
| GET | `/admin/analytics` | Admin | MongoDB-derived totals, activity, technology, and performance aggregates. |

For request schemas, filters, response fields, upload limits, and security
behavior, see the corresponding sections in [README.md](README.md).
