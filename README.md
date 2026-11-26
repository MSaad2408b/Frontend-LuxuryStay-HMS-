# LuxuryStay — Frontend

React client for the LuxuryStay hotel system: a warm **guest portal** for booking and staying, and a dense **operations console** for the people running the floor. Both talk to the Express/Mongo API in [`../backend`](../backend/README.md).

| | |
| --- | --- |
| Build | Vite 5 · React 18 |
| Styling | Tailwind CSS 3 with custom tokens — no component library |
| Routing | React Router 6 with role-protected route groups |
| Data | Axios (token + refresh interceptor) · TanStack Query 5 |
| State | Zustand (session, UI shell) |
| Forms | react-hook-form + Zod, mirroring the backend's Joi rules |
| Charts | Recharts |
| Icons | lucide-react · Toasts: Sonner · Motion: Framer Motion |

---

## 1. Requirements

- **Node.js 18+**
- The backend running at `http://localhost:5000` (see [`../backend/README.md`](../backend/README.md))
- A MongoDB instance with at least one admin account and some rooms — otherwise the console looks empty by design

## 2. Quick start

```bash
npm install
copy .env.example .env      # Windows
# cp .env.example .env      # macOS / Linux
npm run dev                 # http://localhost:5173
```

The backend's CORS allowlist already includes `http://localhost:5173`. If you change the frontend port, update `CORS_ORIGINS` on the server as well.

### Environment

| Variable | Default | Notes |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000` | No trailing slash; read in `src/api/client.js` |

Only variables prefixed with `VITE_` reach the browser. Never put secrets here.

### Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Vite dev server on 5173 (`strictPort`) |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |

`strictPort: true` is deliberate: if Vite moved to 5174, the origin would no longer match the backend CORS list and every API call would fail.

## 3. Screens

**Auth**

- Login — split screen: photograph and quote on the left, form on the right.
- Register — guest-only, with privacy consent and a plain-language policy dialog.
- Forgot password / Reset password — dev builds surface the reset token when SMTP is not configured.

**Guest portal** (`/stay`)

- Home — welcome hero, next stay, onboarding checklist, feature grid, featured rooms, recent stays.
- Rooms — catalogue with type, party size and price sorting.
- Room detail — gallery, amenities, live availability check, booking panel.
- My stays — upcoming / past / cancelled, cancel with confirmation.
- Stay detail — step timeline, key card, payment summary, service shortcuts.
- Invoices — list + detail dialog + authenticated print.
- Services — room service, wake-up calls, transport, laundry; request history.
- Feedback — star rating, category, optional stay link.
- Profile — details, password, notification preferences, privacy (consent, export, delete).
- Help — contact options, FAQ, message the desk, report a room issue.
- Notifications.

**Operations console** (`/admin`)

- Overview — KPIs, revenue chart, room-status donut, bookings by status, arrivals/departures, system health, open work.
- Bookings — filters, create with live availability, detail with check-in/out and cancellation.
- Rooms — inventory, rates, status changes, soft deactivate.
- Invoices — raise, add charges, record payment, print, email.
- Housekeeping — three-column board, task creation, status transitions.
- Maintenance — report, prioritise, resolve.
- Service requests — status and billable cost.
- Feedback — read and reply.
- Reports — date ranges, revenue, occupancy by type, pricing suggestions, forecast, custom report, CSV exports.
- Audit log — server-paginated, filterable.
- Users & roles — create staff, edit, permissions, activate/deactivate.
- Settings — key/value system settings.
- Profile, Notifications.

**Shared** — 404 with a custom illustration, full-screen loading, error boundary, empty/error states.

## 4. Roles and routing

The backend has five roles, not two. The console adapts navigation and actions per role; the guest area is only for `guest`.

| Role | Lands on | Sees |
| --- | --- | --- |
| `admin` | `/admin/overview` | Everything, including users, roles, settings, audit |
| `manager` | `/admin/overview` | Reports, audit, feedback and operations — no user management |
| `receptionist` | `/admin/bookings` | Bookings, rooms, invoices, housekeeping, maintenance, service requests |
| `housekeeping` | `/admin/housekeeping` | Housekeeping, maintenance, profile — bookings and rooms are front-desk surfaces and redirect back to the board |
| `guest` | `/stay` | Rooms, own bookings, invoices, services, feedback, profile, help |

Guards live in `src/routes/guards.jsx`:

- `ProtectedRoute` → `/login` when there is no session.
- `AdminRoute` → guests go to `/stay`.
- `GuestRoute` → staff go to their role home.
- `RequireRole` / `RequirePermission` → a “Not on your floor” panel instead of a raw 403.
- `OpsOnly` → housekeeping is redirected away from bookings and rooms.

## 5. Backend API mapping

Every screen reads or writes a real endpoint. Base path `/api`.

| Screen | Endpoints used |
| --- | --- |
| Login | `POST /auth/login` |
| Register | `POST /auth/register` |
| Forgot / reset | `POST /auth/forgot-password`, `POST /auth/reset-password` |
| Session boot | `GET /auth/me`, `POST /auth/refresh`, `POST /auth/logout` |
| Admin overview | `GET /admin/overview`, `GET /admin/health`, `GET /reports/dashboard`, `GET /reports/revenue`, `GET /bookings` |
| Users & roles | `GET /users`, `POST /users`, `PUT /users/:id`, `PUT /users/:id/permissions`, `PATCH /users/:id/deactivate\|activate`, `GET /users/guests` |
| Rooms | `GET /rooms`, `GET /rooms/stats`, `POST /rooms`, `PUT /rooms/:id`, `PATCH /rooms/:id/status`, `DELETE /rooms/:id` |
| Bookings | `GET /bookings`, `GET /bookings/:id`, `POST /bookings`, `PATCH /bookings/:id/cancel\|check-in\|check-out`, `GET /rooms/availability/search` |
| Invoices | `GET /invoices`, `GET /invoices/:id`, `POST /invoices`, `POST /invoices/:id/charges`, `PATCH /invoices/:id/payment`, `GET /invoices/:id/print`, `POST /invoices/:id/send-email` |
| Housekeeping | `GET /housekeeping`, `POST /housekeeping`, `PUT /housekeeping/:id` |
| Maintenance | `GET /maintenance`, `POST /maintenance`, `PUT /maintenance/:id` |
| Service requests | `GET /service-requests`, `POST /service-requests`, `PUT /service-requests/:id` |
| Guest feedback | `GET /feedback`, `POST /feedback`, `PATCH /feedback/:id/reply` |
| Reports | `GET /reports/dashboard\|revenue\|revenue/by-service\|occupancy\|occupancy/by-type\|feedback\|analytics/forecast\|analytics/pricing\|custom`, CSV `…/export` |
| Audit log | `GET /audit-logs` (server-paginated) |
| Settings | `GET /settings`, `PUT /settings`, `DELETE /settings/:id` |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`, `DELETE /notifications/:id`, `GET\|PUT /notifications/preferences` |
| Privacy | `GET\|PUT /privacy/consent`, `GET /privacy/export`, `DELETE /privacy/me` |
| Profile | `PUT /auth/profile`, `PUT /auth/change-password` |

