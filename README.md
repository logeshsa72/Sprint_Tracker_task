# Sprint Tracker

A two-part full-stack app for managing sprint tasks across projects:

- **`apps/api`** — NestJS 10 + TypeScript + **Prisma ORM** on **MongoDB**
- **`apps/web`** — Next.js 14 (App Router) + TypeScript + Tailwind CSS,
  styled as an "ops board" — dark panels, amber signal accent, radial
  readiness gauges on project cards

> **Stack note:** this version swaps the original assessment's
> Sequelize + SQLite backend for **Prisma + MongoDB**, per request, and
> gives the frontend a distinct visual identity instead of default Tailwind
> styling. Every API endpoint, DTO, guard, and route from the original spec
> is unchanged — only the persistence layer and the UI skin changed.

---

## 1. Prerequisites

- Node.js 18+
- pnpm 8+ (`npm install -g pnpm`)
- A MongoDB instance — either:
  - **Local Mongo** (`mongodb://localhost:27017`), or
  - **[MongoDB Atlas](https://www.mongodb.com/atlas)** free tier (M0 cluster) — easiest if you don't want to install Mongo locally

## 2. Setup & running locally

```bash
# from the repo root
pnpm install          # also runs `prisma generate` for the API via postinstall

# apps/api/.env — copy the example and fill in your Mongo connection string
cp apps/api/.env.example apps/api/.env
# edit apps/api/.env: set DATABASE_URL to your local Mongo or Atlas URI

# push the Prisma schema to MongoDB (creates collections/indexes — MongoDB has
# no migration files, so this is the one-time equivalent of `migrate dev`)
pnpm --filter api prisma:push

# apps/web/.env.local — copy the example (works out of the box for local dev)
cp apps/web/.env.local.example apps/web/.env.local

# terminal 1 — API on :3001 (seeds the two users on first boot)
pnpm --filter api start:dev

# terminal 2 — web app on :3000
pnpm --filter web dev
```

Open **http://localhost:3000** — it redirects to `/login` if you're signed out.

### Local MongoDB in Docker (optional, fastest path)

If you don't have Mongo installed:

```bash
docker run -d --name sprint-mongo -p 27017:27017 mongo:7
```

Then `DATABASE_URL=mongodb://localhost:27017/sprint-tracker` in `apps/api/.env`
just works, no auth needed for local dev.

## 3. Seed credentials

| Role   | Email              | Password    |
|--------|--------------------|-------------|
| Admin  | admin@sprint.dev   | Admin@123   |
| Member | member@sprint.dev  | Member@123  |

Seeding runs automatically on every API boot (`SeedService`, a
`OnApplicationBootstrap` hook) — it checks by email and skips if the user
already exists, so restarting the API never creates duplicates.

## 4. Manual verification checklist

```bash
# 1. No token -> 401
curl -i http://localhost:3001/projects

# 2. Login as admin
curl -s -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sprint.dev","password":"Admin@123"}'

# 3. Authenticated read
curl -s http://localhost:3001/projects -H "Authorization: Bearer <token>"

# 4. Create a project (admin) -> appears on /dashboard
curl -s -X POST http://localhost:3001/projects \
  -H "Authorization: Bearer <admin_token>" -H "Content-Type: application/json" \
  -d '{"name":"Apollo","description":"Launch sprint"}'

# 5. Past due date -> 400
curl -s -X POST http://localhost:3001/projects/<id>/tasks \
  -H "Authorization: Bearer <admin_token>" -H "Content-Type: application/json" \
  -d '{"title":"Old task","dueDate":"2020-01-01T00:00:00.000Z"}'

# 6. Member attempting POST /projects -> 403
curl -i -X POST http://localhost:3001/projects \
  -H "Authorization: Bearer <member_token>" -H "Content-Type: application/json" \
  -d '{"name":"Nope"}'

# 7. Member updates a task assigned to them -> 200
curl -s -X PATCH http://localhost:3001/tasks/<id> \
  -H "Authorization: Bearer <member_token>" -H "Content-Type: application/json" \
  -d '{"status":"IN_PROGRESS"}'

# 8. Overdue tasks
curl -s http://localhost:3001/tasks/overdue -H "Authorization: Bearer <token>"
```

---

## 5. Design decisions & trade-offs

**Backend — Prisma + MongoDB**
- **IDs are MongoDB `ObjectId`s, not UUIDs.** The original spec's Prisma-style
  schema comments (`@id @default(uuid())`) were written for a relational DB;
  on Mongo, Prisma's idiomatic ID is `@id @default(auto()) @map("_id") @db.ObjectId`.
  `assigneeId` validation in `CreateTaskDto` uses `@IsMongoId()` instead of
  `@IsUUID()` accordingly.
- **`relationMode = "prisma"`.** MongoDB has no native foreign keys, so
  referential actions (`onDelete: Cascade` on `Task.project`) are emulated by
  Prisma's query engine rather than enforced by the database. `@@index` is
  added on every foreign-key-like field (`projectId`, `assigneeId`,
  `createdById`) since Prisma requires/recommends explicit indexes for these
  under `relationMode = "prisma"`.
- **Cascade delete is also done explicitly in `ProjectsService.remove()`**
  (deletes all tasks for a project, then the project) rather than relying
  solely on the schema-level emulation — belt-and-braces, since Mongo cascade
  emulation depends on config that's easy to silently misconfigure.
- **No migration files.** Mongo is schemaless at the database level, so there's
  no `prisma migrate dev` step — `prisma db push` syncs the Prisma schema's
  shape (indexes, validation) to MongoDB once, and that's the full "database
  setup." `PrismaService` (`OnModuleInit`/`OnModuleDestroy`) manages the
  connection lifecycle in place of Sequelize's `SequelizeModule.forRootAsync`.
- Everything else from the original architecture is unchanged: same module/
  controller/service/guard layering, same DTOs and validation rules, same
  JWT + RolesGuard + resource-level assignee check on `PATCH /tasks/:id`,
  same global exception filter and error shape.

**Frontend — visual design**
- **Auth: httpOnly cookie, not Local Storage.** Kept from the earlier version
  of this project for the reasons below — Local Storage tokens aren't
  readable in `middleware.ts` on the server, which the spec also requires for
  route protection.
- **Server Actions for mutations.** Since the JWT lives in an httpOnly cookie,
  client components can't attach it to a request themselves. Form
  submissions (`createTaskAction`, `updateTaskAction`, `createProjectAction`)
  are Server Actions that read the cookie via `next/headers` and call the API
  through the required Axios instance + request interceptor
  (`lib/axios.ts`), then return field-level errors to the form via
  `useFormState` — no navigation on validation failure.
- **"Ops board" visual identity.** Deep-navy panels, an amber signal accent,
  a teal "in progress" pulse color, and a `Space Grotesk` / `JetBrains Mono`
  / `Inter` type stack — chosen to feel like a technical control panel
  rather than a generic admin-dashboard template. The signature element is
  the radial readiness gauge on each project card (SVG ring showing
  done/total), instead of a plain badge row.
- **`GET /users` is admin-only, but members can edit tasks assigned to
  them.** The edit-task page only fetches the full user roster for admins;
  for members it locks the assignee `<select>` (hidden input carries the
  existing value) instead of calling an endpoint they're not authorized for.

## 6. What I'd add or improve with more time

- Drag-and-drop status changes on the kanban board (currently click-through
  to the edit page only).
- A dedicated `GET /projects/:id/task-counts`-style aggregation (or embed
  counts directly in `GET /projects`) instead of the dashboard fanning out
  N+1 requests per project.
- MongoDB transactions (`prisma.$transaction`) around task create/update
  where multiple writes could otherwise partially fail.
- Refresh tokens (current JWT is a single access token with a 1-day expiry).
- Integration tests (Jest + Supertest for the API, Playwright for the
  frontend).
- Pagination on `/projects` and `/projects/:id/tasks` for larger datasets.
- Admin-facing delete buttons in the UI (the API endpoints exist and are
  guarded; only a `deleteTaskAction` helper exists on the frontend so far).

## 7. Project structure

```
sprint-tracker/
  apps/
    api/
      prisma/schema.prisma   Prisma schema (MongoDB)
      src/                   NestJS backend
    web/
      src/                   Next.js frontend
  pnpm-workspace.yaml
  package.json
  README.md
```

See inline comments in `apps/api/src` and `apps/web/src` for
module-by-module detail.
