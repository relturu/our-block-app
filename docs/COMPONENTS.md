# Around Pittsburgh — Components Reference

All shared components live in `src/components/`. Screens live in `src/screens/`.

---

## Naming Conventions

| Pattern | Meaning |
|---|---|
| `*Screen.tsx` | Full-screen view registered in the navigator |
| `*Sheet.tsx` | Bottom sheet modal (wraps `BottomSheet`) |
| `*Card.tsx` | List card with image and body |
| `*Row.tsx` | Single-line list item |
| `*GridItem.tsx` | 2-column grid thumbnail |
| Plain name | Generic utility component |

---

## Component Hierarchy

```
App.tsx
├── DiscoverScreen
│   ├── EventCard → AvatarStack
│   ├── BusinessCard
│   ├── TagChip
│   ├── FilterSheet → BottomSheet
│   └── Toast
├── SavedScreen
│   ├── SavedGroupCard → SavedGridItem
│   └── EmptyState
├── CommunitiesScreen
│   ├── CommunityRow
│   ├── FriendRow
│   └── EmptyState
├── ProfileScreen
│   └── NotificationsSheet → BottomSheet
├── EventDetailScreen
│   ├── DetailActionBar
│   ├── AvatarStack
│   ├── ShareSheet → BottomSheet
│   └── Toast
├── BusinessDetailScreen
│   ├── DetailActionBar
│   └── Toast
├── CommunityDetailScreen
│   ├── CommunityPostCard
│   ├── AvatarStack
│   └── EmptyState
└── FriendProfileScreen
    └── EventCard → AvatarStack
```

---

## Shared Components

### `EventCard`
Displays an event in the Discover list and FriendProfileScreen mutual saves.

| Prop | Type | Description |
|---|---|---|
| `event` | `Event` | Event data to display |
| `saved` | `boolean` | Whether bookmark icon is filled |
| `activeFriends` | `{name: string; avatar?: string}[]` | Friends to show in avatar stack |
| `onPress` | `() => void` | Navigate to EventDetail |
| `onSave` | `() => void` | Toggle saved state |

**Design notes:** Image height 160. Bookmark button overlays top-right of image with semi-transparent background. Category tags shown as blue pill badges. Friend avatar stack + text shown when `activeFriends.length > 0`.

---

### `BusinessCard`
Displays a Food & Local venue event in the Discover list.

| Prop | Type | Description |
|---|---|---|
| `business` | `Business` | Business/venue data |
| `saved` | `boolean` | Whether bookmarked |
| `onPress` | `() => void` | Navigate to BusinessDetail |
| `onSave` | `() => void` | Toggle saved state |

**Design notes:** Category shown as dark badge overlaying image bottom-left. "Registration required" shown as amber badge if `registrationRequired === true`.

---

### `CommunityRow`
Single row in the Communities → Groups list.

| Prop | Type | Description |
|---|---|---|
| `community` | `Community` | Group data |
| `status` | `CommunityStatus` | Current join state |
| `onPress` | `() => void` | Navigate to CommunityDetail |
| `onJoin` | `() => void` | Dispatch join (sets `"pending"`) |
| `onLeave` | `() => void` | Dispatch leave (sets `"available"`) |

**Status button colors:** Joined = gray outlined; Pending = amber; Available = blue.

---

### `FriendRow`
Single row in the Communities → Friends list.

| Prop | Type | Description |
|---|---|---|
| `profile` | `FriendProfile` | Friend data |
| `status` | `FriendStatus` | Current relationship |
| `onPress` | `() => void` | Navigate to FriendProfile |
| `onAdd` | `() => void` | Send request (sets `"pending"`) |
| `onAccept` | `() => void` | Accept incoming (sets `"friend"`) |
| `onDecline` | `() => void` | Decline incoming (sets `"suggested"`) |
| `onRemove` | `() => void` | Remove/cancel (sets `"suggested"`) |

---

### `SavedGroupCard`
Collapsible section with a header badge count and a 2-column grid of events.

| Prop | Type | Description |
|---|---|---|
| `groupName` | `string` | Category group label |
| `events` | `Event[]` | Events in this group |
| `onEventPress` | `(id: number) => void` | Navigate to EventDetail |
| `onEventUnsave` | `(id: number) => void` | Toggle save off |

**Design notes:** Tapping the header collapses/expands the grid. Count badge shows in header.

---

### `SavedGridItem`
Single 2-column grid cell for a saved event.

| Prop | Type | Description |
|---|---|---|
| `event` | `Event` | Event to display |
| `onPress` | `() => void` | Navigate to EventDetail |
| `onUnsave` | `() => void` | Remove from saved |

**Design notes:** Width = `(screenWidth - 48) / 2`. Image height = width × 0.7.

---

### `CommunityPostCard`
Expandable post card with contributions thread and inline reply input.

| Prop | Type | Description |
|---|---|---|
| `post` | `CommunityPost` | Post data |
| `onAddContribution` | `(postId: string, c: UserContribution) => void` | Add a reply |

**Design notes:** Tapping "X replies" expands the contributions list and shows a reply input. Contribution tag colors: Tip=green, Question=amber, Update=blue, Photo=pink.

---

### `AvatarStack`
Overlapping circles showing friend avatars or initials.

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `{name: string; avatar?: string}[]` | — | People to show |
| `max` | `number` | `3` | Max circles before "+N" overflow |
| `size` | `number` | `28` | Circle diameter in px |

