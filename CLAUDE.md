# Asset Management System — Project Context

Internal MERN-stack application for tracking company assets through their full lifecycle
(purchase → assign → maintain → retire), with role-based access for Super Admin and IT Admin.

**Status: Phase 1 and Phase 2 complete.** Auth, master-data CRUD (Teams/Vendors/Categories/Users),
Asset CRUD with attachments, and dashboard KPIs (Phase 1); Employees, Asset Requests
(approve/reject workflow), Asset Assignment (assign/return/reassign), Assignment History, Asset
Transfer, Maintenance Management, and full Asset lifecycle state-machine enforcement (Phase 2) are
implemented and verified end-to-end. Phase 3 (charts, reports, exports, bulk import, hardening) is
not yet built — see Roadmap below.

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

The server is organized **by feature/module, not by layer** — each resource's model, controller,
routes, service, and validator live together in one folder, mirroring the client's `features/`
convention. This is deliberate: it means a single resource's entire implementation is one folder
you can point at, read, or copy, instead of being scattered across five parallel top-level
directories.

```
server/src/
  core/                     shared infra every module depends on — resource-agnostic
    config/                 env.ts (zod-validated), db.ts, constants.ts (roles, statuses, pagination)
    middleware/             protect (JWT), authorize (role guard), errorHandler, notFound,
                            validate (zod), upload (multer)
    utils/                  apiResponse, apiError (AppError), asyncHandler, jwt, hash, logger
    types/                  express.d.ts (augments Request with req.user)
    models/                 Counter.model.ts (shared sequential-ID counter, not a business resource)
    services/               pagination.service (shared search/filter/sort/paginate),
                            id.service (generic sequential ID generator)
  modules/
    auth/                   User.model, PasswordResetToken.model, auth.controller/routes/
                            service/validator, user.controller/routes (Super-Admin user
                            management — same model, so lives here too), email.service
    team/                   Team.model, team.controller/routes/validator
    vendor/                 Vendor.model, vendor.controller/routes/validator
    assetCategory/          AssetCategory.model, assetCategory.controller/routes/validator
    employee/               Employee.model, employee.controller/routes/validator
    asset/                  Asset.model, asset.controller/routes/service/validator,
                            assetLifecycle.service (Asset.status transition rules — single
                            source of truth, used cross-module by assetAssignment/maintenance)
    assetRequest/           AssetRequest.model, assetRequest.controller/routes/validator
    assetAssignment/        AssetAssignment.model, assetAssignment.controller/routes/
                            service/validator (assign/return/reassign — used cross-module by
                            asset, assetRequest's approve action, and assetTransfer)
    assetTransfer/          AssetTransfer.model, assetTransfer.controller/routes/validator
    maintenance/            MaintenanceRecord.model, maintenance.controller/routes/validator
    dashboard/              dashboard.controller/routes/service (KPI aggregation — the one
                            legitimate place that reads across asset/vendor/team, since it's
                            a read-only cross-resource aggregator by nature)
  routes/index.ts           composition root — mounts every module's routes under /api;
                            this is the one file that's expected to import from every module
  app.ts, server.ts         bootstrap — stay at src/ root
scripts/seed.ts
tests/          vitest + supertest + mongodb-memory-server (tests/helpers.ts holds shared
                fixtures — seeded users/category/vendor/employee/asset + tokens)

client/src/
  app/          App.tsx, routes.tsx, providers.tsx
  components/
    ui/          hand-rolled primitives (button, input, label, card, badge, select, dialog)
    layout/       AppShell, Sidebar, Topbar
    shared/       DataTable, SearchInput, FormModal, ConfirmDialog, KpiCard, PageHeader,
                  ProtectedRoute, RoleGuard
  features/      auth, dashboard, teams, vendors, categories, assets, users, employees,
                 requests, assignments, transfers, maintenance
                 (each: api/, hooks/, pages/, components/)
  lib/           apiClient (axios + interceptors), queryKeys, queryClient, utils (cn)
  store/         authStore (zustand + persist)
  types/         one file per entity + api.types.ts (ApiResponse<T> envelope)
  hooks/         usePagination, useDebounce
```

## Data Models

- **User**: name, email (unique), password (bcrypt, select:false), role (`SUPER_ADMIN`|`IT_ADMIN`),
  isActive, isDeleted, createdBy/updatedBy, timestamps.
- **PasswordResetToken**: separate collection — user ref, sha256 tokenHash, expiresAt (TTL index), used flag.
- **Team / Vendor / AssetCategory**: name (unique among non-deleted), descriptive fields,
  isDeleted, createdBy/updatedBy, timestamps.
