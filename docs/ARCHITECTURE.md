# OurBlock — Architecture

## Product Overview

**OurBlock** is a React Native mobile app for discovering community events and local happenings near Oakland / CMU. It targets **community members** who want to find events, save them, track groups, and connect with friends.

This app is a **sample-data prototype** designed for Expo Go — no native build required.

---

## Tech Stack

| Concern | Choice | Notes |
|---|---|---|
| Framework | Expo SDK ~53 | Expo Go compatible, no custom native build |
| Navigation | `@react-navigation/native` + `bottom-tabs` + `native-stack` | Standard RN navigation, Expo Go compatible |
| Styling | `StyleSheet.create()` only | No NativeWind/Tailwind; zero config |
| Icons | `@expo/vector-icons` (Ionicons) | Included in Expo SDK |
| Images | `expo-image` | Better caching than core `<Image>` |
| Persistence | `@react-native-async-storage/async-storage` | Replaces `localStorage` from web prototype |
| State | React Context + `useReducer` | Simple, no extra library |
| Map | **Skipped** | Mapbox requires native build; not Expo Go compatible |

---

## Folder Map

```
our-block-app/
├── App.tsx                    # Root: NavigationContainer + AppProvider + tab/stack setup
├── app.json                   # Expo config (name, slug, scheme, icon)
├── babel.config.js            # expo preset
├── package.json               # Expo/RN dependencies
├── tsconfig.json              # extends expo/tsconfig.base
├── assets/
│   └── icon.png               # App icon
├── src/
│   ├── types/index.ts         # All shared TypeScript interfaces and action types
│   ├── data/seed.ts           # Static Pittsburgh sample data + default state values
│   ├── context/AppContext.tsx # Global state via useReducer + AsyncStorage
│   ├── utils/storage.ts       # Typed AsyncStorage read/write helpers
│   ├── screens/               # Full-screen views (8 total)
│   └── components/            # Shared UI components (16 total)
└── docs/
    ├── ARCHITECTURE.md        # This file
    ├── DATA_TYPES.md          # Type interfaces with field annotations
    └── COMPONENTS.md          # Component reference with props tables
```

---

## Navigation Tree

```
RootNavigator (NativeStackNavigator)
├── "Discover" → TabNavigator (BottomTabNavigator)
│   ├── Discover tab → DiscoverScreen
│   ├── Saved tab    → SavedScreen
│   ├── Communities  → CommunitiesScreen
│   └── Profile      → ProfileScreen
├── EventDetail      → EventDetailScreen    (params: { eventId: number })
├── BusinessDetail   → BusinessDetailScreen (params: { businessId: number })
├── CommunityDetail  → CommunityDetailScreen (params: { communityId: number })
└── FriendProfile    → FriendProfileScreen  (params: { friendId: string })
```

The tab navigator is mounted as the first screen of the root stack. Detail screens are pushed on top of any tab, so the tab bar is hidden on detail screens.

**Navigation from screens:**
- `DiscoverScreen` → `EventDetail`, `BusinessDetail`
- `CommunitiesScreen` → `CommunityDetail`, `FriendProfile`
- `SavedScreen` → `EventDetail`
- `FriendProfileScreen` → `EventDetail`
- `CommunityDetailScreen` (no outbound navigation in this version)

---

## State Flow

```
seed.ts (static data)
    │
    ▼
initialState (AppContext.tsx)
    │  defaults: savedEventIds=[1,11,2,3,12,4], businessSavedIds=[1,2],
    │            communityStates={1:"joined",4:"joined",...}, attendedIds=[6]
    ▼
AppProvider mounts
    │
    ├─► loadAllState() (AsyncStorage parallel reads)
    │       │
    │       ▼
    │   dispatch HYDRATE (merges stored values over defaults)
    │
    ▼
state flows down via useApp() hook
    │
    ▼
User action → dispatch(action) → reducer → new state
    │
    └─► useEffect persists new state → saveState() → AsyncStorage
```

**On next app launch**, AsyncStorage values overwrite the seed defaults, so user changes persist across sessions.

---

## AsyncStorage Key Reference

| Key | Type | Description |
|---|---|---|
| `around-onboarded` | `boolean` | Whether onboarding was completed |
| `around-account-type` | `"individual" \| "organization"` | Account type chosen in onboarding (organization is in beta, not selectable yet) |
| `around-interests` | `string[]` | User's selected interest categories |
| `around-location` | `string` | User's display location |
| `around-saved` | `number[]` | Saved event IDs |
| `around-interested` | `number[]` | "Interested" event IDs |
| `around-attended` | `number[]` | Attended event IDs |
| `around-reminders` | `number[]` | Event IDs with reminders set |
| `around-business-saved` | `number[]` | Saved Food & Local venue IDs |
| `around-local-registered` | `number[]` | Registered venue event IDs |
| `around-communities` | `Record<number, CommunityStatus>` | Per-community join status |
| `around-friends` | `Record<string, FriendStatus>` | Per-friend relationship status |
| `around-community-posts` | `CommunityPost[]` | Full posts array (includes user replies) |
| `around-push` | `boolean` | Push notifications toggle |
| `around-in-app` | `boolean` | In-app alerts toggle |

---

## "User Saves an Event" Walkthrough

1. User taps the bookmark icon on an `EventCard` in `DiscoverScreen`.
2. `EventCard.onSave` calls `dispatch({ type: "TOGGLE_SAVED_EVENT", id: event.id })`.
3. The reducer's `TOGGLE_SAVED_EVENT` case adds or removes the ID from `state.savedEventIds`.
4. The `useEffect` in `AppProvider` detects the state change and calls `saveState()`.
5. `saveState()` serializes `savedEventIds` to `AsyncStorage` under key `around-saved`.
6. `DiscoverScreen` re-renders because `state.savedEventIds` changed; the bookmark icon updates.
7. `SavedScreen` also re-renders showing/hiding the event in its grouped collections.
8. Next app launch: `loadAllState()` reads `around-saved` and restores the array via `HYDRATE`.

---

## Known Simplifications

| Simplification | Reason |
|---|---|
| No map view | Mapbox GL requires a custom native build, incompatible with Expo Go |
| No vendor/business accounts | Complex secondary flow not core to community member experience |
| No real authentication | Prototype; "You" is a hardcoded profile |
| No backend API | All data is static seed data in `src/data/seed.ts` |
| No push notification delivery | Toggle saved to AsyncStorage only; actual APNs/FCM delivery not wired |
| Filtering in component state | Search/filter state lives in `DiscoverScreen`; not persisted |
| No image upload | Community post photos are static seed images |

---

## Next Steps for Adding a Backend

1. **Replace `src/data/seed.ts` data** with API fetch calls (e.g., `useEffect` → `fetch('/api/events')`).
2. **Add authentication** (Firebase Auth, Auth.js, or Clerk). Store the user token in `SecureStore` instead of AsyncStorage.
3. **Replace AsyncStorage social state** (`savedEventIds`, `communityStates`, `friendStates`) with server-side mutations via authenticated API calls.
4. **Add real push notifications** via `expo-notifications` + APNs/FCM registration.
5. **Add a map view** using `react-native-maps` (works with Expo Go via Google Maps on Android; MapKit on iOS).
