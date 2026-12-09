# Aarohan frontend

A responsive student portfolio and performance dashboard built with React, Vite, Tailwind CSS, React Router, Axios, React Hook Form, Zod, Recharts, Lucide, and react-i18next.

## Run locally

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` to configure the API base URL:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

The Axios client in `src/api/client.js` uses `http://localhost:5000/api/v1` by default and sends the backend's HttpOnly authentication cookie.

The sign-in and student registration screens use the existing backend authentication routes. Dashboard content remains preview/sample content and is marked as such in the interface; it is not connected to account-specific data yet.

## Included views

- Overview with progress charts, weekly focus, activity, and skill snapshots
- Portfolio with project search, status filters, and a Zod-validated add-project form
- Performance report with growth chart and skills breakdown
- Achievements gallery
- Profile preview, language selection, and notification preview

English, Telugu, and Hindi translation resources are in `src/locales/`. The language selector applies changes immediately and remembers the selection in browser local storage. Language persistence does not store passwords or authentication credentials.

## Sign-in and roles

The sign-in screen supports separate student and admin login flows. Students can register from the sign-in page; newly registered accounts remain inactive until an administrator activates them. Login sessions use the backend's HttpOnly cookie, and accounts marked for a required password change are prompted to set a new password before entering the app.

Admin accounts cannot be created through public sign-up. Provision the initial administrator from the backend's trusted environment with `npm run seed:admin` as described in the backend README. Admin login uses that provisioned account.

The dashboard pages are still preview/sample content and are not yet connected to student or admin data APIs.

## Backend contract dependency

The authenticated dashboards, role-specific management pages, project CRUD, verification, marks, file uploads, and public portfolio still need their API integrations. Connect them using the backend's existing endpoint documentation and exact request/response shapes; do not infer endpoint paths or payloads.

## Build and deployment

Run `npm run build` to generate the static site in `dist/`. Deploy the contents of `dist/` to a static host configured to serve `index.html` for client-side routes. Configure `VITE_API_BASE_URL` at build time to the backend API base URL.