## 6. Auth flow

1. Login returns a 2-day access JWT and a 30-day opaque refresh token.
2. `src/api/client.js` attaches `Authorization: Bearer …` to every request.
3. On `401`, one refresh call is shared across all queued requests; the new pair is written to Zustand and the original requests retry once.
4. A failed refresh clears the session and redirects to `/login?expired=1`.
5. Logout blacklists the access token server-side, revokes refresh tokens, and clears the React Query cache so the next user cannot see the previous session's data.
6. The session is persisted in `localStorage` under `luxurystay.auth`; on boot the app re-validates it with `GET /auth/me`.

## 7. Project structure

```
src/
  api/          client.js (interceptors), endpoints.js (one function per route)
  assets/       logo.svg
  components/   ui primitives — Button, Card, DataTable, Modal, Dropdown, confirm, …
  features/
    admin/      one file per console screen
    guest/      one file per guest screen
    auth/       login, register, forgot, reset
    shared/     notifications page + preferences (used by both shells)
  hooks/        useAuth, usePermissions, useDocumentTitle, useDebounce, useMediaQuery
  layouts/      AdminLayout, GuestLayout, AuthLayout, adminNav
  pages/        LoadingScreen, NotFound, NoAccess
  routes/       guards.jsx
  store/        authStore (persisted), uiStore
  utils/        format, constants, validation (Zod), cn
```

## 8. Design decisions

**Two products, one primitive set.** `Card`, `Input`, `Button`, `Modal` and `DataTable` read from CSS variables (`--surface`, `--border`, `--text`, `--radius-card`) redefined by `.theme-admin` and `.theme-guest`. The admin console is not a recoloured guest site: density, type scale, radii, shadows, navigation and copy all change.

**Admin — control room.** Ink navy `#0B1220`, a 248 px collapsible rail (76 px icon rail when collapsed), 13 px body text, 12 px card radius, tabular numerals, and amber `#F59E0B` reserved for primary actions and live state. Tables are the main surface, so they get sticky action columns, responsive column hiding and client-side sort/search/pagination. `⌘K` opens a command palette; the sidebar footer shows a live `/api/health` dot.

**Guest — welcome lobby.** Paper `#FAFAF9`, 16 px radii, real photography, a 24–48 px rhythm and one clay accent. The home page is built around a welcome hero, the next stay, a short checklist and rooms — not a dashboard of counters. Copy is written for a person (“The kettle is on, the beds are made”), never “Welcome to your AI-powered dashboard”.