- **Counter**: `{ key, seq }` — atomic increment backing `AST-######`/`EMP-######`/`REQ-######`
  sequential IDs via `core/services/id.service.ts`.
- **Asset**: assetId (generated, unique), name, category ref, vendor ref, team ref (optional),
  serialNumber (unique, sparse), status enum (`AVAILABLE|ASSIGNED|IN_MAINTENANCE|RETIRED`),
  attachments array (fileName/filePath/uploadedAt), isDeleted, createdBy/updatedBy, timestamps.
- **Employee**: employeeId (generated), name, email (unique, sparse), phone/designation, team ref
  (optional), isActive, isDeleted, createdBy/updatedBy, timestamps. Not a `User` — employees never
  log in; they're who assets get assigned to/returned from/transferred between.
- **AssetRequest**: requestId (generated), asset ref, requestedFor (Employee ref), reason,
  status (`PENDING|APPROVED|REJECTED`), requestedBy/reviewedBy (User refs), reviewedAt,
  rejectionReason (required when rejected).
- **AssetAssignment**: asset ref, employee ref, team ref (snapshot), assignedDate, returnDate,
  assignedBy/returnedBy (User refs), status (`ACTIVE|RETURNED|TRANSFERRED`), notes. One collection
  serves as both "current assignment" and "history" — partial unique index on
  `{asset, status:'ACTIVE'}` enforces at most one active assignment per asset.
- **AssetTransfer**: thin audit record — asset ref, fromEmployee/toEmployee refs, transferDate,
  reason, transferredBy, previousAssignment/newAssignment refs (the two AssetAssignment docs the
  transfer opened/closed).
- **MaintenanceRecord**: asset ref, vendor ref, scheduledDate, completionDate, cost,
  status (`SCHEDULED|IN_PROGRESS|COMPLETED|CANCELLED`), remarks.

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
  not public self-signup (a domain-restricted public signup was considered and explicitly
  rejected — Super Admin creates every account and hands out credentials directly). The first
  Super Admin comes from `npm run seed`.
- Password reset: `forgot-password` generates a random token, stores its sha256 hash + 15-min
  expiry in `PasswordResetToken`, and emails the raw token as a link via Resend/SendGrid.
  `reset-password` verifies the hash + expiry and updates the password.
- Roles: **SUPER_ADMIN** (full access — manages users/teams/vendors/categories/employees,
  approves/rejects asset requests) vs **IT_ADMIN** (manages/assigns/transfers assets, submits
  requests, schedules maintenance, uploads attachments — cannot manage Teams/Vendors/Categories/
  Users/Employees, and cannot approve/reject requests). Enforced by the `authorize()` middleware
  server-side and `<RoleGuard>` client-side (UI-only; server is the actual authority).

## API Conventions

- Base path `/api`. Every response uses the envelope `{ success, data, message, meta }`
  (`sendSuccess`/`sendError` in `core/utils/apiResponse.ts`); `meta` carries `{page, limit, total,
  totalPages}` on list endpoints.
- List endpoints accept `?page=&limit=&sort=&search=` plus resource-specific filters
  (e.g. `assets` also takes `?status=&category=&vendor=`), handled generically by
  `core/services/pagination.service.ts`.
- REST naming: plural resource nouns (`/teams`, `/vendors`, `/asset-categories`, `/assets`,
  `/employees`, `/asset-requests`, `/asset-assignments`, `/asset-transfers`,
  `/maintenance-records`); nested sub-resources use `/assets/:id/attachments`,
  `/assets/:id/assignments`, `/assets/:id/transfers`, `/assets/:id/maintenance` (history views
  scoped to one asset).
- Errors: throw `AppError(message, statusCode)` from `core/utils/apiError.ts` inside any
  `asyncHandler`-wrapped controller; the central `errorHandler` middleware formats the response
  (also handles Mongoose `ValidationError`, duplicate-key `11000`, and JWT errors generically).

## Coding Conventions

- Validation: zod schemas in each module's `X.validator.ts` (server) mirrored by zod schemas in
  `features/*/schemas` or inline in form components (client), both wired through
  `@hookform/resolvers/zod` on the client and `core/middleware/validate.middleware.ts` on the server.
- TanStack Query cache keys are centralized in `client/src/lib/queryKeys.ts` per feature
  (`teamKeys`, `vendorKeys`, etc.) so mutations invalidate consistently.
- Feature folders are self-contained: `api/` (axios calls), `hooks/` (useQuery/useMutation
  wrappers), `pages/`, `components/` (feature-specific, e.g. `TeamFormModal`). Cross-feature
  reuse goes through `components/shared/` or `components/ui/`.
