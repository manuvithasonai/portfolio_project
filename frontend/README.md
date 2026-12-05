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

The Axios client in `src/api/client.js` uses `http://localhost:5000/api/v1` by default. All future API modules should live under `src/api/` and use this shared client.

`API-CONTRACT.md` was not present in the repository. The current dashboard content is preview/sample content and is marked as such in the interface. No API routes, payloads, response fields, status values, JWT claims, or authentication flows have been guessed. The API client is configured with the required base URL but no feature API requests are made until the agreed contract is available. There is no fake login or locally simulated persistence.

## Included views

- Overview with progress charts, weekly focus, activity, and skill snapshots
- Portfolio with project search, status filters, and a Zod-validated add-project form
- Performance report with growth chart and skills breakdown
- Achievements gallery
- Profile preview, language selection, and notification preview

English, Telugu, and Hindi translation resources are in `src/locales/`. The language selector applies changes immediately and remembers the selection in browser local storage. Language persistence does not store passwords or authentication credentials.

## Backend contract dependency

The requested authenticated dashboards, role guards, user/project CRUD, verification, marks, file uploads, and public portfolio require the backend's exact `API-CONTRACT.md`. Those features cannot be connected safely without endpoint paths, request/response shapes, JWT transport and refresh rules, and the backend's exact role/status values. Add the agreed contract before wiring those API integrations.

## Build and deployment

Run `npm run build` to generate the static site in `dist/`. Deploy the contents of `dist/` to a static host configured to serve `index.html` for client-side routes. Configure `VITE_API_BASE_URL` at build time to the backend API base URL.
