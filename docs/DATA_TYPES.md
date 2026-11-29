# OurBlock — Data Types Reference

All types live in `src/types/index.ts`. All seed data lives in `src/data/seed.ts`.

---

## Enums / Literal Types

### `Category`
```typescript
type Category = "Music" | "Food" | "Arts" | "Outdoors" | "Sports" | "Volunteering" | "Technology";
```
Used as event tags. Maps to `SavedGroup` via the table below.

### `SavedGroup`
```typescript
type SavedGroup = "Music" | "Food" | "Exercise" | "Arts" | "Technology" | "Volunteering" | "Other";
```
Used for grouping saved events in `SavedScreen`. Not a direct copy of `Category` — `Outdoors` and `Sports` both map to `"Exercise"`.

**Category → SavedGroup mapping:**
| Category | SavedGroup |
|---|---|
| Music | Music |
| Food | Food |
| Arts | Arts |
| Technology | Technology |
| Volunteering | Volunteering |
| Outdoors | Exercise |
| Sports | Exercise |
| (no matching tag) | Other |

### `FriendStatus`
```typescript
type FriendStatus = "friend" | "pending" | "incoming" | "suggested";
```
- `friend` — accepted connection (shows in event "friends going" lists)
- `pending` — outgoing request sent by the user
- `incoming` — request received from this person
- `suggested` — not yet connected

### `CommunityStatus`
```typescript
type CommunityStatus = "joined" | "pending" | "available";
```
- `joined` — user is a member (counts toward `Profile.Groups` stat)
- `pending` — join request sent, awaiting approval
- `available` — not a member

### `SortOption`
```typescript
type SortOption = "default" | "distance" | "az" | "za";
```
Used in `FilterSheet` and `DiscoverScreen` local state only. Not persisted.

---

## Interfaces

### `Event`

```typescript
interface Event {
  id: number;           // Primary key; also used as array lookup key
  title: string;        // Display title
  date: string;         // Human-readable, e.g. "May 16"
  time: string;         // Human-readable, e.g. "6:30 PM"
  location: string;     // Venue name + neighborhood
  distance: number;     // Miles from Oakland/CMU (approximate)
  tags: Category[];     // 1–2 categories
  organizer: string;    // Short organizer name displayed on card
  description: string;  // 1–2 sentence event description
  image: string;        // Unsplash URL (remote)
  friends: string[];    // First names of friends interested (must match FriendProfile.name.split(" ")[0])
  past?: boolean;       // If true, hidden from Discover feed; shown in attendance history
}
```

**Example:**
```json
{
  "id": 1,
  "title": "Millvale Music Festival",
  "date": "May 16",
  "time": "6:30 PM",
  "location": "Mr. Smalls Theatre, Millvale",
  "distance": 3.2,
  "tags": ["Music", "Arts"],
  "organizer": "PGH City Paper",
  "description": "An evening of live sets from Pittsburgh's most exciting independent artists.",
  "image": "https://images.unsplash.com/...",
  "friends": ["Maya", "Jon", "Priya"]
}
```

**Backend mapping:** `Event.id` → `events.id` (primary key). `Event.friends` → join table `event_attendees (event_id, user_id)`. `Event.distance` → computed from user location at query time, not stored.

---

### `Business`

```typescript
interface Business {
  id: number;                    // Primary key
  name: string;                  // Venue name
  postTitle: string;             // Event/happening title
  category: string;              // e.g. "Open Mic", "Live Jazz", "Holiday Event"
  postDate: string;              // Human-readable, e.g. "Thu, Nov 20 · 6:00 PM"
  registrationRequired: boolean; // Show "Register" button in detail view
  distance: number;              // Miles from Oakland/CMU
  image: string;                 // Unsplash URL
  address: string;               // Street address
  description: string;           // 1–2 sentences
}
```

**Backend mapping:** Would split into `venues` table (id, name, address, lat, lng) and `venue_events` table (id, venue_id, title, category, date_time, registration_required).

---

### `Community`

```typescript
interface Community {
  id: number;          // Primary key; also used as key in communityStates
  name: string;        // Group name
  affiliation: string; // University, neighborhood, or org
  description: string; // 1–2 sentences
  members: number;     // Total member count (static in prototype)
  image: string;       // Banner / thumbnail photo URL
}
```