- UI primitives in `components/ui/` are hand-written (not generated via the shadcn CLI) but
  follow shadcn conventions (`cn()` helper, `cva` variants, `forwardRef`) so they can be swapped
  for real shadcn/ui output later without touching call sites.

### Module Boundaries (server)

This is one deployable app/one repo (not microservices) — but the server is physically organized
by feature (`modules/<resource>/`) rather than by layer, specifically so a resource's entire
implementation is one folder instead of five files scattered across parallel `models/`,
`controllers/`, `routes/`, `services/`, `validators/` directories. The rule that keeps this
meaningful:

- A resource's Mongoose model (`modules/X/X.model.ts`) is only imported from inside that same
  `modules/X/` folder, plus `scripts/seed.ts` and that resource's own `tests/*.test.ts`. Other
  modules never `import { X } from '../X/X.model'` directly — they call an exported service
  function instead (e.g. `modules/assetRequest/assetRequest.controller.ts` calls `assignAsset()`
  from `modules/assetAssignment/assetAssignment.service.ts` rather than writing to
  `AssetAssignment` itself; `modules/dashboard/dashboard.controller.ts` calls
  `getDashboardSummary()` from its own `dashboard.service.ts` rather than importing
  `Asset`/`Vendor`/`Team` directly).
- `modules/asset/assetLifecycle.service.ts` and `modules/assetAssignment/assetAssignment.service.ts`
  are intentional shared hubs, not accidental coupling — asset lifecycle transitions are
  inherently cross-cutting (requests, transfers, and maintenance all need to move an asset
  between statuses), so they're the one place that logic lives rather than being duplicated per
  module. Cross-module service imports look like `import { X } from '../otherModule/x.service'`
  — that's expected and fine; a cross-module **model** import is the thing to avoid.
- No controller ever imports another module's controller directly, with one narrow exception:
  `modules/asset/asset.routes.ts` imports `getAssetAssignmentHistory`/`getAssetTransferHistory`/
  `getAssetMaintenanceHistory` from their respective modules' controllers, to mount the
  `/assets/:id/assignments` etc. sub-resource routes. This is a routing convenience, not a call
  from one controller's logic into another's — those handlers are still called directly by
  Express, not invoked as functions by asset's own controller code.
- `routes/index.ts` is the one file that's *expected* to import from every module — it's the
  composition root that mounts each module's router under `/api`. That's not coupling, it's the
  wiring layer doing its job.
- Shared `core/` infra (`config/`, `utils/`, `middleware/`, `core/services/pagination.service.ts`,
  `core/services/id.service.ts`) stays resource-agnostic — no business-resource model imports
  (Asset, Team, Vendor, etc.) inside `core/middleware/` or `core/config/`. `core/services/
  id.service.ts`'s dependency on `core/models/Counter.model.ts` is fine since `Counter` is shared
  infrastructure, not a business resource. One accepted exception: `core/middleware/
  protect.middleware.ts` imports `User` from `modules/auth/User.model.ts` — authentication
  fundamentally needs to look up the current user, so this is a deliberate, narrow exception
  rather than something to route through a service.
- This is enforced by convention/code review, not a lint rule — ESLint isn't set up in this
  project yet. If that becomes worth doing, an import-boundary rule (`eslint-plugin-boundaries`
  or a `no-restricted-imports` pattern per module) is the natural next step.

**Copying a single module to another machine** (without `git clone`-ing the whole repo): copy
`server/src/core/` in full, plus the specific `server/src/modules/<name>/` folder(s) you need,
plus `server/src/app.ts`, `server/src/server.ts`, `server/src/routes/index.ts` (trim its imports
down to just the module(s) you copied), `server/package.json`, `server/tsconfig.json`, and
`server/.env`. Note some modules have hard dependencies on others' *models* via Mongoose `ref`
(e.g. `asset` references `assetCategory`/`vendor`/`team` by ObjectId, `assetAssignment` references
`employee`) — copying `asset` alone will typecheck and run, but creating an Asset will fail
validation unless the Category/Vendor it references actually exist in the target database, so in
practice you'll usually want `core/` + `auth/` (to log in at all) + the target module + whatever
modules its model directly references.

## Roadmap

**Phase 3 (not yet built)**: Dashboard charts (by category/status/vendor/monthly purchases),
Recent Activity feed, Reports module, Excel/CSV/PDF export, Bulk import/export, richer attachment
UI, hardened search/filter/sort/pagination across all modules, production polish (rate limiting,
security headers beyond `helmet` defaults, structured logging, expanded automated test coverage
including frontend component tests).

Do not build Phase 3 features unless explicitly asked — they're intentionally deferred, not
forgotten.
