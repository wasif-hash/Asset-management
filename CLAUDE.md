# Asset Management System — Project Context

Internal MERN-stack application for tracking company assets through their full lifecycle
(purchase → assign → maintain → retire), with role-based access for Super Admin and IT Admin.

**Status: Phase 1 complete.** Auth, master-data CRUD (Teams/Vendors/Categories/Users), Asset
CRUD with attachments, and a dashboard KPI skeleton are implemented and verified end-to-end.
Phase 2 (requests/assignment/transfer/maintenance workflows) and Phase 3 (charts, reports,
exports, bulk import, hardening) are not yet built — see Roadmap below.

## Tech Stack

**Server** (`/server`): Node.js, Express, TypeScript, Mongoose (MongoDB), JWT auth (jsonwebtoken),
bcryptjs, zod (validation), multer (uploads), Resend/SendGrid (email), vitest + supertest +
mongodb-memory-server (tests).

**Client** (`/client`): React 19, TypeScript, Vite, Tailwind CSS v4 (via `@tailwindcss/vite`,
no separate config file needed), hand-rolled shadcn-style UI primitives in
`src/components/ui/` (not the shadcn CLI — swap in real shadcn components later if desired),
TanStack Query (server state), Zustand + persist (client/auth state), react-router-dom v6,
react-hook-form + zod resolvers, axios.

Two independent apps, no workspace tooling — each has its own `package.json`.

## Run Commands

```bash
# Server
cd server
npm install
cp .env.example .env        # fill in MONGO_URI, JWT_SECRET, email provider key
npm run seed                 # wipes and re-seeds Super Admin + IT Admin + sample data
npm run dev                  # http://localhost:5050 (see note below on PORT)
npm test                     # vitest + mongodb-memory-server, no real DB needed

# Client
cd client
npm install
cp .env.example .env         # VITE_API_URL should match the server's PORT
npm run dev                  # http://localhost:5173
npm run build
```

**Port note:** the server defaults to `PORT=5050`, not 5000 — on macOS, 5000 is commonly bound
by AirPlay Receiver/ControlCenter, which causes `EADDRINUSE`. Change `PORT` in `server/.env` and
`VITE_API_URL` in `client/.env` together if you need a different port.

**Seeded credentials** (from `server/scripts/seed.ts`):
- Super Admin — `superadmin@assetmgmt.local` / `SuperAdmin123!`
- IT Admin — `itadmin@assetmgmt.local` / `ItAdmin123!`

## Folder Structure

```
server/src/
  config/       env.ts (zod-validated), db.ts, constants.ts (roles, statuses, pagination)
  models/       User, Team, Vendor, AssetCategory, Asset, Counter, PasswordResetToken
  controllers/  one per resource
  routes/       one per resource + index.ts mounting everything under /api
  services/     auth.service, email.service (Resend/SendGrid), asset.service (ID generation),
                pagination.service (shared search/filter/sort/paginate)
  middleware/   protect (JWT), authorize (role guard), errorHandler, notFound, validate (zod),
                upload (multer)
  validators/   zod schemas per resource
  utils/        apiResponse, apiError (AppError), asyncHandler, jwt, hash, logger
scripts/seed.ts
tests/          vitest + supertest + mongodb-memory-server

client/src/
  app/          App.tsx, routes.tsx, providers.tsx
  components/
    ui/          hand-rolled primitives (button, input, label, card, badge, select, dialog)
    layout/       AppShell, Sidebar, Topbar
    shared/       DataTable, SearchInput, FormModal, ConfirmDialog, KpiCard, PageHeader,
                  ProtectedRoute, RoleGuard
  features/      auth, dashboard, teams, vendors, categories, assets, users
                 (each: api/, hooks/, pages/, components/)
  lib/           apiClient (axios + interceptors), queryKeys, queryClient, utils (cn)
  store/         authStore (zustand + persist)
  types/         one file per entity + api.types.ts (ApiResponse<T> envelope)
  hooks/         usePagination, useDebounce
```

## Data Models (Phase 1)

- **User**: name, email (unique), password (bcrypt, select:false), role (`SUPER_ADMIN`|`IT_ADMIN`),
  isActive, isDeleted, createdBy/updatedBy, timestamps.
- **PasswordResetToken**: separate collection — user ref, sha256 tokenHash, expiresAt (TTL index), used flag.
- **Team / Vendor / AssetCategory**: name (unique among non-deleted), descriptive fields,
  isDeleted, createdBy/updatedBy, timestamps.
