# Around Pittsburgh

A React Native mobile app for discovering community events and local happenings near Oakland / CMU. Built with Expo Go — no custom native build required.

---

## What It Does

Around Pittsburgh lets community members explore what's happening around them, save things they care about, and stay connected with friends and local groups.

**Discover** — Browse upcoming events (concerts, yoga, hackathons, trail cleanups) and Food & Local venue nights (open mics, jazz sets, holiday workshops). Filter by category, distance, and sort order. Bookmark anything to save it.

**Saved** — View bookmarked events organized into category collections (Music, Food, Exercise, Arts, etc.) or browse everything in a grid. Counts update live as you save and unsave.

**Communities** — Join local groups and manage friend connections. Groups tab shows joined, pending, and available groups with a detail view containing pinned posts and a reply thread. Friends tab handles incoming requests, active friends, and suggested people to add.

**Profile** — See your saved count, group count, and attendance history at a glance. Toggle interests and notification preferences.

All data is sample data centered around Pittsburgh neighborhoods (Oakland, Millvale, Lawrenceville, Shadyside, Strip District, etc.). State persists across app restarts using AsyncStorage.

---

## Screenshots / Flow

```
Bottom tabs:  Discover → Saved → Communities → Profile
                 ↓           ↓          ↓
           EventDetail  EventDetail  CommunityDetail
           BusinessDetail           FriendProfile
```

---

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | Expo SDK 58 (Expo Go compatible) |
| Navigation | React Navigation — bottom tabs + native stack |
| State | React Context + `useReducer` |
| Persistence | AsyncStorage (keys: `around-*`) |
| Styling | `StyleSheet.create()` — no extra config |
| Icons | Ionicons (`@expo/vector-icons`) |
| Images | `expo-image` |

No map view (Mapbox requires a custom native build). No backend — all data is static seed data in `src/data/seed.ts`.

---

## Project Structure

```
our-block-app/
├── App.tsx                   # Root: navigation + providers
├── app.json                  # Expo config
├── src/
│   ├── types/index.ts        # Shared TypeScript interfaces
│   ├── data/seed.ts          # Pittsburgh sample data
│   ├── context/AppContext.tsx # Global state (useReducer + AsyncStorage)
│   ├── utils/storage.ts      # AsyncStorage helpers
│   ├── screens/              # 8 full-screen views
│   └── components/           # 16 shared UI components
└── docs/
    ├── ARCHITECTURE.md       # Nav tree, state flow, AsyncStorage keys
    ├── DATA_TYPES.md         # Type interfaces with field annotations
    └── COMPONENTS.md         # Component props tables and styling reference
```

---

## Running the App

### Prerequisites

- [Node.js](https://nodejs.org/) 20+
- [Expo Go](https://expo.dev/go) installed on your phone (iOS or Android)

### Install & Start

```bash
nvm use            # uses Node 24 from .nvmrc
npm install
npx expo start
```

**Phone:** scan the QR code in your terminal with:
- **iOS** — Camera app
- **Android** — Expo Go app

Your phone must be on the same Wi‑Fi as your computer. If it can't connect, run `npx expo start --tunnel`.

**Web:** press `w` in the running terminal, or run `npm run web` (opens http://localhost:8081).

### Resetting State

To clear all saved data and start fresh, go to **Profile → Restart Onboarding** inside the app. This resets AsyncStorage to the seed defaults.

---

## Sample Data Defaults

The app launches with pre-seeded state so everything is populated on first open:

- **8 items saved** — 6 events + 2 Food & Local venues
- **2 groups joined** — CMU Outdoor Club, East End Run & Coffee
- **1 friend request incoming** — Omar Hassan
- **1 attended event** — Pirates Student Night (shown in Profile history)
- **3 active friends** — Maya Chen, Jon Bell, Priya Shah (appear on event cards)

---

## Docs

See the `docs/` folder for deeper reference:

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — stack decisions, folder map, navigation tree, state flow walkthrough, AsyncStorage key reference
- [`docs/DATA_TYPES.md`](docs/DATA_TYPES.md) — every TypeScript interface with field annotations, seed consistency rules, backend mapping notes
- [`docs/COMPONENTS.md`](docs/COMPONENTS.md) — component hierarchy, props tables, design tokens, Ionicon reference
