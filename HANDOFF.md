# Around Pittsburgh — Engineering & Export Handoff

Welcome! This document explains how **Around Pittsburgh** is structured, how to run it locally after downloading/exporting the codebase, how sample data and state stay consistent across views, and what to harden before shipping to production.

---

## 1. Product Overview

**Around Pittsburgh** is a mobile-first web app for discovering campus and neighborhood happenings around Pittsburgh (centered near Oakland / CMU), featuring two switchable account modes:

1. **Community Member (`regular`)**
   - **Discover (`Events & Activities` / `Food & Local`):** List view + interactive `Mapbox GL` map (`List` / `Map` toggle), category/date/sort/distance filtering (0–10 mi, default 3 mi), bookmarking, sharing to friends, and RSVP/interest tracking.
   - **Food & Local:** Highlighted venue-hosted nights (`Open Mic`, `Live Jazz`, `Holiday Event`, `Holiday Workshop`) with optional advance registration (`Register to attend`) and bookmarking.
   - **Saved:** Collapsible category collections (`Music`, `Food`, `Exercise`, `Arts`, `Technology`, `Volunteering`) plus an `All grid` view, per-item & whole-group sharing, and History.
   - **Communities (`Groups` / `Friends`):**
     - **Groups:** Searchable list of joined, pending, and discoverable local groups (`CMU Outdoor Club`, `East End Run & Coffee`, `Pittsburgh Foodies`, `Tech & Social Impact`, `Three Rivers Cycling`, `Lawrenceville Arts Collective`), community detail views with manager/member post threads, pinned events, reactions, and `View as member` preview for group managers (`id === 1`).
     - **Friends:** Incoming friend requests, accepted friends, and discoverable people with instant search, add/accept/decline/cancel/remove flows, and dedicated `FriendProfileView` showing shared groups and mutually saved events.
   - **Profile:** Neighborhood, live `Saved` & `Groups` stats, editable interests, notification defaults, attendance history, and a floating `Restart Onboarding` trigger.

2. **Vendor / Business (`vendor`)**
   - Organization profile editing and multi-method verification workflow (`email` one-time code, `university` document evidence, or `manual` review) backed by `/api/vendor/*`.
   - Private event draft creation, public event publishing (backend-enforced `403 VERIFICATION_REQUIRED` until verified), and feed promotion toggles.

---

## 2. Tech Stack & Project Structure

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), `mapbox-gl`
- **Backend:** Express 4 (`server.ts`) serving `/api/*` routes and mounting `vite.middlewares` in development (`dist/` static files in production)
- **Icons:** Inline SVG icon system (`iconPaths` + `<Icon />` in `src/App.tsx`); `lucide-react` and `motion` are also installed in `package.json`.

### Key Files
| Path | Purpose |
| :--- | :--- |
| `package.json` | Scripts (`dev`, `build`, `start`, `lint`) and dependencies |
| `server.ts` | Express API server + Vite middleware/static server on port `3000` |
| `src/App.tsx` | All client state, views, sheets, sample data, and Mapbox map view |
| `src/index.css` | Tailwind CSS v4 entry (`@import "tailwindcss";`) and shared UI utility classes |
| `src/main.tsx` | React root mount |
| `index.html` | App metadata and root container |
| `vite.config.ts` | Vite + Tailwind v4 configuration (`@` alias, `DISABLE_HMR` toggle) |
| `tsconfig.json` | TypeScript compiler configuration (`tsc --noEmit`) |
| `.env.example` | Reference environment variables (`GEMINI_API_KEY`, `APP_URL`) |

---

## 3. Running Locally After Export

### Prerequisites
- Node.js 20+ (recommended) and npm

### Install & Start Development Server
```bash
npm install
npm run dev
```
By default, `server.ts` runs on `http://localhost:3000` (controlled by `process.env.PORT || 3000`).

### Type-Check & Production Build
```bash
npm run lint    # Runs tsc --noEmit
npm run build   # Builds frontend bundle into dist/
NODE_ENV=production npm start
```

### Environment Variables & Tokens
- Copy `.env.example` to `.env` if you customize environment variables (`PORT`, `APP_URL`, etc.).
- **Mapbox Token (`src/App.tsx` line 5–6):** Currently `mapboxgl.accessToken` is defined directly at the top of `src/App.tsx`. Before deploying or committing to a public repository, move it to `import.meta.env.VITE_MAPBOX_TOKEN` in `.env` and restrict the token's allowed URLs in your Mapbox dashboard.

---

## 4. State, Persistence & API Architecture

### Client Persistence (`localStorage`)
User progress and demo state persist per browser via `localStorage` keys:
- **Onboarding & Account:** `around-onboarded`, `around-account-type`, `around-interests`, `around-location`
- **Discovery & Collections:** `around-saved`, `around-saved-seeded-v2`, `around-business-saved`, `around-biz-saved-seeded-v2`, `around-interested`, `around-attended`, `around-reminders`, `around-local-registered`, `around-custom-events`
- **Social & Communities:** `around-friends`, `around-communities`, `around-community-posts`, `around-posts`
- **Notifications:** `around-push`, `around-in-app`
- **Vendor Profile:** `around-vendor-id`, `around-vendor-name`, `around-vendor-org-category`, `around-vendor-website`, `around-vendor-contact-email`, `around-vendor-category`, `around-vendor-bio`

