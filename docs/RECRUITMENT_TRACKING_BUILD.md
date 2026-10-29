# Recruitment Tracking System — Build Report

Implemented on the existing MyGovResult (`apps/web`) stack: Next.js 14, Prisma, PostgreSQL.

## Architecture decision

Kept the existing polymorphic `Job` model instead of inventing parallel tables:

| Spec concept | Implementation |
|---|---|
| Recruitment / master job | `Job` where `pageType = job` |
| Update / notification | `Job` with other `pageType` values + own URL |
| Parent link | `parentJobId` (primary) + `JobRecruitmentLink` (many-to-many) |
| User | New `User` model (email + password) |
| Follow / save / apply | `UserRecruitment` |
| In-app alerts | `UserNotification` (deduped) |

Admin auth (shared password cookie) is unchanged. End-user auth is separate (`user_session` cookie).

---

## Database (Prisma)

Pushed via `prisma db push` to the shared Postgres DB.

New / extended models:

- **`JobRecruitmentLink`** — M2M update ↔ recruitment (`updateId`, `recruitmentId`, unique pair)
- **`User`** — `id`, `email`, `passwordHash`, `name`
- **`UserRecruitment`** — follow, bookmark, self-reported `applicationStatus` (`not_set` \| `interested` \| `applied` \| `not_applied`)
- **`UserNotification`** — `userId` + `updateId` + `channel` unique; `isRead` / `readAt`

Existing `Job.parentJobId` / `children` kept for backward compatibility.

---

## URL / route structure

### Public content (unchanged detail URLs)

- `/jobs/[slug]` — recruitment
- `/admit-card/[slug]`, `/result/[slug]`, `/answer-key/[slug]`, `/syllabus/[slug]`, …
- Each update remains its own page (type-specific templates)

### New category index pages

- `/jobs`, `/admit-card`, `/result`, `/answer-key`, `/syllabus`
- `/admissions`, `/certificate`, `/outsourcing-jobs`, `/important-information`
- Existing `/notices` listing kept

### User account

- `/register`, `/login`, `/dashboard`

### APIs

| Path | Purpose |
|---|---|
| `POST /api/auth/register` | Create user + session |
| `POST /api/auth/login` | Login |
| `POST /api/auth/logout` | Clear session |
| `GET /api/auth/me` | Current user |
| `GET/POST /api/me/recruitments` | List / follow-save-apply |
| `PATCH/DELETE /api/me/recruitments/[id]` | Update tracking row |
| `GET/PATCH /api/me/notifications` | Timeline + mark read |
| `GET /api/admin/recruitments/search` | Admin parent search |
| `PATCH /api/admin/jobs/[id]` | Now accepts `recruitmentIds[]` |

---

## Feature map

1. **Related updates on recruitment page** — children + M2M links, newest first  
2. **Related recruitment on update pages** — parent + sibling updates (placeholder removed)  
3. **Homepage tabs** — Jobs, Admit Cards, Results, Answer Keys, Syllabus, Admissions, Notices  
4. **Search** — `type` filter + type badges on cards  
5. **Follow / Save / Application status** — on recruitment detail (login required)  
6. **Dashboard** — timeline, followed recruitments, deadlines, applications, saved  
7. **Publish fan-out** — on publish of non-job content, creates in-app notifications for followers (idempotent `skipDuplicates`)  
8. **Admin parent linker** — search + multi-link UI on update edit pages  

---

## Key files

```
apps/web/prisma/schema.prisma
apps/web/src/lib/user-auth.ts
apps/web/src/lib/recruitment-links.ts
apps/web/src/lib/user-notifications.ts
apps/web/src/lib/category-listing.tsx
apps/web/src/lib/detail-page.tsx
apps/web/src/lib/admin/publish.ts
apps/web/src/components/FollowRecruitmentButton.tsx
apps/web/src/components/admin/ParentRecruitmentLinker.tsx
apps/web/src/app/(site)/dashboard/page.tsx
apps/web/src/app/api/auth/*
apps/web/src/app/api/me/*
```

---

## How to verify locally

1. Restart `npm run dev` in `apps/web` (needed if Prisma engine was locked mid-generate).
2. Register at `/register`, open a published `/jobs/...` page → Follow.
3. In admin, edit an admit-card/result → link parent recruitment → Publish.
4. Check `/dashboard` timeline and the recruitment “Related updates” section.
5. Search with type filter at `/search?type=admit_card&q=...`.

Defaults chosen for this build: **email/password auth**, **in-app notifications only** (no email).