- **Counter**: `{ key, seq }` — atomic increment backing `AST-000001`-style asset IDs.
- **Asset**: assetId (generated, unique), name, category ref, vendor ref, team ref (optional),
  serialNumber (unique, sparse), status enum (`AVAILABLE|ASSIGNED|IN_MAINTENANCE|RETIRED`),
  attachments array (fileName/filePath/uploadedAt), isDeleted, createdBy/updatedBy, timestamps.

All "delete" operations are **soft deletes** (`isDeleted: true`) — never hard-delete. All models
that support create/update track `createdBy`/`updatedBy` (User refs) per the spec's audit
requirement.

## Auth Flow

Single long-lived JWT access token (8h expiry via `JWT_EXPIRES_IN`), **no refresh-token
rotation**. This is a deliberate simplicity trade-off for this project's scope — refresh
rotation adds token-blacklist/rotation storage and silent-refresh race conditions with no
corresponding requirement in the spec. Logout is client-side only (clears the persisted
Zustand store); there's no server-side token blacklist.

- Registration (`POST /auth/register`) is **Super Admin only** — this is an internal system,
  not public self-signup. The first Super Admin comes from `npm run seed`.
- Password reset: `forgot-password` generates a random token, stores its sha256 hash + 15-min
  expiry in `PasswordResetToken`, and emails the raw token as a link via Resend/SendGrid.
  `reset-password` verifies the hash + expiry and updates the password.
- Roles: **SUPER_ADMIN** (full access — manages users/teams/vendors/categories, approves
  requests once Phase 2 lands) vs **IT_ADMIN** (manages/assigns/transfers assets, schedules
  maintenance, uploads attachments — cannot manage Teams/Vendors/Categories/Users). Enforced by
  the `authorize()` middleware server-side and `<RoleGuard>` client-side (UI-only; server is the
  actual authority).

## API Conventions

- Base path `/api`. Every response uses the envelope `{ success, data, message, meta }`
  (`sendSuccess`/`sendError` in `utils/apiResponse.ts`); `meta` carries `{page, limit, total,
  totalPages}` on list endpoints.
- List endpoints accept `?page=&limit=&sort=&search=` plus resource-specific filters
  (e.g. `assets` also takes `?status=&category=&vendor=`), handled generically by
  `services/pagination.service.ts`.
- REST naming: plural resource nouns (`/teams`, `/vendors`, `/asset-categories`, `/assets`),
  nested sub-resources use `/assets/:id/attachments`.
- Errors: throw `AppError(message, statusCode)` from `utils/apiError.ts` inside any
  `asyncHandler`-wrapped controller; the central `errorHandler` middleware formats the response
  (also handles Mongoose `ValidationError`, duplicate-key `11000`, and JWT errors generically).

## Coding Conventions

- Validation: zod schemas in `validators/` (server) mirrored by zod schemas in
  `features/*/schemas` or inline in form components (client), both wired through
  `@hookform/resolvers/zod` on the client and `middleware/validate.middleware.ts` on the server.
- TanStack Query cache keys are centralized in `client/src/lib/queryKeys.ts` per feature
  (`teamKeys`, `vendorKeys`, etc.) so mutations invalidate consistently.
- Feature folders are self-contained: `api/` (axios calls), `hooks/` (useQuery/useMutation
  wrappers), `pages/`, `components/` (feature-specific, e.g. `TeamFormModal`). Cross-feature
  reuse goes through `components/shared/` or `components/ui/`.
- UI primitives in `components/ui/` are hand-written (not generated via the shadcn CLI) but
  follow shadcn conventions (`cn()` helper, `cva` variants, `forwardRef`) so they can be swapped
  for real shadcn/ui output later without touching call sites.

## Roadmap (not yet built)

**Phase 2**: AssetRequest (approval workflow: Pending → Approved → Assigned / Rejected),
AssetAssignment (assign/return/reassign/view current), Assignment History, Asset Transfer
(between employees, with reason/dates), Maintenance Management (cost/vendor/completion/remarks),
full Asset lifecycle state-machine enforcement (Purchased→Available→Assigned→Maintenance→
Available→Retired — currently the `status` enum exists but nothing enforces valid transitions).

**Phase 3**: Dashboard charts (by category/status/vendor/monthly purchases), Recent Activity
feed, Reports module, Excel/CSV/PDF export, Bulk import/export, richer attachment UI, hardened
search/filter/sort/pagination across all modules, production polish (rate limiting, security
headers beyond `helmet` defaults, structured logging, expanded automated test coverage including
frontend component tests).

Do not build Phase 2/3 features unless explicitly asked — they're intentionally deferred, not
forgotten.