---

### `TagChip`
Category filter pill.

| Prop | Type | Description |
|---|---|---|
| `label` | `string` | Chip label |
| `active` | `boolean` | Blue filled vs. gray |
| `onPress` | `() => void` | Toggle callback |

---

### `DetailActionBar`
Row of icon+label action buttons pinned to screen bottom.

| Prop | Type | Description |
|---|---|---|
| `actions` | `Action[]` | Array of `{icon, label, active?, onPress}` |

**Design notes:** Sits above the safe area inset. Used by EventDetailScreen and BusinessDetailScreen.

---

### `BottomSheet`
Generic modal sheet with handle, optional title, close button, and scrollable content.

| Prop | Type | Description |
|---|---|---|
| `visible` | `boolean` | Show/hide |
| `onClose` | `() => void` | Dismiss callback |
| `title` | `string?` | Optional header title |
| `children` | `ReactNode` | Sheet content |
| `snapHeight` | `number?` | Fixed height; otherwise `maxHeight: "80%"` |

**Design notes:** Tapping the backdrop dismisses. Renders via `<Modal animationType="slide">`.

---

### `FilterSheet`
Composed filter sheet for DiscoverScreen with sort, distance, and category pickers.

| Prop | Type | Description |
|---|---|---|
| `visible` | `boolean` | Show/hide |
| `onClose` | `() => void` | Dismiss |
| `value` | `FilterState` | Current `{sort, maxDistance, category}` |
| `onChange` | `(v: FilterState) => void` | Apply callback |

---

### `ShareSheet`
Share sheet with native `Share.share()` and friend direct-send list.

| Prop | Type | Description |
|---|---|---|
| `visible` | `boolean` | Show/hide |
| `onClose` | `() => void` | Dismiss |
| `title` | `string` | Title of item being shared |
| `friends` | `FriendProfile[]` | Full friend list (filtered to `"friend"` status internally) |
| `onShareToFriend` | `(id: string) => void` | Direct send callback |

---

### `NotificationsSheet`
Push / in-app notification toggles.

| Prop | Type | Description |
|---|---|---|
| `visible` | `boolean` | Show/hide |
| `onClose` | `() => void` | Dismiss |
| `pushEnabled` | `boolean` | Current push state |
| `inAppEnabled` | `boolean` | Current in-app state |
| `onTogglePush` | `() => void` | Toggle push |
| `onToggleInApp` | `() => void` | Toggle in-app |

---

### `Toast`
2-second floating feedback message.

| Prop | Type | Description |
|---|---|---|
| `message` | `string` | Toast text |
| `visible` | `boolean` | Trigger display (re-triggers on each `true`) |

**Design notes:** `position: "absolute"`, `bottom: 100`, centered. `pointerEvents="none"` so it doesn't block taps. Fade in 200ms → show 1800ms → fade out 300ms.

---

### `EmptyState`
Centered empty list placeholder.

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` | `IoniconName` | `"search-outline"` | Ionicon to display |
| `title` | `string` | — | Primary message |
| `subtitle` | `string?` | — | Optional secondary text |

---

## Styling Reference

| Token | Value | Usage |
|---|---|---|
| Primary blue | `#2563eb` | Buttons, active states, links, tags |
| Background | `#f7f8fa` | Screen background |
| Surface | `#fff` | Cards, sheets, header |
| Text primary | `#0f172a` | Titles, body text |
| Text secondary | `#64748b` | Subtitles, metadata |
| Text muted | `#94a3b8` | Placeholders, timestamps |
| Border | `#e2e8f0` | Card borders, dividers |
| Muted bg | `#f1f5f9` | Chips, toggle backgrounds |
| Blue tint | `#eff6ff` | Tag backgrounds, info blocks |
| Amber | `#fef3c7` / `#92400e` | Pending/registration badges |
| Green | `#dcfce7` / `#15803d` | "Tip" contribution tags |
| Red | `#fee2e2` / `#b91c1c` | Decline button |

**Border radii:** Cards = 14px, Chips = 20px, Sheets = top 20px, Buttons = 24px, Meta blocks = 12px.

**Font weights:** Headers = 800, Titles = 700, Labels = 600, Body = 400–500.

---

## Ionicons Used

| UI Element | Icon Name |
|---|---|
| Bookmark (saved) | `bookmark` / `bookmark-outline` |
| Interested (heart) | `heart` / `heart-outline` |
| Reminder | `notifications` / `notifications-outline` |
| Share | `share-outline` |
| Search | `search-outline` |
| Location | `location-outline` |
| Calendar | `calendar-outline` |
| Filter/options | `options-outline` |
| Back arrow | `arrow-back` |
| People/group | `people` / `people-outline` |
| Person | `person` / `person-outline` |
| Compass (discover) | `compass` / `compass-outline` |
| Send (reply) | `send` |
| Pin (pinned post) | `pin` |
| Heart reactions | `heart-outline` |
| Chevrons | `chevron-up` / `chevron-down` / `chevron-forward` |
| Info circle | `information-circle-outline` |
| Ticket (register) | `ticket-outline` |
| Checkmark circle | `checkmark-circle` |
| Refresh | `refresh-outline` |
| Storefront | `storefront-outline` |
| Chatbubbles | `chatbubbles-outline` |