**Backend mapping:** `communities` table. `members` count → `COUNT(*)` from `memberships` join table.

---

### `CommunityPost`

```typescript
interface CommunityPost {
  id: string;               // Unique post ID, e.g. "cp-1"
  communityId: number;      // FK → Community.id
  title: string;            // Post heading
  content: string;          // Post body
  publisherName: string;    // Org or person name
  pinned?: boolean;         // Pinned posts shown first
  eventRef?: {              // Optional linked event card
    date: string;
    title: string;
    location: string;
    image: string;
  };
  reactions: number;        // Like/reaction count (static in prototype)
  contributions: UserContribution[];  // Thread of replies
}
```

**Backend mapping:** `community_posts` table. `eventRef` → FK `event_id` nullable. `reactions` → `post_reactions` join table. `contributions` → `post_contributions` table.

---

### `UserContribution`

```typescript
interface UserContribution {
  id: string;                            // Unique ID
  author: string;                        // Display name
  authorRole: "Member" | "Manager";     // Used for display badge
  text: string;                          // Reply content
  tag?: "Tip" | "Question" | "Update" | "Photo";  // Optional label
  createdAt: string;                     // Human-readable, e.g. "4 hr ago"
  isMine?: boolean;                      // Highlights the user's own replies
}
```

---

### `FriendProfile`

```typescript
interface FriendProfile {
  id: string;             // Unique slug, e.g. "maya-chen"
  name: string;           // Full name
  handle: string;         // @handle
  neighborhood: string;   // Pittsburgh neighborhood
  avatar: string;         // pravatar.cc URL (remote)
  interests: string[];    // Interest labels
  groupIds: number[];     // Community IDs this person is in; used for "shared groups" computation
  savedEventIds: number[];// Event IDs saved by this person; used for "mutually saved" computation
  defaultStatus: FriendStatus;  // Seed state; overridden by AppState.friendStates at runtime
}
```

**Backend mapping:** `users` table. `groupIds` → `memberships` join table. `savedEventIds` → `saved_events` join table.

---

### `AppState`

```typescript
interface AppState {
  onboarded: boolean;
  selectedInterests: string[];
  location: string;
  savedEventIds: number[];
  interestedEventIds: number[];
  attendedEventIds: number[];
  reminderEventIds: number[];
  businessSavedIds: number[];
  registeredBusinessIds: number[];
  communityStates: Record<number, CommunityStatus>;  // keyed by community.id
  friendStates: Record<string, FriendStatus>;         // keyed by friend.id
  communityPosts: CommunityPost[];                    // full array including user contributions
  pushEnabled: boolean;
  inAppEnabled: boolean;
}
```

---

## Seed Data Consistency Rules

1. **`event.friends` names** must be first names of profiles in `FRIEND_PROFILES`. Only profiles with status `"friend"` (Maya, Jon, Priya by default) appear as interested friends in event cards and detail views.

2. **`profile.groupIds`** must be IDs present in `COMMUNITIES`. Used to compute "shared groups" in `FriendProfileScreen` and friend avatars in `CommunityDetailScreen`.

3. **`profile.savedEventIds`** must be IDs present in `EVENTS`. Used to compute "mutually saved" events in `FriendProfileScreen`.

4. **Default saved counts:** `DEFAULT_SAVED_EVENT_IDS = [1, 11, 2, 3, 12, 4]` (6 events) + `DEFAULT_BUSINESS_SAVED_IDS = [1, 2]` (2 venues) = 8 total saved items, matching `ProfileScreen` stats.

5. **Default groups:** Communities `1` and `4` have status `"joined"` by default → `ProfileScreen` shows `Groups: 2`.

---

## Data Relationships

```
Event ─── friends: string[] ──────────────────► FriendProfile.name (first name)
Event ─── id ────────────────────────────────► AppState.savedEventIds[]
                                              ► AppState.interestedEventIds[]
                                              ► AppState.attendedEventIds[]
                                              ► FriendProfile.savedEventIds[]

Community ─── id ────────────────────────────► AppState.communityStates[id]
                                              ► FriendProfile.groupIds[]

FriendProfile ─── id ────────────────────────► AppState.friendStates[id]

CommunityPost ─── communityId ───────────────► Community.id
CommunityPost ─── contributions[] ───────────► UserContribution[]
```