**Typography.** Sora for display, Inter for UI — the two-font limit. Money and table numbers use `font-variant-numeric: tabular-nums` so columns line up.

**Motion.** Framer Motion only for page fades (150 ms), modal entry (160 ms) and the mobile drawer. Hover lifts are CSS transitions. Nothing bounces.

**Imagery.** Fixed Unsplash photo IDs mapped to room types (never random endpoints), DiceBear avatars, and hand-built SVG illustrations for empty states, the 404 door and the logo. `src/assets/logo.svg` is the standalone wordmark; the in-app logo is inline SVG so it can flip between light and dark surfaces.

**States are designed, not defaulted.** Every list has a loading skeleton matching its layout, a specific empty state with an action, and an error state with retry. Every mutation shows a toast; every destructive action asks first through one shared `confirm()` dialog.

## 9. Responsive behaviour

- Admin rail collapses to 76 px on desktop and becomes an overlay drawer below 1024 px.
- Admin tables hide secondary columns below `xl` and keep row actions in a sticky column; the table scrolls inside its card.
- Guest cards go 3 → 2 → 1 columns; the guest header becomes a bottom tab bar below 768 px.
- Verified with no horizontal page overflow at 375, 768, 1024 and 1440 px.

## 10. Accessibility

- Visible focus rings per theme; a “Skip to content” link in the console.
- Icon-only buttons carry `aria-label`; dialogs are labelled and close on `Esc`; dropdowns expose `aria-haspopup` / `aria-expanded`.
- Tables use real `<th>` scopes; forms use labels, `aria-invalid` and inline error text.
- Colour is never the only signal — status badges always include a label and a dot.

## 11. Backend constraints the UI works around

- **No user delete endpoint.** The destructive action is Deactivate (`PATCH /users/:id/deactivate`); rooms are soft-deleted too.
- **No guest endpoint for reading own feedback.** Guests submit and see a confirmation; history is not exposed by the API.
- **Invoice print is authenticated HTML.** It is fetched with the Bearer token and written into a new window, not opened as a plain link.
- **No server pagination** except audit logs, so other tables paginate client-side.
- **Rooms have no image field.** Photos are chosen deterministically from the room type.
- **No public settings endpoint.** Money is formatted as USD in the client and the hotel's `currency` setting is not readable here; if you change currency, update `money()` in `src/utils/format.js`.
- **Consent is enforced server-side.** Bookings, service requests and feedback return 403 without `privacyConsent.privacyPolicy`; the UI shows an inline prompt and updates the session after acceptance.
- **Auth rate limit is 20 requests / 15 minutes.** Repeated sign-ins during testing produce “Too many requests, please try again later.” — wait for the window to reset.

## 12. Local review data

The local development database used to verify this build contains review accounts, six rooms and sample bookings/requests. These are **local only** and should be removed or renamed before any real deployment.

| Account | Password | Role |
| --- | --- | --- |
| `admin@luxurystay.dev` | `Admin@12345` | admin |
| `tomas.reception@luxurystay.dev` | `StaffPass123` | receptionist |
| `ivy.housekeeping@luxurystay.dev` | `StaffPass123` | housekeeping |
| `maya.review@luxurystay.dev` | `ReviewPass123` | guest |

The backend's `docs/API_GUIDE.md` documents how to create the first admin in a fresh database. A few extra test guests (`noah`, `lia`, `walker`) exist from verification runs.

## 13. Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| `Port 5173 is already in use` | Another Vite instance is running. Stop it (`netstat -ano \| findstr :5173`, then `taskkill /PID <pid> /F`) or close the other terminal. |
| Blank page, no API data | Backend is not running or `VITE_API_URL` is wrong. Check `http://localhost:5000/api/health`. |
| CORS error in the console | Frontend origin is not in the backend's `CORS_ORIGINS`. Add `http://localhost:5173` and restart the API. |
| Immediate redirect to `/login` | Session expired or refresh token was revoked (password change or logout elsewhere). Sign in again. |
| 429 on login | Auth rate limit (20 / 15 min). Wait, or raise `AUTH_RATE_LIMIT_MAX` for local development. |
| Empty charts and tables | The database has no rooms/bookings yet. Seed a room through the console or the API. |
| `403 Missing required permission` | Your role does not carry that permission; ask an admin or use `PUT /users/:id/permissions`. |

## 14. Build notes

`npm run build` splits vendor code into `react`, `charts`, `motion`, `forms` and `data` chunks so the console and the guest site do not ship each other's weight. The build output goes to `dist/` and is git-ignored.

## 15. Related documentation

- **[`../documentation/index.html`](../documentation/index.html)** — browsable documentation with guides and screenshots.
- **[`../backend/README.md`](../backend/README.md)** — API, env vars, roles, models, operations.
- **`../backend/docs/API_GUIDE.md`** — copy-paste API flows.
- **`../backend/docs/SRS_COVERAGE.md`** — requirement mapping.
