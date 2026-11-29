# ControlHub — centralized website admin

React 18, TypeScript, Vite, Tailwind, React Router, TanStack Query, Axios, React Hook Form/Zod, Recharts, Lucide, Tiptap and Radix dialog primitives. The existing reusable UI has been retained and extended with an accessible shadcn-style Radix modal (focus trapping, Escape, focus restoration).

## Run

```powershell
Copy-Item .env.example .env
npm.cmd ci
npm.cmd run dev
```

Set `VITE_API_BASE_URL=http://localhost:3000/api`. Start the sibling `../akeem-admin-BE` project using its README, migrate/seed the database, and sign in with that backend's bootstrap admin credentials. Configure backend `CORS_ORIGINS` to include the exact frontend origin, normally `http://localhost:5173`. No default passwords or mock fallback data are embedded in the app.

```powershell
npm.cmd run build
npm.cmd run preview
npm.cmd run test:e2e
```

Browser tests use installed Microsoft Edge and intercepted API fixtures. They verify frontend behavior and API request contracts; they do not establish that a deployed backend/database/storage service works. To use bundled Chromium instead, remove `launchOptions.channel` from `playwright.config.ts` and install Playwright Chromium.

## Backend contract

Integration follows the sibling backend's controllers, DTOs and OpenAPI:

- `/admin/auth/login`, `/refresh`, `/logout`: login returns tokens, without a user object. Display email comes from the submitted login. Both tokens stay in memory; reload requires login. Refresh requests are serialized, and logout clears query caches. Persistent production sessions require a trusted BFF with secure HttpOnly refresh cookies; this backend currently does not provide one.
- `/admin/websites` returns assigned websites with UUID IDs. Website counts and names are live, never hardcoded to four placeholder entries.
- `/admin/dashboard` supplies totals, recent records and application statuses. Six monthly date-filtered aggregate calls provide exact UTC trends without downloading personal records. Date filters on contact tables use the browser's local day boundaries.
- Lists return `{data,total,page,limit}`. Filters omit `all`; statuses use the backend's capitalized enums.
- Create jobs with `POST /admin/websites/:websiteId/jobs`, update with `PUT /admin/jobs/:id`, publish/unpublish/close with `PATCH /admin/jobs/:id/status`. Unpublish means `Draft`. Website ownership is immutable during editing. Publishing is a separate request; if it fails, the saved job ID is retained for retry without duplicate creation.
- CVs are fetched as authenticated blobs from `/admin/applications/:id/cv`. PDFs can be previewed; PDF/DOC/DOCX can be downloaded. No storage URLs are used.
- Viewer write restrictions are enforced by the backend and errors are surfaced; the current login endpoint provides no role/profile, so the client does not guess a role.

Dashboard, websites, contacts, jobs, applications, analytics and settings are under `/dashboard`. Dedicated website URLs use real UUIDs: `/dashboard/websites/:id`. The global website filter carries across pages. Settings supports appearance and account sign-out; account/website administration is delegated to backend administrators. The notification panel shows actual activity totals rather than pretending to offer an unread notification feed.

## Public website integration

Reusable components are in `src/public/components.tsx`; four configured examples are in `src/public/examples.tsx`. Public requests use a separate Axios client with no admin credentials. Components work without Router or QueryClient providers. Include `src/styles.css` and Tailwind content scanning for these components, or replace their UI primitives with those from the host website.

```tsx
import { ContactForm, CareersPage, JobDetails, JobApplicationForm } from './public/components'

const config = {
  websiteSlug: 'website-2', // actual backend-seeded slug
  apiBaseUrl: 'https://api.example.com/api',
  getCaptchaToken: async (action: 'contact' | 'apply') => {
    return obtainFreshTurnstileToken(action) // implement with your website's Turnstile widget
  },
}

<ContactForm {...config} />
<CareersPage {...config} />
<JobDetails {...config} jobId="actual-job-uuid" />
<JobApplicationForm {...config} jobId="actual-job-uuid" />
```

Use a fresh CAPTCHA token per submission with the `contact` or `apply` action. The backend requires CAPTCHA in production and verifies the hostname against the stored website domain. Development can omit the callback when backend CAPTCHA is disabled. Public CV uploads are multipart with `applicantName`, `email`, optional `phone`, `coverLetter`, `captchaToken`, and `cv`. The default client CV limit is 5 MiB, matching the backend default; update both if your deployment changes it. The server remains authoritative for document validation.

Rich text is sanitized on rendering with DOMPurify. The same renderer should be used on public careers pages. Website 2 postings use Website 2's ID at creation and Website 2's slug when fetched publicly; visibility and tenant boundaries are enforced by the backend.

## Deployment

Serve `dist/` with SPA fallback to `index.html`, over HTTPS. Build with the correct `VITE_API_BASE_URL`; Vite environment values are public. Keep credentials and secrets in the backend. This task changes the frontend only and does not deploy it or alter backend data.