> **Tip when testing fresh installs:** Clear site storage (`localStorage.clear()`) or click **Restart Onboarding** on Profile if you want to reset seeded collections and onboarding state.

### Backend API (`server.ts`)
Vendor requests send an `x-vendor-id` header generated and stored in `localStorage`:

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/health` | `GET` | Server health check (`{ ok: true }`) |
| `/api/vendor/state` | `GET` | Fetch vendor profile, verification status, drafts, published events, and public vendor events |
| `/api/vendor/profile` | `PUT` | Update vendor organization details |
| `/api/vendor/verify/email/request` | `POST` | Demo simulation: generates 6-digit code & token (5 min expiry); returns `demoCode` / `demoToken` |
| `/api/vendor/verify/email/confirm` | `POST` | Validates email verification code/token and marks vendor `verified` |
| `/api/vendor/verify/university` | `POST` | Submits university authorization evidence (`pending`) |
| `/api/vendor/verify/manual` | `POST` | Submits manual review evidence (`pending`) |
| `/api/vendor/demo-review` | `POST` | Demo-only reviewer simulation (`approve`, `reject`, `reset`) |
| `/api/events/draft` | `POST` | Saves or updates a private event draft |
| `/api/events/publish` | `POST` | Publishes an event (requires `verification.status === "verified"`) |
| `/api/events/:id/promote` | `POST` | Toggles `promoted` status on a verified vendor's published event |
| `/api/events/:id` | `DELETE` | Deletes a vendor draft or published event |

> **Important:** `server.ts` stores `vendorStore`, `emailTokenStore`, and `vendorEventsStore` in **in-memory `Map` objects**. Restarting the Node process clears server-side vendor events and verification status.

---

## 5. Sample Data Consistency Rules

All sample datasets live in `src/App.tsx` and are wired so changes stay consistent across tabs:

1. **Friends & Activity Interest (`initialFriendProfiles` + `friendStates`)**
   - Only profiles whose current status is `"friend"` (by default: **Maya Chen**, **Jon Bell**, **Priya Shah**) appear as interested friends on `EventCard`, `EventDetails`, and the `"Friends interested"` sheet (`eventsWithActiveFriends`).
   - Accepting an incoming friend request (e.g., **Omar Hassan**) or adding/removing a friend in `Communities -> Friends` or `FriendProfileView` immediately updates friend counts and avatars across events and groups.
   - Every `friends` name on `initialEvents` maps to a first name in `initialFriendProfiles`.

2. **Saved Totals & Mutual Saves (`saved`, `businessSaved`, `savedEventIds`)**
   - `ProfileView`'s `Saved` stat uses `saved.length + businessSaved.length`, matching the total badge count shown in `SavedView` (8 by default: 6 seeded events `[1, 11, 2, 3, 12, 4]` + 2 seeded local happenings `[1, 2]`).
   - `FriendProfileView` dynamically computes `Mutually saved` by intersecting `userSavedEventIds` (`saved`) with `profile.savedEventIds`.

3. **Groups (`communities`, `communityStates`, `groupIds`)**
   - `ProfileView`'s `Groups` stat counts communities with status `"joined"` (`1` CMU Outdoor Club, `4` East End Run & Coffee).
   - `FriendProfileView` computes `Same groups you're in` by intersecting joined communities with `profile.groupIds`.
   - `CommunityView` dynamically computes the **"friends are members"** avatar stack and count from accepted friends whose `groupIds` include `community.id`, and links avatars directly to `FriendProfileView`.

4. **History & Map Pins**
   - Attendance `History` in both `ProfileView` and `SavedView` reads from `events` (`attended` IDs + event `6` *Pirates Student Night* — `May 27 · PNC Park, North Shore`), rather than hardcoded strings.
   - `MapView` (`eventLocations` / `businessLocations`) includes coordinates for all seeded events (`1–12`) and Food & Local venues (`1–5`).

---

## 6. Recommended Next Steps for Production

If you are taking this exported prototype into production, prioritize these upgrades:

1. **Add a Real Database:** Replace the in-memory `Map` stores in `server.ts` (and client-only `localStorage` social/saved collections) with PostgreSQL (e.g., Drizzle/Prisma), SQLite, or Firestore.
2. **Add Real Authentication:** Replace the client-generated `around-vendor-id` header and static `"You"` profile with authenticated user sessions (e.g., Firebase Auth, Auth.js, or OAuth).
3. **Replace Demo Email Verification:** Integrate a transactional email service (Resend, Postmark, SendGrid) in `/api/vendor/verify/email/request` instead of returning `demoCode` in JSON, and gate or remove `/api/vendor/demo-review` behind admin auth.
4. **Move Secrets & Client Keys to Env Vars:** Move `mapboxgl.accessToken` from `src/App.tsx` to `VITE_MAPBOX_TOKEN` and configure domain restrictions.
5. **Modularize `src/App.tsx`:** Split `src/App.tsx` into focused modules (`src/data/seed.ts`, `src/types.ts`, `src/components/*`, `src/views/*`) to simplify maintenance and enable route/code splitting.
