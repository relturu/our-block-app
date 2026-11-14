import { type FormEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react"
import mapboxgl from "mapbox-gl"
import "mapbox-gl/dist/mapbox-gl.css"

mapboxgl.accessToken =
  "pk.eyJ1IjoiamFzbWluZXMyMDIzIiwiYSI6ImNtdmU3YWU4MTE5ZXEyeW9nczV5cGdyNHIifQ.LYj5acmtDKifaLB9k7JLdg"

type AccountType = "regular" | "vendor"
type OrgCategory =
  | "Business"
  | "University Organization"
  | "Nonprofit"
  | "Independent Organizer"
type VerificationStatus = "unverified" | "pending" | "verified" | "rejected"
type VerificationMethod = "email" | "university" | "manual"

type VendorVerification = {
  status: VerificationStatus
  method?: VerificationMethod
  submittedAt?: string
  verifiedAt?: string
  reviewedAt?: string
  rejectionReason?: string
  evidenceSummary?: string
  verifiedEmail?: string
}

type Tab = "events" | "saved" | "communities" | "profile"
type SortOption = "default" | "distance" | "az" | "za"
type Screen =
  | { type: "tab"; tab: Tab }
  | { type: "event"; id: number }
  | {
      type: "business"
      id: number
    }
  | { type: "organizer"; name: string }
  | { type: "community"; id: number }
  | { type: "friend"; id: string }

type EventItem = {
  id: number
  title: string
  date: string
  time: string
  location: string
  distance: number
  tags: string[]
  organizer: string
  affiliation: string
  verified: boolean
  image: string
  description: string
  friends: string[]
  past?: boolean
  visibility?: "public" | "community"
  communityId?: number
  status?: "draft" | "published"
  promoted?: boolean
  vendorId?: string
}

type ContributionTag = "Tip" | "Question" | "Update" | "Photo"

type UserContribution = {
  id: string
  author: string
  authorRole: "Member" | "Manager"
  isMine?: boolean
  text: string
  tag?: ContributionTag
  createdAt: string
  edited?: boolean
  featured?: boolean
}

type CommunityPost = {
  id: string
  communityId: number
  title: string
  categoryTag: string
  content: string
  publisherName: string
  authorRole?: "Official" | "Member"
  isMine?: boolean
  createdAt: string
  edited?: boolean
  pinned?: boolean
  images?: string[]
  eventRef?: {
    id?: number
    date: string
    title: string
    location: string
    image: string
    visibility?: "public" | "community"
  }
  trailMeta?: string[]
  reactions: number
  contributions: UserContribution[]
}

type FriendStatus = "friend" | "pending" | "incoming" | "suggested"

type FriendProfile = {
  id: string
  name: string
  handle: string
  neighborhood: string
  avatar: string
  bio: string
  interests: string[]
  groupIds: number[]
  savedEventIds: number[]
  stats: {
    events: number
    groups: number
    mutualFriends: number
  }
  defaultStatus: FriendStatus
}

const photos = {
  concert:
    "https://images.unsplash.com/photo-1578946956849-3b335519f039?auto=format&fit=crop&w=900&q=85",
  stage:
    "https://images.unsplash.com/photo-1580751314005-bfd5224adfdc?auto=format&fit=crop&w=900&q=85",
  stadium:
    "https://images.unsplash.com/photo-1753750711251-56a8612389eb?auto=format&fit=crop&w=900&q=85",
  city: "https://images.unsplash.com/photo-1592748752489-40082b21cd99?auto=format&fit=crop&w=900&q=85",
  bridge:
    "https://images.unsplash.com/photo-1709054965323-d49936f62cce?auto=format&fit=crop&w=900&q=85",
  campus:
    "https://images.unsplash.com/photo-1646673592133-e4a410a0e3d4?auto=format&fit=crop&w=900&q=85",
  phipps:
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Phipps_conservatory%2C_south_wing_%286582451295%29.jpg/1280px-Phipps_conservatory%2C_south_wing_%286582451295%29.jpg",
  food: "https://images.unsplash.com/photo-1666633050341-5580de071aed?auto=format&fit=crop&w=900&q=85",
  coffee:
    "https://images.unsplash.com/photo-1633046483479-932d80cd4356?auto=format&fit=crop&w=900&q=85",
  sandwich:
    "https://images.unsplash.com/photo-1633641471128-5f32086b98c6?auto=format&fit=crop&w=900&q=85",
  cake: "https://images.unsplash.com/photo-1629498410488-2fb40497e7e6?auto=format&fit=crop&w=900&q=85",
  wine: "https://images.unsplash.com/photo-1665623100767-76cacec99ce8?auto=format&fit=crop&w=900&q=85",
  outdoorCover:
    "https://images.unsplash.com/photo-1770563181920-b1defff2ad0c?auto=format&fit=crop&w=1200&q=85",
  outdoorClub:
    "https://images.unsplash.com/photo-1779989301546-51dedcac3912?auto=format&fit=crop&w=300&q=85",
  ohiopyle:
    "https://images.unsplash.com/photo-1759513293475-6f690d64bab9?auto=format&fit=crop&w=900&q=85",
  hikeOne:
    "https://images.unsplash.com/photo-1613560137150-5c20f1fb0fbc?auto=format&fit=crop&w=600&q=85",
  hikeTwo:
    "https://images.unsplash.com/photo-1669833416441-8369a843c849?auto=format&fit=crop&w=600&q=85",
  hikeThree:
    "https://images.unsplash.com/photo-1779989301701-f7d572e3df76?auto=format&fit=crop&w=600&q=85",
  hikeFour:
    "https://images.unsplash.com/photo-1779989301541-1ab03e3ef1ad?auto=format&fit=crop&w=600&q=85",
  frickTrail:
    "https://images.unsplash.com/photo-1591268245679-cb25f3116aa8?auto=format&fit=crop&w=900&q=85",
}

const initialEvents: EventItem[] = [
  {
    id: 1,
    title: "Millvale Music Festival",
    date: "May 16",
    time: "6:30 PM",
    location: "Mr. Smalls Theatre, Millvale",
    distance: 3.2,
    tags: ["Music", "Arts"],
    organizer: "PGH City Paper",
    affiliation: "Pittsburgh City Paper",
    verified: true,
    image: photos.concert,
    description:
      "An evening of live sets from Pittsburgh's most exciting independent artists, with food trucks and pop-up makers.",
    friends: ["Maya", "Jon", "Priya", "Omar"],
  },
  {
    id: 2,
    title: "Night Market at Bakery Square",
    date: "May 17",
    time: "5:00 PM",
    location: "Bakery Square, Larimer",
    distance: 1.8,
    tags: ["Food", "Arts"],
    organizer: "Made in PGH",
    affiliation: "Made in Pittsburgh",
    verified: true,
    image: photos.food,
    description:
      "Shop local makers, discover neighborhood restaurants, and enjoy an open-air evening with live music.",
    friends: ["Priya", "Leo", "Sam", "Omar"],
  },
  {
    id: 3,
    title: "Schenley Sunset Yoga",
    date: "May 18",
    time: "7:15 PM",
    location: "Flagstaff Hill, Oakland",
    distance: 0.7,
    tags: ["Outdoors", "Sports"],
    organizer: "CMU Wellness",
    affiliation: "Carnegie Mellon University",
    verified: true,
    image: photos.city,
    description:
      "A restorative, all-levels outdoor yoga session overlooking the city. Bring a mat and water.",
    friends: ["Jon", "Nina", "Alex", "Omar"],
  },
  {
    id: 4,
    title: "Robotics Open Lab",
    date: "May 20",
    time: "4:30 PM",
    location: "Newell-Simon Hall, CMU",
    distance: 0.3,
    tags: ["Technology"],
    organizer: "CMU Robotics Club",
    affiliation: "Carnegie Mellon University",
    verified: true,
    image: photos.campus,
    description:
      "Tour student projects, meet builders, and get hands-on with robots in our weekly open lab.",
    friends: ["Maya", "Priya", "Omar"],
  },
  {
    id: 5,
    title: "Three Rivers Trail Cleanup",
    date: "May 24",
    time: "9:00 AM",
    location: "Point State Park",
    distance: 4.1,
    tags: ["Volunteering", "Outdoors"],
    organizer: "Riverlife",
    affiliation: "Riverlife Pittsburgh",
    verified: true,
    image: photos.bridge,
    description:
      "Join neighbors for a morning cleanup along the riverfront. Supplies and lunch are provided.",
    friends: ["Jon", "Jordan"],
  },
  {
    id: 6,
    title: "Pirates Student Night",
    date: "May 27",
    time: "7:05 PM",
    location: "PNC Park, North Shore",
    distance: 4.8,
    tags: ["Sports"],
    organizer: "Campus Tickets",
    affiliation: "Student Programs",
    verified: false,
    image: photos.stadium,
    description:
      "Discounted student tickets, a pregame meetup, and one of baseball's best skyline views.",
    friends: ["Sam", "Jordan"],
  },
  {
    id: 7,
    title: "Phipps After Dark",
    date: "May 30",
    time: "6:00 PM",
    location: "Phipps Conservatory",
    distance: 1.1,
    tags: ["Arts", "Outdoors"],
    organizer: "Phipps Conservatory",
    affiliation: "Phipps Conservatory",
    verified: true,
    image: photos.phipps,
    description:
      "Explore the glasshouse after hours with ambient music, botanical cocktails, and artist installations.",
    friends: ["Maya", "Priya", "Sam"],
  },
  {
    id: 8,
    title: "AI for Good Demo Night",
    date: "Jun 3",
    time: "6:30 PM",
    location: "Swartz Center, CMU",
    distance: 0.5,
    tags: ["Technology", "Volunteering"],
    organizer: "Tartan Entrepreneurs",
    affiliation: "Swartz Center",
    verified: true,
    image: photos.stage,
    description:
      "See student teams present practical AI projects designed for Pittsburgh nonprofits.",
    friends: ["Priya", "Omar", "Nina"],
  },
  {
    id: 9,
    title: "Lawrenceville Art Walk",
    date: "Jun 7",
    time: "12:00 PM",
    location: "Butler Street, Lawrenceville",
    distance: 2.9,
    tags: ["Arts", "Food"],
    organizer: "LVP Collective",
    affiliation: "Lawrenceville Corporation",
    verified: false,
    image: photos.city,
    description:
      "Gallery openings, sidewalk performances, and special menus along Butler Street.",
    friends: ["Alex"],
  },
  {
    id: 10,
    title: "Frick Park Birding Walk",
    date: "Jun 8",
    time: "8:00 AM",
    location: "Frick Environmental Center",
    distance: 3.4,
    tags: ["Outdoors"],
    organizer: "Bird Lab PGH",
    affiliation: "Independent",
    verified: false,
    image: photos.bridge,
    description:
      "A relaxed guided walk for new and experienced birders. Loaner binoculars are available.",
    friends: ["Jon", "Leo"],
  },
  {
    id: 11,
    title: "Strip District Jazz & Vinyl Night",
    date: "Jun 11",
    time: "7:30 PM",
    location: "Kingfly Spirits, Strip District",
    distance: 2.2,
    tags: ["Music", "Arts"],
    organizer: "PGH Jazz Collective",
    affiliation: "Strip District",
    verified: true,
    image: photos.concert,
    description:
      "Live brass & vinyl sets in a brick loft with local mocktails and listening booths.",
    friends: ["Maya", "Jon"],
  },
  {
    id: 12,
    title: "Schenley Morning 5K Run Club",
    date: "Jun 14",
    time: "8:30 AM",
    location: "Schenley Oval, Oakland",
    distance: 0.7,
    tags: ["Sports", "Outdoors"],
    organizer: "East End Run & Coffee",
    affiliation: "Shadyside · Squirrel Hill",
    verified: true,
    image: photos.frickTrail,
    description:
      "Easy social 5K loop followed by cold brew and pastries with neighborhood runners.",
    friends: ["Maya", "Jon", "Jordan"],
  },
]

const businesses = [
  {
    id: 1,
    name: "Commonplace Coffee",
    postTitle: "Neighborhood Acoustic Open Mic",
    category: "Open Mic",
    postDate: "Thu, Nov 20 · 6:00 PM",
    registrationRequired: false,
    distance: 0.4,
    image: photos.coffee,
    address: "1501 Buena Vista St, Pittsburgh",
    description:
      "Acoustic songs, poetry, and short sets in the cafe. Sign-ups open at 5:30 PM at the counter.",
  },
  {
    id: 2,
    name: "The Porch at Schenley",
    postTitle: "Friday Candlelit Jazz Quartet",
    category: "Live Jazz",
    postDate: "Fri, Nov 21 · 7:30 PM",
    registrationRequired: false,
    distance: 0.6,
    image: photos.sandwich,
    address: "221 Schenley Dr, Pittsburgh",
    description:
      "Special live jazz set in the dining room with seasonal dinner & drinks.",
  },
  {
    id: 3,
    name: "The Vandal",
    postTitle: "Thanksgiving Eve Wine & Grazing Night",
    category: "Holiday Event",
    postDate: "Wed, Nov 26 · 6:30 PM",
    registrationRequired: true,
    distance: 2.6,
    image: photos.wine,
    address: "4306 Butler St, Pittsburgh",
    description:
      "Limited holiday tasting tables featuring natural wines and small plates. Guests must register in advance.",
  },
  {
    id: 4,
    name: "Driftwood Oven",
    postTitle: "Holiday Sourdough & Pizza Night",
    category: "Holiday Workshop",
    postDate: "Sun, Nov 23 · 1:00 PM",
    registrationRequired: true,
    distance: 2.1,
    image: photos.food,
    address: "3615 Butler St, Lawrenceville",
    description:
      "Hands-on seasonal dough workshop and brick-oven tastings. Pre-registration required for seating.",
  },
  {
    id: 5,
    name: "Millie's Homemade Ice Cream",
    postTitle: "Winter Pie & Gelato Tasting",
    category: "Holiday Event",
    postDate: "Tue, Nov 25 · 5:00 PM",
    registrationRequired: true,
    distance: 0.8,
    image: photos.cake,
    address: "232 S Highland Ave, Pittsburgh",
    description:
      "Holiday flavor preview and pie pairings before seasonal pre-orders close. Registration required.",
  },
]

const communities = [
  {
    id: 1,
    name: "CMU Outdoor Club",
    affiliation: "Carnegie Mellon University",
    status: "joined",
    description:
      "Weekend hikes, climbing trips, and outdoor skills for every experience level.",
    members: 642,
  },
  {
    id: 4,
    name: "East End Run & Coffee",
    affiliation: "Shadyside · Squirrel Hill",
    status: "joined",
    description:
      "Casual 5K neighborhood runs through Schenley and Frick Park followed by espresso and pastries at local cafes.",
    members: 485,
  },
  {
    id: 2,
    name: "Pittsburgh Foodies",
    affiliation: "Greater Pittsburgh",
    status: "pending",
    description:
      "Share hidden gems, new openings, and the best bites around the city.",
    members: 1240,
  },
  {
    id: 3,
    name: "Tech & Social Impact",
    affiliation: "Swartz Center",
    status: "available",
    description:
      "Builders using technology to make Pittsburgh stronger and more equitable.",
    members: 318,
  },
  {
    id: 5,
    name: "Three Rivers Cycling",
    affiliation: "Pittsburgh Bike Community",
    status: "available",
    description:
      "Social trail rides along the Eliza Furnace, Three Rivers Heritage, and Montour trails.",
    members: 519,
  },
  {
    id: 6,
    name: "Lawrenceville Arts Collective",
    affiliation: "Lawrenceville · Penn Ave",
    status: "available",
    description:
      "Gallery hops, printmaking nights, open studios, and First Fridays along Penn Avenue.",
    members: 384,
  },
]

const initialFriendProfiles: FriendProfile[] = [
  {
    id: "maya-chen",
    name: "Maya Chen",
    handle: "@mayachen",
    neighborhood: "Shadyside",
    avatar: "https://i.pravatar.cc/120?img=32",
    bio: "Weekend trail runner, film club regular, and always hunting for cozy coffee spots.",
    interests: ["Outdoors", "Music", "Coffee"],
    groupIds: [1, 4, 2],
    savedEventIds: [1, 4, 7],
    stats: { events: 18, groups: 3, mutualFriends: 7 },
    defaultStatus: "friend",
  },
  {
    id: "jon-bell",
    name: "Jon Bell",
    handle: "@jonbell",
    neighborhood: "Lawrenceville",
    avatar: "https://i.pravatar.cc/120?img=12",
    bio: "Biking the river trails, live indie shows in Millvale, and food truck Fridays.",
    interests: ["Music", "Food", "Cycling"],
    groupIds: [4, 5],
    savedEventIds: [1, 3, 5],
    stats: { events: 12, groups: 2, mutualFriends: 5 },
    defaultStatus: "friend",
  },
  {
    id: "priya-shah",
    name: "Priya Shah",
    handle: "@priyashah",
    neighborhood: "Squirrel Hill",
    avatar: "https://i.pravatar.cc/120?img=44",
    bio: "Community gardener and weekend brunch explorer around Schenley Park.",
    interests: ["Food", "Arts", "Volunteering"],
    groupIds: [1, 2, 6],
    savedEventIds: [2, 4, 8],
    stats: { events: 24, groups: 3, mutualFriends: 9 },
    defaultStatus: "friend",
  },
  {
    id: "omar-hassan",
    name: "Omar Hassan",
    handle: "@omarhassan",
    neighborhood: "Oakland",
    avatar: "https://i.pravatar.cc/120?img=14",
    bio: "Product builder into civic tech, pickup soccer, and late-night espresso.",
    interests: ["Technology", "Sports", "Coffee"],
    groupIds: [1, 3, 4],
    savedEventIds: [1, 2, 4],
    stats: { events: 15, groups: 3, mutualFriends: 6 },
    defaultStatus: "incoming",
  },
  {
    id: "nina-patel",
    name: "Nina Patel",
    handle: "@ninapatel",
    neighborhood: "Strip District",
    avatar: "https://i.pravatar.cc/120?img=45",
    bio: "Ceramics student and Saturday morning farmers market regular.",
    interests: ["Arts", "Food", "Markets"],
    groupIds: [2, 6],
    savedEventIds: [3, 8],
    stats: { events: 21, groups: 2, mutualFriends: 4 },
    defaultStatus: "suggested",
  },
  {
    id: "alex-rivera",
    name: "Alex Rivera",
    handle: "@alexrivera",
    neighborhood: "Bloomfield",
    avatar: "https://i.pravatar.cc/120?img=11",
    bio: "Hiking Ohiopyle, film photography walks, and rooftop jazz nights.",
    interests: ["Outdoors", "Arts", "Music"],
    groupIds: [1, 6],
    savedEventIds: [3, 9],
    stats: { events: 9, groups: 2, mutualFriends: 3 },
    defaultStatus: "suggested",
  },
  {
    id: "jordan-lee",
    name: "Jordan Lee",
    handle: "@jordanlee",
    neighborhood: "South Side",
    avatar: "https://i.pravatar.cc/120?img=15",
    bio: "Morning 5Ks, bouldering sessions, and neighborhood trivia teams.",
    interests: ["Sports", "Outdoors", "Coffee"],
    groupIds: [4, 5],
    savedEventIds: [5, 12],
    stats: { events: 14, groups: 2, mutualFriends: 2 },
    defaultStatus: "suggested",
  },
  {
    id: "sam-wilson",
    name: "Sam Wilson",
    handle: "@samwilson",
    neighborhood: "Regent Square",
    avatar: "https://i.pravatar.cc/120?img=5",
    bio: "Park trail cleanups, acoustic sets, and discovering neighborhood bakeries.",
    interests: ["Volunteering", "Outdoors", "Food"],
    groupIds: [1, 4],
    savedEventIds: [2, 6, 7],
    stats: { events: 19, groups: 2, mutualFriends: 5 },
    defaultStatus: "suggested",
  },
  {
    id: "leo-martinez",
    name: "Leo Martinez",
    handle: "@leomartinez",
    neighborhood: "East Liberty",
    avatar: "https://i.pravatar.cc/120?img=68",
    bio: "Civic hackathons, synth meetups, and gallery hops on Penn Ave.",
    interests: ["Technology", "Music", "Arts"],
    groupIds: [3, 6],
    savedEventIds: [2, 10],
    stats: { events: 11, groups: 2, mutualFriends: 3 },
    defaultStatus: "suggested",
  },
]

const initialCommunityPosts: CommunityPost[] = [
  {
    id: "cp-1",
    communityId: 1,
    title: "Ohiopyle Fall Hike — Seat & Gear Update",
    categoryTag: "Trip update",
    content:
      "We have 8 seats left for Ohiopyle. Registration closes Thursday at 6:00 PM, or when all seats are filled. Check in below if you need gear or want to coordinate carpools.",
    publisherName: "CMU Outdoor Club",
    createdAt: "Yesterday",
    pinned: true,
    reactions: 31,
    contributions: [
      {
        id: "uc-1",
        author: "Priya Shah",
        authorRole: "Member",
        text: "Does anyone have an extra pair of trekking poles for Saturday?",
        tag: "Question",
        createdAt: "4 hr ago",
      },
      {
        id: "uc-2",
        author: "Maya Chen",
        authorRole: "Member",
        text: "A few of us are heading to Millvale Music Festival after Saturday's morning walk. Join us!",
        tag: "Tip",
        createdAt: "18 min ago",
        featured: true,
      },
    ],
  },
  {
    id: "cp-2",
    communityId: 1,
    title: "Weekend Trail Highlights & Conditions",
    categoryTag: "Trail guide",
    content:
      "Share recent trail conditions, photos, and route tips from Western PA parks so members can plan their weekend hikes.",
    publisherName: "CMU Outdoor Club",
    createdAt: "2 days ago",
    images: [
      photos.hikeOne,
      photos.hikeTwo,
      photos.hikeThree,
      photos.hikeFour,
    ],
    reactions: 42,
    contributions: [
      {
        id: "uc-3",
        author: "Sam Wilson",
        authorRole: "Member",
        text: "Last weekend at McConnells Mill. Perfect weather, a little mud, and an elite post-hike snack lineup.",
        tag: "Photo",
        createdAt: "2 hr ago",
      },
      {
        id: "uc-4",
        author: "Alex Rivera",
        authorRole: "Member",
        text: "Trail recommendation: the Riverview and Falls Ravine loop in Frick Park is especially good right now (Moderate · 4.2 mi · ~2 hrs).",
        tag: "Tip",
        createdAt: "1 day ago",
      },
    ],
  },
  {
    id: "cp-3",
    communityId: 1,
    title: "Evening Meetups Around Pittsburgh",
    categoryTag: "Community thread",
    content:
      "Heading to a local festival, market, or park session with club members? Drop details below so others can tag along.",
    publisherName: "CMU Outdoor Club",
    createdAt: "3 days ago",
    eventRef: {
      date: "May 16 · 6:30 PM",
      title: "Millvale Music Festival",
      location: "Mr. Smalls Theatre, Millvale",
      image: photos.concert,
    },
    reactions: 18,
    contributions: [],
  },
  {
    id: "cp-4",
    communityId: 2,
    title: "Neighborhood Spotlights: Late-Spring Specials",
    categoryTag: "City guide",
    content:
      "Share your favorite weekday lunch specials, coffee spots, and new openings across Oakland, Lawrenceville, and Squirrel Hill.",
    publisherName: "Pittsburgh Foodies",
    createdAt: "Yesterday",
    pinned: true,
    reactions: 24,
    contributions: [
      {
        id: "uc-5",
        author: "Maya Chen",
        authorRole: "Member",
        text: "Commonplace Coffee has 15% off with student ID right now — great morning pastry lineup too.",
        tag: "Tip",
        createdAt: "5 hr ago",
      },
    ],
  },
  {
    id: "cp-5",
    communityId: 3,
    title: "Spring Civic Tech & Nonprofit Demo Prep",
    categoryTag: "Announcement",
    content:
      "Looking for teammates or feedback before AI for Good Demo Night at the Swartz Center? Post your project update or open roles below.",
    publisherName: "Tech & Social Impact",
    createdAt: "2 days ago",
    pinned: true,
    reactions: 19,
    contributions: [
      {
        id: "uc-6",
        author: "Omar Hassan",
        authorRole: "Member",
        text: "Looking for a frontend collaborator to help polish our transit accessibility map before June 3!",
        tag: "Update",
        createdAt: "6 hr ago",
      },
    ],
  },
  {
    id: "cp-6",
    communityId: 4,
    title: "Saturday 5K Loop + Commonplace Coffee Stop",
    categoryTag: "Run route",
    content:
      "Meet at 9:00 AM by the Phipps Conservatory steps for an easy, conversational 5K loop around Schenley Park, then walk over to Commonplace Coffee in Squirrel Hill.",
    publisherName: "East End Run & Coffee",
    createdAt: "Yesterday",
    pinned: true,
    images: [photos.frickTrail, photos.coffee],
    reactions: 29,
    contributions: [
      {
        id: "uc-7",
        author: "Nina Patel",
        authorRole: "Member",
        text: "Joining the 10:00/mi group this Saturday — happy to save a big table on the back patio at Commonplace!",
        tag: "Update",
        createdAt: "3 hr ago",
      },
      {
        id: "uc-8",
        author: "Leo Martinez",
        authorRole: "Member",
        text: "Is there a bag drop near Phipps or should we plan to run light?",
        tag: "Question",
        createdAt: "1 hr ago",
      },
    ],
  },
  {
    id: "cp-7",
    communityId: 4,
    title: "Wednesday Evening Pace Groups — All Speeds Welcome",
    categoryTag: "Group update",
    content:
      "We added a dedicated 11:00/mi jog group and a brisk walking group starting from Walnut Street so everyone finishes around the same time.",
    publisherName: "East End Run & Coffee",
    createdAt: "3 days ago",
    reactions: 19,
    contributions: [
      {
        id: "uc-9",
        author: "Sam Wilson",
        authorRole: "Member",
        text: "Tried the walking group last week and loved it — super welcoming vibe for beginners.",
        tag: "Tip",
        createdAt: "1 day ago",
      },
    ],
  },
]

const interests = [
  "Music",
  "Food",
  "Arts",
  "Outdoors",
  "Sports",
  "Volunteering",
  "Technology",
]

const iconPaths: Record<string, string> = {
  calendar: "M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z",
  map: "m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15",
  bookmark: "M6 3h12v18l-6-4-6 4V3Z",
  people:
    "M16 19c0-2.2-1.8-4-4-4s-4 1.8-4 4m4-7a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6 1c1.8.4 3 1.8 3 3.5M17 4.5a3 3 0 0 1 0 5.5M6 13c-1.8.4-3 1.8-3 3.5M7 4.5A3 3 0 0 0 7 10",
  person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7 9a7 7 0 0 0-14 0",
  search: "m21 21-4.4-4.4m2.4-5.1a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z",
  sliders: "M4 7h10m4 0h2M4 17h2m4 0h10M14 4v6M6 14v6",
  heart:
    "M20.8 5.8a5.5 5.5 0 0 0-7.8 0L12 7l-1.1-1.2a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z",
  share: "M12 16V3m-5 5 5-5 5 5M5 13v8h14v-8",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Zm-8 12h4",
  back: "m15 18-6-6 6-6",
  chevron: "m9 18 6-6-6-6",
  x: "M6 6l12 12M18 6 6 18",
  check: "m5 12 4 4L19 6",
  plus: "M12 5v14M5 12h14",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-8 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  location: "M3 11a8 8 0 0 1 8-8v4l9-5-5 9h4a8 8 0 0 1-8 8",
  pencil: "m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-15v6l4 2",
  trash: "M4 7h16M9 7V4h6v3m3 0-1 14H7L6 7m4 4v6m4-6v6",
  store:
    "M4 10v11h16V10M3 4h18l-1 6a3 3 0 0 1-4 0 3 3 0 0 1-4 0 3 3 0 0 1-4 0 3 3 0 0 1-4 0l-1-6Zm5 17v-6h6v6",
  comment: "M21 12a8 8 0 0 1-8 8H5l-3 2 1-5a9 9 0 1 1 18-5Z",
  photo: "M4 5h16v14H4V5Zm0 11 5-5 4 4 2-2 5 5M9 9h.01",
  question:
    "M9.5 9a2.5 2.5 0 1 1 3.2 2.4c-.7.3-.7.9-.7 1.6m0 4h.01M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  refresh: "M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5",
  shield: "M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3Z",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  grid: "M3 3h7v7H3V3Zm11 0h7v7h-7V3ZM3 14h7v7H3v-7Zm11 0h7v7h-7v-7Z",
}

function Icon({
  name,
  size = 22,
  filled = false,
}: {
  name: string
  size?: number
  filled?: boolean
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={iconPaths[name]} />
    </svg>
  )
}

function AvatarStack({ names, onTap }: { names: string[]; onTap?: () => void }) {
  const colors = ["bg-violet-500", "bg-amber-500", "bg-sky-500"]
  return (
    <button
      className="flex items-center text-left"
      onClick={(e) => {
        e.stopPropagation()
        onTap?.()
      }}
    >
      <span className="flex -space-x-2">
        {names.slice(0, 3).map((name, i) => (
          <span
            key={name}
            className={`grid h-7 w-7 place-items-center rounded-full border-2 border-white text-[10px] font-bold text-white ${colors[i % colors.length]}`}
          >
            {name[0]}
          </span>
        ))}
      </span>
      <span className="ml-2 text-xs font-medium text-slate-500">
        {names.length} {names.length === 1 ? "friend" : "friends"} interested
      </span>
    </button>
  )
}

function Sheet({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/35 backdrop-blur-[2px]"
      onMouseDown={onClose}
    >
      <div
        className="sheet max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-white px-5 pb-8 pt-3 shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-300" />
        <div className="mb-5 flex items-center justify-between">
          <div className="text-xl font-bold tracking-tight text-slate-950">
            {title}
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close">
            <Icon name="x" size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default function App() {
  const [vendorId] = useState<string>(() => {
    const existing = localStorage.getItem("around-vendor-id")
    if (existing) return existing
    const created = `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
    localStorage.setItem("around-vendor-id", created)
    return created
  })
  const [onboarded, setOnboarded] = useState(
    () => localStorage.getItem("around-onboarded") === "true",
  )
  const [accountType, setAccountType] = useState<AccountType>(() =>
    localStorage.getItem("around-account-type") === "vendor"
      ? "vendor"
      : "regular",
  )
  const [vendorName, setVendorName] = useState(
    () => localStorage.getItem("around-vendor-name") || "Oakland Local Collective",
  )
  const [vendorOrgCategory, setVendorOrgCategory] = useState<OrgCategory>(() => {
    const stored = localStorage.getItem("around-vendor-org-category")
    if (
      stored === "Business" ||
      stored === "University Organization" ||
      stored === "Nonprofit" ||
      stored === "Independent Organizer"
    ) {
      return stored
    }
    return "Business"
  })
  const [vendorWebsite, setVendorWebsite] = useState(
    () => localStorage.getItem("around-vendor-website") || "",
  )
  const [vendorContactEmail, setVendorContactEmail] = useState(
    () => localStorage.getItem("around-vendor-contact-email") || "",
  )
  const [vendorCategory, setVendorCategory] = useState(
    () => localStorage.getItem("around-vendor-category") || "Food & Drink",
  )
  const [vendorBio, setVendorBio] = useState(
    () =>
      localStorage.getItem("around-vendor-bio") ||
      "Hosting neighborhood pop-ups, workshops, and community gatherings around Pittsburgh.",
  )
  const [vendorVerification, setVendorVerification] =
    useState<VendorVerification>({ status: "unverified" })
  const [vendorDrafts, setVendorDrafts] = useState<EventItem[]>([])
  const [onboardingVendorError, setOnboardingVendorError] = useState("")
  const [onboardingStep, setOnboardingStep] = useState(0)
  const [selectedInterests, setSelectedInterests] = useState<string[]>(() =>
    JSON.parse(
      localStorage.getItem("around-interests") ||
        '["Music","Food","Technology"]',
    ),
  )
  const [location, setLocation] = useState(
    () => localStorage.getItem("around-location") || "Oakland",
  )
  const [screen, setScreen] = useState<Screen>({ type: "tab", tab: "events" })
  const [eventsView, setEventsView] = useState<"list" | "map">("list")
  const [profileTab, setProfileTab] = useState<"overview" | "saved">("overview")
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null)
  const [history, setHistory] = useState<Screen[]>([])
  const [events, setEvents] = useState<EventItem[]>(() => {
    const customEvents = JSON.parse(
      localStorage.getItem("around-custom-events") || "[]",
    ).filter((ev: EventItem) => ev.status !== "draft")
    return [...customEvents, ...initialEvents]
  })
  const [saved, setSaved] = useState<number[]>(() => {
    const defaults = [1, 11, 2, 3, 12, 4]
    try {
      const stored = JSON.parse(localStorage.getItem("around-saved") || "null")
      if (!localStorage.getItem("around-saved-seeded-v2")) {
        const merged = Array.from(
          new Set([...(Array.isArray(stored) ? stored : []), ...defaults]),
        )
        localStorage.setItem("around-saved-seeded-v2", "1")
        localStorage.setItem("around-saved", JSON.stringify(merged))
        return merged
      }
      if (Array.isArray(stored)) return stored
    } catch {
      // Fallback to defaults
    }
    return defaults
  })
  const [interested, setInterested] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem("around-interested") || "[1,3,8]"),
  )
  const [attended, setAttended] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem("around-attended") || "[6]"),
  )
  const [reminders, setReminders] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem("around-reminders") || "[]"),
  )
  const [businessSaved, setBusinessSaved] = useState<number[]>(() => {
    const defaults = [1, 2]
    try {
      const stored = JSON.parse(
        localStorage.getItem("around-business-saved") || "null",
      )
      if (!localStorage.getItem("around-biz-saved-seeded-v2")) {
        const merged = Array.from(
          new Set([...(Array.isArray(stored) ? stored : []), ...defaults]),
        )
        localStorage.setItem("around-biz-saved-seeded-v2", "1")
        localStorage.setItem("around-business-saved", JSON.stringify(merged))
        return merged
      }
      if (Array.isArray(stored)) return stored
    } catch {
      // Fallback to defaults
    }
    return defaults
  })
  const [hidden, setHidden] = useState<number[]>([])
  const [mode, setMode] = useState<"events" | "businesses">("events")
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("All")
  const [distance, setDistance] = useState(3)
  const [dateFilter, setDateFilter] = useState("Any date")
  const [sortBy, setSortBy] = useState<SortOption>("default")
  const [shareTarget, setShareTarget] = useState<{
    title: string
    subtitle?: string
    text: string
  } | null>(null)
  const [sentFriends, setSentFriends] = useState<string[]>([])
  const [sheet, setSheet] = useState<
    | null
    | "filters"
    | "actions"
    | "report"
    | "share"
    | "reminder"
    | "create"
    | "notifications"
    | "friends"
    | "editProfile"
    | "verifyOrg"
    | "communityCreateEvent"
    | "communityLinkEvent"
  >(null)
  const [communitiesTab, setCommunitiesTab] = useState<"groups" | "friends">(
    "groups",
  )
  const [registeredLocalIds, setRegisteredLocalIds] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem("around-local-registered") || "[]"),
  )
  const [friendStates, setFriendStates] = useState<
    Record<string, FriendStatus>
  >(() => {
    const defaults: Record<string, FriendStatus> = {}
    initialFriendProfiles.forEach((profile) => {
      defaults[profile.id] = profile.defaultStatus
    })
    try {
      const stored = localStorage.getItem("around-friends")
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed && typeof parsed === "object") {
          return { ...defaults, ...parsed }
        }
      }
    } catch {
      // Fallback to default friend states
    }
    return defaults
  })
  const [communityDraftEvent, setCommunityDraftEvent] = useState<{
    id?: number
    date: string
    title: string
    location: string
    image: string
    visibility: "public" | "community"
    isNew?: boolean
  } | null>(null)
  const [activeId, setActiveId] = useState<number | null>(null)
  const [toast, setToast] = useState("")
  const [communityStates, setCommunityStates] =
    useState<Record<number, string>>(() => {
      const defaults: Record<number, string> = {
        1: "joined",
        2: "pending",
        3: "available",
        4: "joined",
        5: "available",
        6: "available",
      }
      try {
        const stored = localStorage.getItem("around-communities")
        if (stored) {
          const parsed = JSON.parse(stored)
          if (parsed && typeof parsed === "object") {
            return { ...defaults, ...parsed }
          }
        }
      } catch {
        // Fallback to default community states
      }
      return defaults
    })
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(() => {
    try {
      const stored = localStorage.getItem("around-community-posts")
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          const missingMemberSeed = parsed.some(
            (post: CommunityPost) => post.communityId === 4,
          )
            ? []
            : initialCommunityPosts.filter((post) => post.communityId === 4)
          return [...parsed, ...missingMemberSeed]
        }
      }
    } catch {
      // Fallback to seeded community posts
    }
    return initialCommunityPosts
  })
  const [posts, setPosts] = useState<string[]>(() =>
    JSON.parse(
      localStorage.getItem("around-posts") ||
        '["Maya shared Millvale Music Festival"]',
    ),
  )
  const [pushEnabled, setPushEnabled] = useState(
    () => localStorage.getItem("around-push") !== "false",
  )
  const [inAppEnabled, setInAppEnabled] = useState(
    () => localStorage.getItem("around-in-app") !== "false",
  )

  useEffect(() => {
    localStorage.setItem("around-saved", JSON.stringify(saved))
    localStorage.setItem("around-interested", JSON.stringify(interested))
    localStorage.setItem("around-attended", JSON.stringify(attended))
    localStorage.setItem("around-reminders", JSON.stringify(reminders))
    localStorage.setItem("around-interests", JSON.stringify(selectedInterests))
    localStorage.setItem("around-location", location)
    localStorage.setItem("around-account-type", accountType)
    localStorage.setItem("around-vendor-name", vendorName)
    localStorage.setItem("around-vendor-org-category", vendorOrgCategory)
    localStorage.setItem("around-vendor-website", vendorWebsite)
    localStorage.setItem("around-vendor-contact-email", vendorContactEmail)
    localStorage.setItem("around-vendor-category", vendorCategory)
    localStorage.setItem("around-vendor-bio", vendorBio)
  }, [
    saved,
    interested,
    attended,
    reminders,
    selectedInterests,
    location,
    accountType,
    vendorName,
    vendorOrgCategory,
    vendorWebsite,
    vendorContactEmail,
    vendorCategory,
    vendorBio,
  ])

  const apiCall = async (path: string, options: RequestInit = {}) => {
    const res = await fetch(path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "x-vendor-id": vendorId,
        ...(options.headers || {}),
      },
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      const err: any = new Error(data.error || "Request failed")
      err.status = res.status
      err.data = data
      throw err
    }
    return data
  }

  const refreshVendorState = async () => {
    try {
      const data = await apiCall("/api/vendor/state")
      if (data.verification) {
        setVendorVerification(data.verification)
      }
      if (Array.isArray(data.drafts)) {
        setVendorDrafts(data.drafts)
      }
      if (Array.isArray(data.publicVendorEvents)) {
        setEvents((prev) => {
          const nonVendor = prev.filter((ev) => !ev.vendorId)
          const mergedIds = new Set(
            data.publicVendorEvents.map((ev: EventItem) => ev.id),
          )
          return [
            ...data.publicVendorEvents,
            ...nonVendor.filter((ev) => !mergedIds.has(ev.id)),
          ]
        })
      }
    } catch {
      // Backend unavailable fallback keeps default unverified state
    }
  }

  useEffect(() => {
    refreshVendorState()
  }, [vendorId])

  const syncVendorProfileToServer = async (overrides?: {
    name?: string
    orgCategory?: OrgCategory
    website?: string
    contactEmail?: string
    bio?: string
    location?: string
    categories?: string[]
  }) => {
    try {
      const data = await apiCall("/api/vendor/profile", {
        method: "PUT",
        body: JSON.stringify({
          name: overrides?.name ?? vendorName,
          orgCategory: overrides?.orgCategory ?? vendorOrgCategory,
          website: overrides?.website ?? vendorWebsite,
          contactEmail: overrides?.contactEmail ?? vendorContactEmail,
          bio: overrides?.bio ?? vendorBio,
          location: overrides?.location ?? location,
          categories: overrides?.categories ?? selectedInterests,
        }),
      })
      if (data.verification) setVendorVerification(data.verification)
    } catch {
      // Ignore transient sync failure
    }
  }

  useEffect(() => {
    localStorage.setItem("around-business-saved", JSON.stringify(businessSaved))
    localStorage.setItem("around-communities", JSON.stringify(communityStates))
    localStorage.setItem("around-friends", JSON.stringify(friendStates))
    localStorage.setItem(
      "around-community-posts",
      JSON.stringify(communityPosts),
    )
    localStorage.setItem("around-posts", JSON.stringify(posts))
    localStorage.setItem(
      "around-custom-events",
      JSON.stringify(
        events.filter(
          (event) =>
            event.id > 1000 && !event.vendorId && event.status !== "draft",
        ),
      ),
    )
    localStorage.setItem(
      "around-local-registered",
      JSON.stringify(registeredLocalIds),
    )
    localStorage.setItem("around-push", String(pushEnabled))
    localStorage.setItem("around-in-app", String(inAppEnabled))
  }, [
    businessSaved,
    communityStates,
    friendStates,
    registeredLocalIds,
    communityPosts,
    posts,
    events,
    pushEnabled,
    inAppEnabled,
  ])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(""), 2200)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    const mapIsActive =
      onboarded &&
      screen.type === "tab" &&
      screen.tab === "events" &&
      eventsView === "map"
    document.documentElement.classList.toggle("map-page", mapIsActive)
    document.body.classList.toggle("map-page", mapIsActive)
    return () => {
      document.documentElement.classList.remove("map-page")
      document.body.classList.remove("map-page")
    }
  }, [onboarded, screen, eventsView])

  const go = (next: Screen) => {
    setHistory((h) => [...h, screen])
    setScreen(next)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }
  const back = () => {
    const previous = history[history.length - 1] || {
      type: "tab",
      tab: "events" as Tab,
    }
    setHistory((h) => h.slice(0, -1))
    setScreen(previous)
  }
  const toggle = (
    id: number,
    values: number[],
    setter: (v: number[]) => void,
    label: string,
  ) => {
    const next = values.includes(id)
      ? values.filter((value) => value !== id)
      : [...values, id]
    setter(next)
    setToast(values.includes(id) ? `${label} removed` : `${label} added`)
  }
  const openShare = (id?: number) => {
    setActiveId(id ?? null)
    const item = events.find((event) => event.id === id)
    setShareTarget({
      title: item?.title || "Around Pittsburgh",
      subtitle: item ? `${item.date} · ${item.location}` : undefined,
      text: `Check out ${item?.title || "this local find"} on Around Pittsburgh.`,
    })
    setSentFriends([])
    setSheet("share")
  }
  const openShareCustom = (target: {
    title: string
    subtitle?: string
    text: string
  }) => {
    setActiveId(null)
    setShareTarget(target)
    setSentFriends([])
    setSheet("share")
  }

  const activeFriends = useMemo(
    () =>
      initialFriendProfiles.filter(
        (profile) => (friendStates[profile.id] || profile.defaultStatus) === "friend",
      ),
    [friendStates],
  )

  const activeFriendFirstNames = useMemo(
    () => new Set(activeFriends.map((profile) => profile.name.split(" ")[0])),
    [activeFriends],
  )

  const eventsWithActiveFriends = useMemo(
    () =>
      events.map((event) => ({
        ...event,
        friends: event.friends.filter((name) => activeFriendFirstNames.has(name)),
      })),
    [events, activeFriendFirstNames],
  )

  const filteredEvents = useMemo(() => {
    const filtered = eventsWithActiveFriends.filter((event) => {
      const q = search.toLowerCase()
      return (
        event.status !== "draft" &&
        event.visibility !== "community" &&
        !hidden.includes(event.id) &&
        (category === "All" || event.tags.includes(category)) &&
        event.distance <= distance &&
        (dateFilter === "Any date" ||
          (dateFilter === "Today" ? event.id <= 2 : event.id <= 6)) &&
        `${event.title} ${event.organizer} ${event.location}`
          .toLowerCase()
          .includes(q)
      )
    })
    if (sortBy === "distance") {
      return [...filtered].sort((a, b) => a.distance - b.distance)
    }
    if (sortBy === "az") {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title))
    }
    if (sortBy === "za") {
      return [...filtered].sort((a, b) => b.title.localeCompare(a.title))
    }
    return filtered
  }, [eventsWithActiveFriends, search, category, distance, dateFilter, sortBy, hidden])

  const handleSaveEventDraft = async (event: EventItem) => {
    try {
      const data = await apiCall("/api/events/draft", {
        method: "POST",
        body: JSON.stringify(event),
      })
      setVendorDrafts((prev) => {
        const exists = prev.some((d) => d.id === data.event.id)
        return exists
          ? prev.map((d) => (d.id === data.event.id ? data.event : d))
          : [data.event, ...prev]
      })
      setEditingEvent(null)
      setSheet(null)
      setToast("Event draft saved privately")
    } catch (err: any) {
      setToast(err.message || "Could not save draft")
    }
  }

  const handlePublishPublicEvent = async (event: EventItem) => {
    try {
      const data = await apiCall("/api/events/publish", {
        method: "POST",
        body: JSON.stringify(event),
      })
      setVendorDrafts((prev) => prev.filter((d) => d.id !== data.event.id))
      setEvents((prev) => {
        const exists = prev.some((e) => e.id === data.event.id)
        return exists
          ? prev.map((e) => (e.id === data.event.id ? data.event : e))
          : [data.event, ...prev]
      })
      setEditingEvent(null)
      setSheet(null)
      setToast("Public event published")
      setScreen({ type: "event", id: data.event.id })
    } catch (err: any) {
      setToast(err.message || "Verification required to publish public events")
      if (err.status === 403) {
        setSheet("verifyOrg")
      }
    }
  }

  const handlePromoteEvent = async (id: number) => {
    try {
      const data = await apiCall(`/api/events/${id}/promote`, {
        method: "POST",
      })
      setEvents((prev) =>
        prev.map((ev) => (ev.id === id ? data.event : ev)),
      )
      setToast(
        data.event.promoted
          ? "Event promoted in feed"
          : "Event promotion paused",
      )
    } catch (err: any) {
      setToast(err.message || "Only verified organizations can promote events")
      if (err.status === 403) {
        setSheet("verifyOrg")
      }
    }
  }

  const handleDeleteVendorEvent = async (id: number) => {
    try {
      await apiCall(`/api/events/${id}`, { method: "DELETE" })
    } catch {
      // Ignore if local-only
    }
    setVendorDrafts((prev) => prev.filter((item) => item.id !== id))
    setEvents((prev) => prev.filter((item) => item.id !== id))
    setToast("Event deleted")
  }

  if (!onboarded) {
    const totalOnboardingSteps = 4
    const notifStepIndex = 3
    return (
      <div className="app-bg min-h-screen">
        <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col bg-white px-6 pb-10 pt-[max(2rem,env(safe-area-inset-top))]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {onboardingStep > 0 ? (
                <button
                  onClick={() => setOnboardingStep(onboardingStep - 1)}
                  className="icon-button bg-slate-100"
                  aria-label="Back"
                >
                  <Icon name="back" size={19} />
                </button>
              ) : (
                <div className="brand-mark">A</div>
              )}
            </div>
            <span className="text-sm font-semibold text-slate-400">
              {onboardingStep + 1} of {totalOnboardingSteps}
            </span>
          </div>
          <div className="mt-12 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{
                width: `${((onboardingStep + 1) / totalOnboardingSteps) * 100}%`,
              }}
            />
          </div>
          {onboardingStep === 0 && (
            <div className="mt-10">
              <div className="eyebrow">GETTING STARTED</div>
              <div className="mt-3 text-[34px] font-extrabold leading-[1.08] tracking-[-0.04em] text-slate-950">
                How will you use this app?
              </div>
              <p className="mt-4 text-[17px] leading-7 text-slate-500">
                Select an account type so we can personalize your navigation and
                features.
              </p>
              <div className="mt-8 space-y-4">
                {[
                  {
                    id: "regular" as AccountType,
                    title: "Community Member",
                    subtitle:
                      "Discover local events, food spots, and campus communities",
                    icon: "person",
                  },
                  {
                    id: "vendor" as AccountType,
                    title: "Vendor / Business",
                    subtitle:
                      "Create and manage events, reach locals, and run your business profile",
                    icon: "store",
                  },
                ].map((option) => {
                  const selected = accountType === option.id
                  return (
                    <button
                      key={option.id}
                      onClick={() => {
                        setAccountType(option.id)
                        setOnboardingVendorError("")
                      }}
                      className={`flex min-h-[104px] w-full items-center justify-between gap-4 rounded-[20px] border-[1.5px] p-5 text-left transition ${
                        selected
                          ? "border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8] shadow-[inset_0_0_0_1px_#2563eb]"
                          : "border-[#e2e8f0] bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <span className="flex items-start gap-4">
                        <span
                          className={`mt-0.5 grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${
                            selected
                              ? "bg-blue-600 text-white"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <Icon name={option.icon} size={22} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[17px] font-extrabold leading-snug">
                            {option.title}
                          </span>
                          <span className="mt-1.5 block text-[13px] font-medium leading-5 text-slate-500">
                            {option.subtitle}
                          </span>
                        </span>
                      </span>
                      {selected && (
                        <span className="check-dot">
                          <Icon name="check" size={14} />
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
              {accountType === "vendor" && (
                <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
                    Organization Registration
                  </div>
                  <label className="form-field">
                    <span>Organization name</span>
                    <input
                      value={vendorName}
                      onChange={(e) => {
                        setVendorName(e.target.value)
                        setOnboardingVendorError("")
                      }}
                      placeholder="e.g., Commonplace Coffee or CMU Buggy Club"
                    />
                  </label>
                  <label className="form-field">
                    <span>Organization category</span>
                    <select
                      value={vendorOrgCategory}
                      onChange={(e) =>
                        setVendorOrgCategory(e.target.value as OrgCategory)
                      }
                    >
                      <option value="Business">Business</option>
                      <option value="University Organization">
                        University Organization
                      </option>
                      <option value="Nonprofit">Nonprofit</option>
                      <option value="Independent Organizer">
                        Independent Organizer
                      </option>
                    </select>
                  </label>
                  {onboardingVendorError && (
                    <div className="rounded-xl bg-red-50 p-3 text-xs font-bold text-red-700">
                      {onboardingVendorError}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          {onboardingStep === 1 && (
            <div className="mt-10">
              <div className="eyebrow">MAKE IT YOURS</div>
              <div className="mt-3 text-[34px] font-extrabold leading-[1.08] tracking-[-0.04em] text-slate-950">
                What are you into?
              </div>
              <p className="mt-4 text-[17px] leading-7 text-slate-500">
                {accountType === "vendor"
                  ? "Pick the categories that best match your business and events."
                  : "Pick a few interests and we’ll build a local feed that feels like you."}
              </p>
              <div className="mt-8 grid grid-cols-2 gap-3">
                {interests.map((interest) => {
                  const selected = selectedInterests.includes(interest)
                  return (
                    <button
                      key={interest}
                      onClick={() =>
                        setSelectedInterests(
                          selected
                            ? selectedInterests.filter((i) => i !== interest)
                            : [...selectedInterests, interest],
                        )
                      }
                      className={`interest-tile ${selected ? "selected" : ""}`}
                    >
                      <span>{interest}</span>
                      {selected && (
                        <span className="check-dot">
                          <Icon name="check" size={14} />
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
          {onboardingStep === 2 && (
            <div className="mt-10">
              <div className="eyebrow">YOUR NEIGHBORHOOD</div>
              <div className="mt-3 text-[34px] font-extrabold leading-tight tracking-[-0.04em] text-slate-950">
                What’s happening nearby?
              </div>
              <p className="mt-4 text-[17px] leading-7 text-slate-500">
                We use your location to show walking distance and nearby events.
              </p>
              <button
                onClick={() => {
                  setLocation("Oakland")
                  setToast("Current location set to Oakland")
                }}
                className="mt-9 flex w-full items-center gap-4 rounded-2xl bg-blue-600 p-5 text-left text-white shadow-lg shadow-blue-200"
              >
                <span className="grid h-11 w-11 place-items-center rounded-full bg-white/20">
                  <Icon name="location" />
                </span>
                <span>
                  <span className="block font-bold">Use current location</span>
                  <span className="mt-1 block text-sm text-blue-100">
                    Oakland, Pittsburgh
                  </span>
                </span>
              </button>
              <div className="my-6 flex items-center gap-3 text-xs font-bold text-slate-400">
                <span className="h-px flex-1 bg-slate-200" />
                OR ENTER A NEIGHBORHOOD
                <span className="h-px flex-1 bg-slate-200" />
              </div>
              <div className="search-field">
                <Icon name="pin" size={19} />
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Neighborhood or ZIP code"
                />
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {["Oakland", "Shadyside", "Squirrel Hill", "Lawrenceville"].map(
                  (place) => (
                    <button
                      key={place}
                      onClick={() => setLocation(place)}
                      className={`chip ${location === place ? "active" : ""}`}
                    >
                      {place}
                    </button>
                  ),
                )}
              </div>
            </div>
          )}
          {onboardingStep === notifStepIndex && (
            <div className="flex flex-1 flex-col items-center pt-20 text-center">
              <div className="grid h-28 w-28 place-items-center rounded-[32px] bg-blue-50 text-blue-600">
                <Icon name="bell" size={48} />
              </div>
              <div className="mt-8 text-[34px] font-extrabold leading-tight tracking-[-0.04em] text-slate-950">
                Don’t miss the good stuff
              </div>
              <p className="mt-4 text-[17px] leading-7 text-slate-500">
                Get a heads-up when saved events are starting or something
                you’ll love pops up nearby.
              </p>
              <div className="mt-8 w-full rounded-2xl bg-slate-50 p-4 text-left">
                {[
                  "Event reminders",
                  "New picks for your interests",
                  "Community updates",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 py-2 text-sm font-semibold text-slate-700"
                  >
                    <span className="text-blue-600">
                      <Icon name="check" size={18} />
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="mt-auto pt-8">
            <button
              disabled={onboardingStep === 1 && selectedInterests.length === 0}
              onClick={async () => {
                if (onboardingStep === 0 && accountType === "vendor") {
                  if (!vendorName.trim()) {
                    setOnboardingVendorError("Please enter your organization name.")
                    return
                  }
                  await syncVendorProfileToServer()
                }
                if (onboardingStep < notifStepIndex) {
                  setOnboardingStep(onboardingStep + 1)
                } else {
                  if (accountType === "vendor") {
                    await syncVendorProfileToServer()
                  }
                  localStorage.setItem("around-onboarded", "true")
                  localStorage.setItem("around-account-type", accountType)
                  setOnboarded(true)
                  setToast(
                    accountType === "vendor"
                      ? vendorVerification.status === "verified"
                        ? "Your verified vendor workspace is ready"
                        : "Your vendor workspace is ready (draft mode until verified)"
                      : "Your local feed is ready",
                  )
                }
              }}
              className="primary-button"
            >
              {onboardingStep === notifStepIndex
                ? "Allow notifications"
                : "Continue"}
            </button>
            {onboardingStep === notifStepIndex && (
              <button
                onClick={async () => {
                  setPushEnabled(false)
                  if (accountType === "vendor") {
                    await syncVendorProfileToServer()
                  }
                  localStorage.setItem("around-onboarded", "true")
                  localStorage.setItem("around-account-type", accountType)
                  setOnboarded(true)
                }}
                className="mt-3 w-full py-3 text-sm font-bold text-slate-500"
              >
                Not now
              </button>
            )}
          </div>
          {toast && <Toast text={toast} />}
        </div>
      </div>
    )
  }

  const currentTab = screen.type === "tab" ? screen.tab : null
  return (
    <div className="app-bg min-h-screen text-slate-950">
      <main
        className={`mx-auto min-h-[100dvh] ${
          screen.type === "event"
            ? "max-w-3xl"
            : screen.type === "business" || screen.type === "organizer"
              ? "max-w-2xl"
              : "max-w-md sm:max-w-xl"
        } bg-[#f7f8fa] shadow-[0_0_40px_rgba(15,23,42,0.08)] transition-[max-width] duration-200 ${
          screen.type === "tab" &&
          screen.tab === "events" &&
          eventsView === "map"
            ? "map-main"
            : "pb-28"
        }`}
      >
        {screen.type !== "tab" && (
          <DetailHeader
            onBack={back}
            onShare={
              screen.type === "community" || screen.type === "friend"
                ? undefined
                : () =>
                    openShare(screen.type === "event" ? screen.id : undefined)
            }
          />
        )}
        {screen.type === "tab" &&
          screen.tab === "events" &&
          (eventsView === "list" ? (
            <Feed
              events={filteredEvents}
              eventsView={eventsView}
              setEventsView={setEventsView}
              mode={mode}
              setMode={setMode}
              search={search}
              setSearch={setSearch}
              category={category}
              distance={distance}
              dateFilter={dateFilter}
              sortBy={sortBy}
              onFilters={() => setSheet("filters")}
              onNotifications={() => setSheet("notifications")}
              saved={saved}
              interested={interested}
              onSave={(id: number) => toggle(id, saved, setSaved, "Saved event")}
              onInterest={(id: number) =>
                toggle(id, interested, setInterested, "Interested")
              }
              onOpen={(id: number) => go({ type: "event", id })}
              onOrganizer={(name: string) => go({ type: "organizer", name })}
              onActions={(id: number) => {
                setActiveId(id)
                setSheet("actions")
              }}
              onShare={openShare}
              onFriends={(id: number) => {
                setActiveId(id)
                setSheet("friends")
              }}
              businesses={businesses}
              businessSaved={businessSaved}
              onBusinessSave={(id: number) =>
                toggle(id, businessSaved, setBusinessSaved, "Saved business")
              }
              onBusinessOpen={(id: number) => go({ type: "business", id })}
            />
          ) : (
            <MapView
              events={filteredEvents}
              businesses={businesses}
              eventsView={eventsView}
              setEventsView={setEventsView}
              search={search}
              setSearch={setSearch}
              category={category}
              distance={distance}
              onFilters={() => setSheet("filters")}
              saved={saved}
              businessSaved={businessSaved}
              onSave={(id: number) => toggle(id, saved, setSaved, "Saved event")}
              onBusinessSave={(id: number) =>
                toggle(id, businessSaved, setBusinessSaved, "Saved business")
              }
              onOpen={(id: number) => go({ type: "event", id })}
              onBusinessOpen={(id: number) => go({ type: "business", id })}
            />
          ))}
        {screen.type === "tab" && screen.tab === "saved" && (
          <SavedView
            events={events}
            businesses={businesses}
            saved={saved}
            businessSaved={businessSaved}
            onOpenEvent={(id: number) => go({ type: "event", id })}
            onOpenBusiness={(id: number) => go({ type: "business", id })}
            onRemoveEvent={(id: number) =>
              toggle(id, saved, setSaved, "Saved event")
            }
            onRemoveBusiness={(id: number) =>
              toggle(id, businessSaved, setBusinessSaved, "Saved business")
            }
            onShareItem={(title: string, subtitle: string, text: string) =>
              openShareCustom({ title, subtitle, text })
            }
            onShareGroup={(
              groupName: string,
              items: { title: string; meta: string }[],
            ) =>
              openShareCustom({
                title: `${groupName} saved list (${items.length})`,
                subtitle: items.map((item) => item.title).join(" · "),
                text: `Check out my saved ${groupName} finds on Around Pittsburgh: ${items.map((item) => item.title).join(", ")}`,
              })
            }
            onDiscover={() => {
              setEventsView("list")
              setScreen({ type: "tab", tab: "events" })
            }}
          />
        )}
        {screen.type === "tab" && screen.tab === "communities" && (
          <CommunitiesView
            tab={communitiesTab}
            onTabChange={setCommunitiesTab}
            states={communityStates}
            friendProfiles={initialFriendProfiles}
            friendStates={friendStates}
            onOpen={(id: number) => go({ type: "community", id })}
            onJoinCommunity={(id: number) => {
              const current = communityStates[id] || "available"
              if (current === "available") {
                setCommunityStates((prev) => ({ ...prev, [id]: "pending" }))
                setToast("Join request sent")
              } else if (current === "pending") {
                setCommunityStates((prev) => ({ ...prev, [id]: "available" }))
                setToast("Join request cancelled")
              }
            }}
            onSendFriendRequest={(profile: FriendProfile) => {
              setFriendStates((prev) => ({ ...prev, [profile.id]: "pending" }))
              setToast(`Friend request sent to ${profile.name}`)
            }}
            onCancelFriendRequest={(profile: FriendProfile) => {
              setFriendStates((prev) => ({
                ...prev,
                [profile.id]: "suggested",
              }))
              setToast(`Cancelled request to ${profile.name}`)
            }}
            onAcceptFriendRequest={(profile: FriendProfile) => {
              setFriendStates((prev) => ({ ...prev, [profile.id]: "friend" }))
              setToast(`You and ${profile.name} are now friends`)
            }}
            onDeclineFriendRequest={(profile: FriendProfile) => {
              setFriendStates((prev) => ({
                ...prev,
                [profile.id]: "suggested",
              }))
              setToast("Request removed")
            }}
            onOpenFriendProfile={(profile: FriendProfile) => {
              go({ type: "friend", id: profile.id })
            }}
          />
        )}
        {screen.type === "tab" && screen.tab === "profile" && (
          <ProfileView
            accountType={accountType}
            vendorName={vendorName}
            vendorOrgCategory={vendorOrgCategory}
            vendorWebsite={vendorWebsite}
            vendorContactEmail={vendorContactEmail}
            vendorCategory={vendorCategory}
            vendorBio={vendorBio}
            vendorVerification={vendorVerification}
            vendorDrafts={vendorDrafts}
            interests={selectedInterests}
            location={location}
            savedCount={saved.length + businessSaved.length}
            joined={
              Object.values(communityStates).filter((s) => s === "joined")
                .length
            }
            posts={posts}
            profileTab={profileTab}
            setProfileTab={setProfileTab}
            events={events}
            saved={saved}
            interested={interested}
            attended={attended}
            businesses={businesses}
            businessSaved={businessSaved}
            onOpenEvent={(id: number) => go({ type: "event", id })}
            onOpenBusiness={(id: number) => go({ type: "business", id })}
            onRemoveSaved={(id: number) =>
              toggle(id, saved, setSaved, "Saved event")
            }
            onRemoveBusinessSaved={(id: number) =>
              toggle(id, businessSaved, setBusinessSaved, "Saved business")
            }
            onAttend={(id: number) =>
              toggle(id, attended, setAttended, "Attendance")
            }
            onDiscover={() => setScreen({ type: "tab", tab: "events" })}
            onOpenSaved={() => setScreen({ type: "tab", tab: "saved" })}
            onCreateEvent={() => {
              setEditingEvent(null)
              setSheet("create")
            }}
            onEditEvent={(event: EventItem) => {
              setEditingEvent(event)
              setSheet("create")
            }}
            onPublishDraft={(draft: EventItem) =>
              handlePublishPublicEvent(draft)
            }
            onPromoteEvent={(id: number) => handlePromoteEvent(id)}
            onDeleteEvent={(id: number) => handleDeleteVendorEvent(id)}
            onShareEvent={(id: number) => openShare(id)}
            onEdit={() => setSheet("editProfile")}
            onVerifyOrg={() => setSheet("verifyOrg")}
            onDemoReview={async (decision: "approve" | "reject" | "reset", reason?: string) => {
              try {
                const data = await apiCall("/api/vendor/demo-review", {
                  method: "POST",
                  body: JSON.stringify({ decision, reason }),
                })
                setVendorVerification(data.verification)
                await refreshVendorState()
                setToast(
                  decision === "approve"
                    ? "Demo review: Organization verified"
                    : decision === "reject"
                      ? "Demo review: Verification rejected"
                      : "Demo: Verification status reset to Unverified",
                )
              } catch (err: any) {
                setToast(err.message || "Demo review failed")
              }
            }}
            onNotifications={() => setSheet("notifications")}
            onCommunity={() => go({ type: "community", id: 1 })}
            onRestartOnboarding={() => {
              localStorage.setItem("around-onboarded", "false")
              setOnboardingStep(0)
              setOnboarded(false)
            }}
          />
        )}
        {screen.type === "event" && (
          <EventDetails
            event={
              eventsWithActiveFriends.find((event) => event.id === screen.id)!
            }
            saved={saved.includes(screen.id)}
            interested={interested.includes(screen.id)}
            reminder={reminders.includes(screen.id)}
            onSave={() => toggle(screen.id, saved, setSaved, "Saved event")}
            onInterest={() =>
              toggle(screen.id, interested, setInterested, "Interested")
            }
            onShare={() => openShare(screen.id)}
            onReminder={() => {
              setActiveId(screen.id)
              setSheet("reminder")
            }}
            onOrganizer={(name: string) => go({ type: "organizer", name })}
            onMap={() => {
              setEventsView("map")
              setScreen({ type: "tab", tab: "events" })
            }}
            onFriends={() => {
              setActiveId(screen.id)
              setSheet("friends")
            }}
          />
        )}
        {screen.type === "business" && (
          <BusinessDetails
            business={businesses.find((business) => business.id === screen.id)!}
            saved={businessSaved.includes(screen.id)}
            registered={registeredLocalIds.includes(screen.id)}
            onSave={() =>
              toggle(
                screen.id,
                businessSaved,
                setBusinessSaved,
                "Saved post",
              )
            }
            onRegister={() => {
              const already = registeredLocalIds.includes(screen.id)
              setRegisteredLocalIds((prev) =>
                already
                  ? prev.filter((id) => id !== screen.id)
                  : [...prev, screen.id],
              )
              setToast(
                already ? "Registration cancelled" : "Spot reserved!",
              )
            }}
            onShare={() => {
              const biz = businesses.find((b) => b.id === screen.id)
              if (biz) {
                openShareCustom({
                  title: biz.postTitle || biz.name,
                  subtitle: `${biz.name} · ${biz.postDate}`,
                  text: `Check out ${biz.postTitle} at ${biz.name} on Around Pittsburgh.`,
                })
              } else {
                openShare()
              }
            }}
          />
        )}
        {screen.type === "organizer" && (
          <OrganizerView
            name={screen.name}
            isVerified={
              screen.name === vendorName
                ? vendorVerification.status === "verified"
                : undefined
            }
            events={events
              .filter(
                (event) =>
                  event.organizer === screen.name ||
                  screen.name === "CMU Wellness",
              )
              .slice(0, 3)}
            onOpen={(id: number) => go({ type: "event", id })}
            onCreate={() => setSheet("create")}
          />
        )}
        {screen.type === "community" && (
          <CommunityView
            community={
              communities.find((community) => community.id === screen.id)!
            }
            status={communityStates[screen.id]}
            isManager={screen.id === 1}
            friendProfiles={initialFriendProfiles}
            friendStates={friendStates}
            onOpenFriend={(id: string) => go({ type: "friend", id })}
            communityPosts={communityPosts.filter(
              (post) => post.communityId === screen.id,
            )}
            draftEvent={communityDraftEvent}
            onClearDraftEvent={() => setCommunityDraftEvent(null)}
            onChangeDraftEventVisibility={(
              visibility: "public" | "community",
            ) => {
              setCommunityDraftEvent((prev) =>
                prev ? { ...prev, visibility } : prev,
              )
              if (communityDraftEvent?.isNew && communityDraftEvent.id) {
                setEvents((prev) =>
                  prev.map((ev) =>
                    ev.id === communityDraftEvent.id
                      ? { ...ev, visibility }
                      : ev,
                  ),
                )
              }
            }}
            onOpenCreateCommunityEvent={() => setSheet("communityCreateEvent")}
            onOpenLinkCommunityEvent={() => setSheet("communityLinkEvent")}
            onOpenEvent={(eventRef: { id?: number; title: string }) => {
              const matched =
                (eventRef.id
                  ? events.find((ev) => ev.id === eventRef.id)
                  : undefined) ||
                events.find((ev) => ev.title === eventRef.title)
              if (matched) {
                go({ type: "event", id: matched.id })
              } else {
                setToast(`Opened ${eventRef.title}`)
              }
            }}
            onJoin={() => {
              setCommunityStates({ ...communityStates, [screen.id]: "pending" })
              setToast("Join request sent")
            }}
            onPublishCommunityPost={(newPost: {
              title: string
              categoryTag: string
              content: string
              pinned?: boolean
              eventRef?: CommunityPost["eventRef"]
              asMember?: boolean
            }) => {
              const target = communities.find((c) => c.id === screen.id)!
              const isMemberPost = Boolean(newPost.asMember)
              const created: CommunityPost = {
                id: `cp-${Date.now()}`,
                communityId: screen.id,
                title: newPost.title.trim(),
                categoryTag: newPost.categoryTag,
                content: newPost.content.trim(),
                publisherName: isMemberPost ? "You" : target.name,
                authorRole: isMemberPost ? "Member" : "Official",
                isMine: isMemberPost,
                createdAt: "Just now",
                pinned: isMemberPost ? false : newPost.pinned,
                eventRef: isMemberPost ? undefined : newPost.eventRef,
                reactions: 0,
                contributions: [],
              }
              setCommunityPosts((prev) => [created, ...prev])
              if (!isMemberPost) {
                setCommunityDraftEvent(null)
              }
              setToast(
                isMemberPost
                  ? `Posted to ${target.name}`
                  : `Published as ${target.name}`,
              )
            }}
            onEditCommunityPost={(
              postId: string,
              updates: {
                title: string
                categoryTag: string
                content: string
                pinned?: boolean
              },
            ) => {
              setCommunityPosts((prev) =>
                prev.map((post) =>
                  post.id === postId
                    ? {
                        ...post,
                        title: updates.title.trim(),
                        categoryTag: updates.categoryTag,
                        content: updates.content.trim(),
                        pinned: updates.pinned,
                        edited: true,
                      }
                    : post,
                ),
              )
              setToast("Community post updated")
            }}
            onTogglePinCommunityPost={(postId: string) => {
              setCommunityPosts((prev) =>
                prev.map((post) =>
                  post.id === postId ? { ...post, pinned: !post.pinned } : post,
                ),
              )
              setToast("Updated pinned post")
            }}
            onDeleteCommunityPost={(postId: string) => {
              setCommunityPosts((prev) =>
                prev.filter((post) => post.id !== postId),
              )
              setToast("Community post removed")
            }}
            onAddContribution={(
              postId: string,
              text: string,
              tag?: ContributionTag,
              asMember?: boolean,
            ) => {
              const trimmed = text.trim()
              if (!trimmed) return
              const isMgr = screen.id === 1 && !asMember
              const contribution: UserContribution = {
                id: `uc-${Date.now()}`,
                author: "You",
                authorRole: isMgr ? "Manager" : "Member",
                isMine: true,
                text: trimmed,
                tag,
                createdAt: "Just now",
              }
              setCommunityPosts((prev) =>
                prev.map((post) =>
                  post.id === postId
                    ? {
                        ...post,
                        contributions: [...post.contributions, contribution],
                      }
                    : post,
                ),
              )
              setPosts((prev) => [trimmed, ...prev])
              setToast("Contribution added")
            }}
            onEditContribution={(
              postId: string,
              contributionId: string,
              text: string,
              tag?: ContributionTag,
            ) => {
              const trimmed = text.trim()
              if (!trimmed) return
              setCommunityPosts((prev) =>
                prev.map((post) =>
                  post.id === postId
                    ? {
                        ...post,
                        contributions: post.contributions.map((item) =>
                          item.id === contributionId
                            ? { ...item, text: trimmed, tag, edited: true }
                            : item,
                        ),
                      }
                    : post,
                ),
              )
              setToast("Contribution updated")
            }}
            onDeleteContribution={(
              postId: string,
              contributionId: string,
              moderated?: boolean,
            ) => {
              setCommunityPosts((prev) =>
                prev.map((post) =>
                  post.id === postId
                    ? {
                        ...post,
                        contributions: post.contributions.filter(
                          (item) => item.id !== contributionId,
                        ),
                      }
                    : post,
                ),
              )
              setToast(
                moderated ? "Contribution moderated" : "Contribution removed",
              )
            }}
            onToggleFeatureContribution={(
              postId: string,
              contributionId: string,
            ) => {
              setCommunityPosts((prev) =>
                prev.map((post) =>
                  post.id === postId
                    ? {
                        ...post,
                        contributions: post.contributions.map((item) =>
                          item.id === contributionId
                            ? { ...item, featured: !item.featured }
                            : item,
                        ),
                      }
                    : post,
                ),
              )
              setToast("Contribution highlight updated")
            }}
            onReact={() => setToast("Reaction added")}
            onShare={() => openShare()}
            onAction={(message: string) => setToast(message)}
          />
        )}
        {screen.type === "friend" && (
          <FriendProfileView
            profile={
              initialFriendProfiles.find((p) => p.id === screen.id) ||
              initialFriendProfiles[0]
            }
            status={
              friendStates[screen.id] ||
              initialFriendProfiles.find((p) => p.id === screen.id)
                ?.defaultStatus ||
              "suggested"
            }
            communities={communities}
            communityStates={communityStates}
            events={events}
            userSavedEventIds={saved}
            onOpenCommunity={(id: number) => go({ type: "community", id })}
            onOpenEvent={(id: number) => go({ type: "event", id })}
            onSendRequest={(profile: FriendProfile) => {
              setFriendStates((prev) => ({ ...prev, [profile.id]: "pending" }))
              setToast(`Friend request sent to ${profile.name}`)
            }}
            onCancelRequest={(profile: FriendProfile) => {
              setFriendStates((prev) => ({
                ...prev,
                [profile.id]: "suggested",
              }))
              setToast(`Cancelled request to ${profile.name}`)
            }}
            onAcceptRequest={(profile: FriendProfile) => {
              setFriendStates((prev) => ({ ...prev, [profile.id]: "friend" }))
              setToast(`You and ${profile.name} are now friends`)
            }}
            onDeclineRequest={(profile: FriendProfile) => {
              setFriendStates((prev) => ({
                ...prev,
                [profile.id]: "suggested",
              }))
              setToast("Request removed")
            }}
            onRemoveFriend={(profile: FriendProfile) => {
              setFriendStates((prev) => ({
                ...prev,
                [profile.id]: "suggested",
              }))
              setToast(`Removed ${profile.name} from friends`)
            }}
          />
        )}
      </main>
      {screen.type === "tab" && (
        <TabBar
          active={currentTab!}
          accountType={accountType}
          onCreateEvent={() => {
            setEditingEvent(null)
            setSheet("create")
          }}
          onSelect={(tab) => {
            setScreen({ type: "tab", tab })
            setHistory([])
            window.scrollTo(0, 0)
          }}
        />
      )}

      {sheet === "filters" && (
        <Sheet title="Filters & Sort" onClose={() => setSheet(null)}>
          <FilterSheet
            category={category}
            setCategory={setCategory}
            distance={distance}
            setDistance={setDistance}
            date={dateFilter}
            setDate={setDateFilter}
            sortBy={sortBy}
            setSortBy={setSortBy}
            onReset={() => {
              setCategory("All")
              setDistance(3)
              setDateFilter("Any date")
              setSortBy("default")
            }}
            onApply={() => {
              setSheet(null)
              setToast("Filters applied")
            }}
          />
        </Sheet>
      )}
      {sheet === "actions" && (
        <Sheet title="More options" onClose={() => setSheet(null)}>
          <button
            className="sheet-row"
            onClick={() => {
              setHidden([...hidden, activeId!])
              setSheet(null)
              setToast("We’ll show fewer posts like this")
            }}
          >
            <Icon name="x" />
            Not interested
          </button>
          <button
            className="sheet-row text-red-600"
            onClick={() => setSheet("report")}
          >
            <Icon name="bell" />
            Report this post
          </button>
        </Sheet>
      )}
      {sheet === "report" && (
        <Sheet
          title="Why are you reporting this?"
          onClose={() => setSheet(null)}
        >
          {[
            "Spam or misleading",
            "Inappropriate content",
            "Safety concern",
            "Duplicate event",
          ].map((reason) => (
            <button
              className="sheet-row"
              key={reason}
              onClick={() => {
                setSheet(null)
                setToast("Report received. Thank you.")
              }}
            >
              {reason}
              <Icon name="chevron" size={18} />
            </button>
          ))}
        </Sheet>
      )}
      {sheet === "share" && (
        <Sheet title="Send to friends" onClose={() => setSheet(null)}>
          {shareTarget && (
            <div className="mb-4 rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3">
              <div className="text-sm font-extrabold text-slate-950">
                {shareTarget.title}
              </div>
              {shareTarget.subtitle && (
                <div className="mt-0.5 truncate text-xs text-slate-500">
                  {shareTarget.subtitle}
                </div>
              )}
            </div>
          )}
          <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Friends on Around
          </div>
          <div className="mb-5 space-y-2">
            {(initialFriendProfiles.filter(
              (profile) => friendStates[profile.id] === "friend",
            ).length
              ? initialFriendProfiles.filter(
                  (profile) => friendStates[profile.id] === "friend",
                )
              : initialFriendProfiles.slice(0, 4)
            ).map((profile) => {
              const alreadySent = sentFriends.includes(profile.name)
              return (
                <div
                  key={profile.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white px-3 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={profile.avatar}
                      alt={profile.name}
                      className="h-10 w-10 shrink-0 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-slate-900">
                        {profile.name}
                      </div>
                      <div className="truncate text-xs text-slate-400">
                        {profile.neighborhood}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!alreadySent) {
                        setSentFriends((prev) => [...prev, profile.name])
                      }
                      setToast(
                        `Sent ${shareTarget?.title || "this"} to ${profile.name}`,
                      )
                    }}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      alreadySent
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    {alreadySent ? "Sent" : "Send"}
                  </button>
                </div>
              )
            })}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {["Messages", "Copy link", "More"].map((item) => (
              <button
                key={item}
                onClick={() => {
                  if (item === "Copy link" && navigator.clipboard && shareTarget) {
                    navigator.clipboard.writeText(shareTarget.text).catch(() => {})
                  }
                  setSheet(null)
                  setToast(
                    item === "Copy link" ? "Link copied" : `Opened ${item}`,
                  )
                }}
                className="rounded-2xl bg-slate-50 p-4 text-sm font-bold"
              >
                <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-blue-100 text-blue-600">
                  <Icon name="share" />
                </span>
                {item}
              </button>
            ))}
          </div>
        </Sheet>
      )}
      {sheet === "friends" && (
        <Sheet title="Friends interested" onClose={() => setSheet(null)}>
          {(() => {
            const targetEvent = eventsWithActiveFriends.find(
              (ev) => ev.id === activeId,
            )
            const interestedFriends = targetEvent
              ? activeFriends.filter((profile) =>
                  targetEvent.friends.includes(profile.name.split(" ")[0]),
                )
              : activeFriends
            return interestedFriends.length > 0 ? (
              interestedFriends.map((profile, i) => (
                <button
                  key={profile.id}
                  className="sheet-row"
                  onClick={() => {
                    setSheet(null)
                    go({ type: "friend", id: profile.id })
                  }}
                >
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    className="h-11 w-11 shrink-0 rounded-full object-cover"
                  />
                  <span className="flex-1">
                    {profile.name}
                    <span className="block text-xs font-normal text-slate-500">
                      {profile.handle} · {profile.neighborhood} ·{" "}
                      {i === 0 ? "Going" : "Interested"}
                    </span>
                  </span>
                  <Icon name="chevron" size={18} />
                </button>
              ))
            ) : (
              <p className="py-4 text-center text-sm text-slate-500">
                None of your friends are interested in this activity yet.
              </p>
            )
          })()}
        </Sheet>
      )}
      {sheet === "reminder" && (
        <Sheet title="Event reminder" onClose={() => setSheet(null)}>
          <div className="space-y-3">
            {["1 hour before", "1 day before", "Every update"].map(
              (item, i) => (
                <button
                  key={item}
                  className={`selection-row ${i === 1 ? "selected" : ""}`}
                  onClick={() => setToast(`Reminder set: ${item}`)}
                >
                  {item}
                  {i === 1 && <Icon name="check" size={18} />}
                </button>
              ),
            )}
          </div>
          <label className="toggle-row mt-6">
            <span>In-app notification</span>
            <input
              type="checkbox"
              checked={inAppEnabled}
              onChange={() => setInAppEnabled(!inAppEnabled)}
            />
          </label>
          <label className="toggle-row">
            <span>Push notification</span>
            <input
              type="checkbox"
              checked={pushEnabled}
              onChange={() => setPushEnabled(!pushEnabled)}
            />
          </label>
          <button
            className="primary-button mt-6"
            onClick={() => {
              if (activeId)
                toggle(activeId, reminders, setReminders, "Reminder")
              setSheet(null)
            }}
          >
            Save reminder
          </button>
        </Sheet>
      )}
      {sheet === "notifications" && (
        <Sheet title="Notifications" onClose={() => setSheet(null)}>
          <div className="rounded-2xl bg-blue-50 p-4">
            <div className="flex gap-3">
              <span className="mt-1 text-blue-600">
                <Icon name="bell" />
              </span>
              <div>
                <div className="font-bold">
                  Robotics Open Lab starts tomorrow
                </div>
                <button
                  onClick={() => {
                    setSheet(null)
                    go({ type: "event", id: 4 })
                  }}
                  className="mt-2 text-sm font-bold text-blue-600"
                >
                  View event
                </button>
              </div>
            </div>
          </div>
          <label className="toggle-row mt-5">
            <span>In-app notifications</span>
            <input
              type="checkbox"
              checked={inAppEnabled}
              onChange={() => setInAppEnabled(!inAppEnabled)}
            />
          </label>
          <label className="toggle-row">
            <span>Push notifications</span>
            <input
              type="checkbox"
              checked={pushEnabled}
              onChange={() => setPushEnabled(!pushEnabled)}
            />
          </label>
        </Sheet>
      )}
      {sheet === "editProfile" && (
        <Sheet
          title={
            accountType === "vendor"
              ? "Edit business profile"
              : "Edit your preferences"
          }
          onClose={() => setSheet(null)}
        >
          <div className="field-label">Account type</div>
          <div className="segmented mb-6">
            <button
              type="button"
              className={accountType === "regular" ? "active" : ""}
              onClick={() => {
                setAccountType("regular")
                setProfileTab("overview")
                setToast("Switched to Community Member")
              }}
            >
              Community Member
            </button>
            <button
              type="button"
              className={accountType === "vendor" ? "active" : ""}
              onClick={() => {
                setAccountType("vendor")
                setToast("Switched to Vendor / Business")
              }}
            >
              Vendor / Business
            </button>
          </div>

          {accountType === "vendor" && (
            <div className="mb-6 space-y-4">
              <FormInput
                label="Organization name"
                value={vendorName}
                onChange={setVendorName}
              />
              <label className="form-field">
                <span>Organization category</span>
                <select
                  value={vendorOrgCategory}
                  onChange={(e) =>
                    setVendorOrgCategory(e.target.value as OrgCategory)
                  }
                >
                  <option value="Business">Business</option>
                  <option value="University Organization">
                    University Organization
                  </option>
                  <option value="Nonprofit">Nonprofit</option>
                  <option value="Independent Organizer">
                    Independent Organizer
                  </option>
                </select>
              </label>
              <FormInput
                label="Official website or social profile"
                value={vendorWebsite}
                onChange={setVendorWebsite}
              />
              <FormInput
                label="Organization contact email"
                type="email"
                value={vendorContactEmail}
                onChange={setVendorContactEmail}
              />
              <FormInput
                label="Business category"
                value={vendorCategory}
                onChange={setVendorCategory}
              />
              <label className="form-field">
                <span>Business bio</span>
                <textarea
                  value={vendorBio}
                  onChange={(e) => setVendorBio(e.target.value)}
                  placeholder="Describe your business or events"
                />
              </label>
            </div>
          )}

          <label className="field-label">Location</label>
          <div className="search-field">
            <Icon name="pin" size={19} />
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <div className="field-label mt-6">
            {accountType === "vendor" ? "Event categories" : "Interests"}
          </div>
          <div className="flex flex-wrap gap-2">
            {interests.map((item) => (
              <button
                key={item}
                className={`chip ${
                  selectedInterests.includes(item) ? "active" : ""
                }`}
                onClick={() =>
                  setSelectedInterests(
                    selectedInterests.includes(item)
                      ? selectedInterests.filter((i) => i !== item)
                      : [...selectedInterests, item],
                  )
                }
              >
                {item}
              </button>
            ))}
          </div>
          <button
            className="primary-button mt-8"
            onClick={async () => {
              if (accountType === "vendor") {
                await syncVendorProfileToServer()
              }
              setSheet(null)
              setToast("Profile updated privately")
            }}
          >
            Save changes
          </button>
        </Sheet>
      )}
      {sheet === "verifyOrg" && (
        <VerifyOrganizationSheet
          vendorName={vendorName}
          orgCategory={vendorOrgCategory}
          contactEmail={vendorContactEmail}
          website={vendorWebsite}
          verification={vendorVerification}
          apiCall={apiCall}
          onVerificationChange={async (next: VendorVerification) => {
            setVendorVerification(next)
            await refreshVendorState()
          }}
          onToast={(msg: string) => setToast(msg)}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "create" && (
        <CreateEventSheet
          initialEvent={editingEvent}
          vendorMode={accountType === "vendor"}
          verificationStatus={vendorVerification.status}
          onOpenVerify={() => setSheet("verifyOrg")}
          onClose={() => {
            setEditingEvent(null)
            setSheet(null)
          }}
          onSaveDraft={handleSaveEventDraft}
          onPublish={(event: EventItem) => {
            if (accountType === "vendor") {
              handlePublishPublicEvent(event)
            } else if (editingEvent) {
              setEvents((prev) =>
                prev.map((item) => (item.id === event.id ? event : item)),
              )
              setEditingEvent(null)
              setSheet(null)
              setToast("Event updated")
            } else {
              setEvents([event, ...events])
              setSheet(null)
              setToast("Event published successfully")
              setScreen({ type: "event", id: event.id })
            }
          }}
          organizer={
            screen.type === "organizer"
              ? screen.name
              : accountType === "vendor"
                ? vendorName
                : "CMU Wellness"
          }
          defaultAffiliation={
            accountType === "vendor"
              ? `${location} · ${vendorOrgCategory}`
              : "Carnegie Mellon University"
          }
        />
      )}
      {sheet === "communityCreateEvent" && screen.type === "community" && (
        <CreateEventSheet
          communityMode
          communityName={
            communities.find((c) => c.id === screen.id)?.name || "Community"
          }
          onClose={() => setSheet(null)}
          onPublish={(event: EventItem) => {
            const communityEvent: EventItem = {
              ...event,
              communityId: screen.id,
              visibility: event.visibility || "public",
            }
            setEvents((prev) => [communityEvent, ...prev])
            setCommunityDraftEvent({
              id: communityEvent.id,
              date: `${communityEvent.date} · ${communityEvent.time}`,
              title: communityEvent.title,
              location: communityEvent.location,
              image: communityEvent.image,
              visibility: communityEvent.visibility || "public",
              isNew: true,
            })
            setSheet(null)
            setToast("Event created and added to post")
          }}
          organizer={
            communities.find((c) => c.id === screen.id)?.name ||
            "CMU Outdoor Club"
          }
          defaultAffiliation={
            communities.find((c) => c.id === screen.id)?.affiliation ||
            "Carnegie Mellon University"
          }
        />
      )}
      {sheet === "communityLinkEvent" && screen.type === "community" && (
        <LinkEventSheet
          events={events.filter(
            (ev) =>
              ev.visibility !== "community" || ev.communityId === screen.id,
          )}
          savedIds={saved}
          selectedInterests={selectedInterests}
          communityName={
            communities.find((c) => c.id === screen.id)?.name || "Community"
          }
          initialSelectedId={communityDraftEvent?.id ?? null}
          onClose={() => setSheet(null)}
          onConfirm={(chosen: EventItem) => {
            setCommunityDraftEvent({
              id: chosen.id,
              date: `${chosen.date} · ${chosen.time}`,
              title: chosen.title,
              location: chosen.location,
              image: chosen.image,
              visibility: chosen.visibility || "public",
              isNew: false,
            })
            setSheet(null)
            setToast(`Linked "${chosen.title}" to post`)
          }}
        />
      )}
      {toast && <Toast text={toast} />}
    </div>
  )
}

function Toast({ text }: { text: string }) {
  return (
    <div className="fixed bottom-24 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-slate-950 px-4 py-3 text-sm font-semibold text-white shadow-xl">
      <Icon name="check" size={17} />
      {text}
    </div>
  )
}

function DetailHeader({
  onBack,
  onShare,
}: {
  onBack: () => void
  onShare?: () => void
}) {
  return (
    <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-6 sm:px-8 pb-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl">
      <button
        className="flex items-center gap-2 rounded-full bg-slate-100 hover:bg-slate-200/90 px-3.5 py-2 text-xs font-bold text-slate-700 transition"
        onClick={onBack}
        aria-label="Back"
      >
        <Icon name="back" size={17} />
        <span>Back</span>
      </button>
      <div className="text-sm font-extrabold tracking-tight text-slate-900">
        Around Pittsburgh
      </div>
      {onShare ? (
        <button
          className="icon-button bg-slate-100 hover:bg-slate-200/90 transition"
          onClick={onShare}
          aria-label="Share"
        >
          <Icon name="share" size={20} />
        </button>
      ) : (
        <div className="w-10" aria-hidden="true" />
      )}
    </div>
  )
}

function TabBar({
  active,
  accountType,
  onSelect,
  onCreateEvent,
}: {
  active: Tab
  accountType: AccountType
  onSelect: (tab: Tab) => void
  onCreateEvent: () => void
}) {
  const tabs: {
    id: Tab
    label: string
    icon: string
  }[] = [
    { id: "events", label: "Events", icon: "calendar" },
    { id: "saved", label: "Saved", icon: "bookmark" },
    { id: "communities", label: "Communities", icon: "people" },
    { id: "profile", label: "Profile", icon: "person" },
  ]

  const renderTab = (tab: { id: Tab; label: string; icon: string }) => (
    <button
      key={tab.id}
      onClick={() => onSelect(tab.id)}
      className={`nav-item ${active === tab.id ? "active" : ""}`}
    >
      <Icon
        name={tab.icon}
        size={22}
        filled={
          active === tab.id &&
          (tab.icon === "person" || tab.icon === "bookmark")
        }
      />
      <span>{tab.label}</span>
    </button>
  )

  return (
    <nav className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-md sm:max-w-xl -translate-x-1/2 items-center justify-around border-t border-slate-200 bg-white px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
      {accountType === "vendor" ? (
        <>
          {renderTab(tabs[0])}
          {renderTab(tabs[1])}
          <button
            onClick={onCreateEvent}
            aria-label="Create Event"
            className="nav-item"
          >
            <span className="grid h-8 w-11 place-items-center rounded-[12px] bg-blue-600 text-white shadow-[0_4px_12px_rgba(37,99,235,0.32)] transition active:scale-95">
              <Icon name="plus" size={20} />
            </span>
            <span className="text-blue-600">Create</span>
          </button>
          {renderTab(tabs[2])}
          {renderTab(tabs[3])}
        </>
      ) : (
        tabs.map(renderTab)
      )}
    </nav>
  )
}

function PageHeader({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string
  title: string
  action?: ReactNode
}) {
  return (
    <header className="bg-white px-5 pb-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <div className="flex items-end justify-between">
        <div>
          {eyebrow && (
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-blue-600">
              {eyebrow}
            </div>
          )}
          <div className="mt-1 text-[30px] font-extrabold leading-tight tracking-[-0.035em]">
            {title}
          </div>
        </div>
        {action}
      </div>
    </header>
  )
}

function Feed(props: any) {
  const activeFilters = [
    props.category !== "All",
    props.distance !== 3,
    props.dateFilter !== "Any date",
    props.sortBy && props.sortBy !== "default",
  ].filter(Boolean).length
  const sortLabel =
    props.sortBy === "distance"
      ? "Closest first"
      : props.sortBy === "az"
        ? "A to Z"
        : props.sortBy === "za"
          ? "Z to A"
          : ""
  const filteredBusinesses = [...props.businesses]
    .filter(
      (business: any) =>
        business.distance <= props.distance &&
        `${business.name} ${business.postTitle || ""} ${business.category} ${business.description || ""}`
          .toLowerCase()
          .includes(props.search.toLowerCase()),
    )
    .sort((a: any, b: any) => {
      const aLabel = a.postTitle || a.name
      const bLabel = b.postTitle || b.name
      if (props.sortBy === "distance") return a.distance - b.distance
      if (props.sortBy === "az") return aLabel.localeCompare(bLabel)
      if (props.sortBy === "za") return bLabel.localeCompare(aLabel)
      return 0
    })

  return (
    <>
      <div className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/95 backdrop-blur-xl">
        <PageHeader
          eyebrow="NEAR OAKLAND"
          title="Discover"
          action={
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-full bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => props.setEventsView("list")}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold transition ${
                    props.eventsView === "list"
                      ? "bg-white text-slate-950 shadow-xs"
                      : "text-slate-500"
                  }`}
                  aria-label="List view"
                >
                  <Icon name="list" size={15} />
                  <span>List</span>
                </button>
                <button
                  type="button"
                  onClick={() => props.setEventsView("map")}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold transition ${
                    props.eventsView === "map"
                      ? "bg-white text-blue-600 shadow-xs"
                      : "text-slate-500"
                  }`}
                  aria-label="Map view"
                >
                  <Icon name="map" size={15} />
                  <span>Map</span>
                </button>
              </div>
              <button
                className="relative icon-button bg-slate-100"
                onClick={props.onNotifications}
                aria-label="Notifications"
              >
                <Icon name="bell" size={20} />
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full border border-white bg-red-500" />
              </button>
            </div>
          }
        />

        <div className="px-5 pb-4">
          <div className="segmented">
            <button
              className={props.mode === "events" ? "active" : ""}
              onClick={() => props.setMode("events")}
            >
              Events & Activities
            </button>

            <button
              className={props.mode === "businesses" ? "active" : ""}
              onClick={() => props.setMode("businesses")}
            >
              Food & Local
            </button>
          </div>

          <div className="mt-3 flex gap-2">
            <div className="search-field flex-1">
              <Icon name="search" size={19} />

              <input
                value={props.search}
                onChange={(e) => props.setSearch(e.target.value)}
                placeholder={
                  props.mode === "events"
                    ? "Search events, places, organizers"
                    : "Search hosted nights, jazz, open mics"
                }
              />
            </div>

            <button
              className={`relative icon-button h-12 w-12 shrink-0 ${
                activeFilters ? "bg-blue-600 text-white" : "bg-slate-100"
              }`}
              onClick={props.onFilters}
              aria-label="Filters"
            >
              <Icon name="sliders" size={20} />

              {activeFilters > 0 && (
                <span className="filter-count">{activeFilters}</span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-4">
        {props.mode === "events" ? (
          <>
            <div className="flex items-center justify-between px-1">
              <div className="font-bold">Picked for you</div>

              <div className="text-xs font-semibold text-slate-400">
                {sortLabel ? `${sortLabel} · ` : ""}
                {props.events.length} nearby
              </div>
            </div>

            {props.events.length ? (
              props.events.map((event: EventItem) => (
                <EventCard key={event.id} event={event} {...props} />
              ))
            ) : (
              <EmptyState
                title="No events match"
                text="Try widening your distance or resetting filters."
                action="Reset filters"
                onAction={props.onFilters}
              />
            )}
          </>
        ) : (
          <>
            <div className="flex items-center justify-between px-1">
              <div className="font-bold">Special nights & happenings</div>

              <div className="text-xs font-semibold text-slate-400">
                {sortLabel ? `${sortLabel} · ` : ""}
                {filteredBusinesses.length} nearby
              </div>
            </div>

            {filteredBusinesses.length ? (
              filteredBusinesses.map((business: any) => (
                <BusinessCard
                  key={business.id}
                  business={business}
                  saved={props.businessSaved.includes(business.id)}
                  onSave={() => props.onBusinessSave(business.id)}
                  onOpen={() => props.onBusinessOpen(business.id)}
                />
              ))
            ) : (
              <EmptyState
                title="No local happenings match"
                text="Try widening your distance or resetting filters."
                action="Reset filters"
                onAction={props.onFilters}
              />
            )}
          </>
        )}
      </div>
    </>
  )
}

function EventCard({
  event,
  saved,
  interested,
  onSave,
  onInterest,
  onOpen,
  onOrganizer,
  onActions,
  onShare,
  onFriends,
}: any) {
  return (
    <article className="overflow-hidden rounded-[22px] bg-white shadow-[0_3px_16px_rgba(15,23,42,0.07)]">
      <div className="relative h-48 w-full overflow-hidden">
        <button
          className="block h-full w-full text-left"
          onClick={() => onOpen(event.id)}
        >
          <img
            className="h-full w-full object-cover transition duration-500 hover:scale-105"
            src={event.image}
            alt=""
          />
        </button>
        <span className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-full bg-white/92 px-3 py-1.5 text-xs font-extrabold text-blue-700 shadow-sm">
            {event.date} · {event.time}
          </span>
          {event.promoted && (
            <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-950 shadow-sm">
              Promoted
            </span>
          )}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onShare(event.id)
          }}
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-slate-900 shadow-md ring-1 ring-black/10 backdrop-blur transition hover:bg-white"
          aria-label="Share"
        >
          <Icon name="share" size={18} />
        </button>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <button
            className="min-w-0 flex-1 text-left"
            onClick={() => onOpen(event.id)}
          >
            <div className="text-[19px] font-extrabold leading-6 tracking-[-0.02em]">
              {event.title}
            </div>
          </button>
          <button
            className="icon-button -mr-2 -mt-1 shrink-0 text-slate-500 hover:bg-slate-100"
            onClick={() => onActions(event.id)}
            aria-label="More options"
          >
            <Icon name="more" size={21} />
          </button>
        </div>
        <div className="mt-2 flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <button
              className="w-full text-left"
              onClick={() => onOpen(event.id)}
            >
              <div className="flex items-center gap-1.5 text-sm text-slate-500">
                <Icon name="pin" size={15} />
                <span className="truncate">{event.location}</span>
                <span className="shrink-0">· {event.distance} mi</span>
              </div>
            </button>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {event.tags.map((tag: string) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <button
              className="mt-3 flex items-center gap-1.5 text-xs font-bold text-slate-600"
              onClick={() => onOrganizer(event.organizer)}
            >
              {event.organizer}
              {event.verified && (
                <span className="verified">
                  <Icon name="check" size={9} />
                </span>
              )}
            </button>
          </div>
          {event.friends.length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onFriends(event.id)
              }}
              className="flex shrink-0 flex-col items-end gap-1.5 rounded-2xl bg-slate-50 px-2.5 py-2 text-right transition hover:bg-slate-100"
            >
              <span className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">
                {event.friends.length} interested
              </span>
              <div className="flex flex-col items-end gap-1.5">
                {event.friends.slice(0, 3).map((name: string, i: number) => (
                  <div key={name} className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-700">
                      {name}
                    </span>
                    <span
                      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white ${["bg-violet-500", "bg-amber-500", "bg-sky-500"][i % 3]}`}
                    >
                      {name[0]}
                    </span>
                  </div>
                ))}
              </div>
            </button>
          )}
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <button
            className={`action-button ${
              interested.includes(event.id) ? "active" : ""
            }`}
            onClick={() => onInterest(event.id)}
          >
            <Icon
              name="heart"
              size={18}
              filled={interested.includes(event.id)}
            />
            Interested
          </button>
          <button
            className={`icon-button transition ${
              saved.includes(event.id)
                ? "bg-blue-50 text-blue-600 hover:bg-blue-100"
                : "bg-slate-50 text-slate-500 hover:bg-slate-100"
            }`}
            onClick={() => onSave(event.id)}
            aria-label="Save"
          >
            <Icon name="bookmark" size={19} filled={saved.includes(event.id)} />
          </button>
        </div>
      </div>
    </article>
  )
}

function BusinessCard({ business, saved, onSave, onOpen }: any) {
  return (
    <article className="flex gap-3.5 rounded-[22px] bg-white p-3.5 shadow-[0_3px_16px_rgba(15,23,42,0.06)]">
      <button
        className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl"
        onClick={onOpen}
      >
        <img
          src={business.image}
          className="h-full w-full object-cover"
          alt=""
        />
      </button>
      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <button className="w-full text-left" onClick={onOpen}>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-bold text-slate-500">
              {business.name} · {business.distance} mi
            </span>
          </div>
          <div className="mt-1 line-clamp-2 text-[16px] font-extrabold leading-5 text-slate-950">
            {business.postTitle || business.name}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
              {business.category}
            </span>
            {business.postDate && (
              <span className="text-xs font-semibold text-slate-500">
                {business.postDate}
              </span>
            )}
          </div>
          {business.registrationRequired && (
            <div className="mt-1.5 inline-block rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800">
              Registration required
            </div>
          )}
        </button>
        <div className="mt-2 flex items-center justify-end">
          <button
            className={`icon-button h-8 w-8 transition ${
              saved
                ? "bg-blue-50 text-blue-600 hover:bg-blue-100"
                : "bg-slate-50 text-slate-500 hover:bg-slate-100"
            }`}
            onClick={onSave}
            aria-label={saved ? "Saved" : "Save"}
          >
            <Icon name="bookmark" size={16} filled={saved} />
          </button>
        </div>
      </div>
    </article>
  )
}

function FilterSheet({
  category,
  setCategory,
  distance,
  setDistance,
  date,
  setDate,
  sortBy,
  setSortBy,
  onReset,
  onApply,
}: any) {
  return (
    <>
      <div className="flex justify-end">
        <button className="text-sm font-bold text-blue-600" onClick={onReset}>
          Reset all
        </button>
      </div>
      <div className="field-label mt-2">Sort by</div>
      <div className="grid grid-cols-2 gap-2">
        {[
          { id: "default", label: "Recommended" },
          { id: "distance", label: "Closest to furthest" },
          { id: "az", label: "A to Z" },
          { id: "za", label: "Z to A" },
        ].map((option) => (
          <button
            className={`filter-option ${sortBy === option.id ? "active" : ""}`}
            onClick={() => setSortBy(option.id)}
            key={option.id}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="field-label mt-6">Date</div>
      <div className="grid grid-cols-3 gap-2">
        {["Any date", "Today", "This week"].map((item) => (
          <button
            className={`filter-option ${date === item ? "active" : ""}`}
            onClick={() => setDate(item)}
            key={item}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="field-label mt-6">
        Within {distance} {distance === 1 ? "mile" : "miles"}
      </div>
      <input
        className="range"
        type="range"
        min="0"
        max="10"
        value={distance}
        onChange={(e) => setDistance(Number(e.target.value))}
      />
      <div className="flex justify-between text-xs font-semibold text-slate-400">
        <span>0 mi</span>
        <span>10 mi</span>
      </div>
      <div className="field-label mt-6">Category</div>
      <div className="flex flex-wrap gap-2">
        {["All", ...interests].map((item) => (
          <button
            className={`chip ${category === item ? "active" : ""}`}
            onClick={() => setCategory(item)}
            key={item}
          >
            {item}
          </button>
        ))}
      </div>
      <button className="primary-button mt-8" onClick={onApply}>
        Show results
      </button>
    </>
  )
}

function MapView({
  events,
  businesses,
  eventsView,
  setEventsView,
  search,
  setSearch,
  category,
  distance,
  onFilters,
  saved,
  businessSaved,
  onSave,
  onBusinessSave,
  onOpen,
  onBusinessOpen,
}: any) {
  const mapElementRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const markersRef = useRef<Record<string, mapboxgl.Marker>>({})
  const [mapReady, setMapReady] = useState(false)
  const [selected, setSelected] = useState<any>(null)
  const center: [number, number] = [-79.9436, 40.4433]
  const eventLocations: Record<number, [number, number]> = {
    1: [-79.9727, 40.4812],
    2: [-79.9152, 40.4564],
    3: [-79.946, 40.4354],
    4: [-79.9452, 40.4436],
    5: [-80.0168, 40.4412],
    6: [-80.0057, 40.4469],
    7: [-79.9489, 40.4392],
    8: [-79.9435, 40.444],
    9: [-79.9634, 40.4671],
    10: [-79.9058, 40.4361],
    11: [-79.9765, 40.4562],
    12: [-79.9422, 40.4319],
  }
  const businessLocations: Record<number, [number, number]> = {
    1: [-79.948, 40.4445],
    2: [-79.9642, 40.4661],
    3: [-79.9603, 40.4702],
    4: [-79.9252, 40.457],
    5: [-79.953, 40.4429],
  }
  const eventPins = events.map((item: EventItem) => ({
    kind: "event",
    item,
    coordinates: eventLocations[item.id] || center,
  }))
  const businessPins = businesses
    .filter(
      (item: any) =>
        (category === "All" || category === "Food") &&
        item.distance <= distance &&
        `${item.name} ${item.category} ${item.address}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .map((item: any) => ({
      kind: "business",
      item,
      coordinates: businessLocations[item.id],
    }))
  const pins = [...eventPins, ...businessPins]

  useEffect(() => {
    if (!mapElementRef.current || mapRef.current) return
    const map = new mapboxgl.Map({
      container: mapElementRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center,
      zoom: 14,
      minZoom: 11,
      maxZoom: 19,
      attributionControl: true,
      dragPan: true,
      touchZoomRotate: true,
    })
    mapRef.current = map
    map.addControl(
      new mapboxgl.NavigationControl({
        showCompass: false,
        visualizePitch: false,
      }),
      "top-right",
    )
    map.on("error", (error) => console.error("Mapbox map error:", error.error))
    map.on("click", () => setSelected(null))
    map.on("load", () => {
      setMapReady(true)
    })
    const observer = new ResizeObserver(() => map.resize())
    observer.observe(mapElementRef.current)
    return () => {
      observer.disconnect()
      Object.values(markersRef.current).forEach((marker) => marker.remove())
      markersRef.current = {}
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapReady) return
    Object.values(markersRef.current).forEach((marker) => marker.remove())
    markersRef.current = {}
    pins.forEach((pin: any) => {
      const key = `${pin.kind}-${pin.item.id}`
      const root = document.createElement("button")
      root.type = "button"
      root.className = "mapbox-marker-root"
      root.setAttribute(
        "aria-label",
        `${
          pin.kind === "event" ? "Event" : "Business"
        }: ${pin.item.title || pin.item.name}`,
      )
      const inner = document.createElement("span")
      inner.className = `mapbox-pin ${pin.kind}`
      inner.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${
        pin.kind === "event" ? iconPaths.calendar : iconPaths.store
      }"/></svg>`
      root.appendChild(inner)
      root.addEventListener("click", (event) => {
        event.stopPropagation()
        setSelected(pin)
      })
      markersRef.current[key] = new mapboxgl.Marker({
        element: root,
        anchor: "bottom",
      })
        .setLngLat(pin.coordinates)
        .addTo(map)
    })
    if (
      selected &&
      !pins.some(
        (pin: any) =>
          pin.kind === selected.kind && pin.item.id === selected.item.id,
      )
    )
      setSelected(null)
  }, [mapReady, events, businesses, search, category, distance])

  useEffect(() => {
    const selectedKey = selected ? `${selected.kind}-${selected.item.id}` : ""
    Object.entries(markersRef.current).forEach(([key, marker]) => {
      marker
        .getElement()
        .querySelector(".mapbox-pin")
        ?.classList.toggle("selected", key === selectedKey)
    })
  }, [selected])

  const openSelected = () =>
    selected?.kind === "event"
      ? onOpen(selected.item.id)
      : onBusinessOpen(selected.item.id)
  const saveSelected = () =>
    selected?.kind === "event"
      ? onSave(selected.item.id)
      : onBusinessSave(selected.item.id)
  const isSelectedSaved =
    selected?.kind === "event"
      ? saved.includes(selected?.item.id)
      : businessSaved.includes(selected?.item.id)
  const recenter = () => {
    mapRef.current?.easeTo({ center, zoom: 14, duration: 650 })
    setSelected(null)
  }

  return (
    <div className="map-screen">
      <div
        ref={mapElementRef}
        className="mapbox-map"
        aria-label="Interactive Mapbox map of Pittsburgh centered near Carnegie Mellon University"
      />
      <div className="map-search-overlay">
        <div className="search-field min-w-0 flex-1 border border-black/5 bg-white/95 shadow-lg backdrop-blur-xl">
          <Icon name="search" size={19} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events and places"
          />
        </div>
        <button
          onClick={onFilters}
          className="icon-button h-12 w-12 shrink-0 border border-black/5 bg-white/95 shadow-lg backdrop-blur-xl"
          aria-label="Filters"
        >
          <Icon name="sliders" size={20} />
        </button>
        <div className="inline-flex h-12 shrink-0 items-center rounded-2xl border border-black/5 bg-white/95 p-1 shadow-lg backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setEventsView("list")}
            className={`flex h-full items-center gap-1 rounded-xl px-2.5 text-xs font-bold transition ${
              eventsView === "list"
                ? "bg-slate-900 text-white"
                : "text-slate-600"
            }`}
            aria-label="Switch to list view"
          >
            <Icon name="list" size={15} />
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => setEventsView("map")}
            className={`flex h-full items-center gap-1 rounded-xl px-2.5 text-xs font-bold transition ${
              eventsView === "map"
                ? "bg-blue-600 text-white"
                : "text-slate-600"
            }`}
            aria-label="Map view"
          >
            <Icon name="map" size={15} />
            <span>Map</span>
          </button>
        </div>
      </div>
      <button
        className={`map-recenter-button icon-button ${
          selected ? "with-preview" : ""
        }`}
        onClick={recenter}
        aria-label="Recenter on Carnegie Mellon University"
      >
        <Icon name="location" size={21} />
      </button>
      {!pins.length ? (
        <div className="map-empty-state">
          <div className="font-extrabold">Nothing in this area</div>
          <div className="mt-2 text-sm text-slate-500">
            Change your search or filters to see more nearby places.
          </div>
          <button
            className="mt-4 text-sm font-bold text-blue-600"
            onClick={onFilters}
          >
            Adjust filters
          </button>
        </div>
      ) : (
        selected && (
          <div className="map-preview-card">
            <div className="flex gap-3">
              <button
                onClick={openSelected}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl"
              >
                <img
                  src={selected.item.image}
                  className="h-full w-full object-cover"
                  alt=""
                />
              </button>
              <div className="min-w-0 flex-1 py-1">
                <button className="w-full text-left" onClick={openSelected}>
                  <div className="truncate font-extrabold">
                    {selected.item.title || selected.item.name}
                  </div>
                  <div
                    className={`mt-1 text-xs font-bold ${
                      selected.kind === "event"
                        ? "text-blue-600"
                        : "text-orange-600"
                    }`}
                  >
                    {selected.kind === "event"
                      ? `${selected.item.date} · ${selected.item.time}`
                      : selected.item.category}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {selected.item.distance} mi away
                  </div>
                </button>
                <button
                  className={`mt-2 flex items-center gap-1 text-xs font-bold ${
                    isSelectedSaved ? "text-blue-600" : ""
                  }`}
                  onClick={saveSelected}
                >
                  <Icon name="bookmark" size={15} filled={isSelectedSaved} />
                  {isSelectedSaved ? "Saved" : "Save"}
                </button>
              </div>
              <button className="icon-button" onClick={openSelected}>
                <Icon name="chevron" size={19} />
              </button>
            </div>
          </div>
        )
      )}
    </div>
  )
}

function EventDetails({
  event,
  saved,
  interested,
  reminder,
  onSave,
  onInterest,
  onShare,
  onReminder,
  onOrganizer,
  onMap,
  onFriends,
}: any) {
  return (
    <div className="bg-white pb-12">
      {/* Hero Image: increased height, rich gradient, responsive container */}
      <div className="relative h-80 sm:h-96 md:h-[440px] w-full overflow-hidden bg-slate-900">
        <img
          src={event.image}
          className="h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-105"
          alt={event.title}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
        
        {/* Floating tags with increased side spacing */}
        <div className="absolute bottom-5 left-6 sm:left-8 md:left-10 right-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {event.tags.map((tag: string) => (
              <span
                className="rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-extrabold text-blue-700 shadow-sm backdrop-blur"
                key={tag}
              >
                {tag}
              </span>
            ))}
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-slate-950/70 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur">
            <Icon name="pin" size={14} />
            {event.distance} miles away
          </span>
        </div>
      </div>

      {/* Main Content with increased side padding (px-6 sm:px-8 md:px-10) */}
      <div className="px-6 sm:px-8 md:px-10 pt-7">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600">
          <span>Happening in Pittsburgh</span>
          <span>·</span>
          <span>{event.distance} miles from Oakland</span>
          {event.visibility === "community" && (
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-700">
              Community only
            </span>
          )}
        </div>

        <h1 className="mt-2 text-3xl sm:text-4xl md:text-[40px] font-black leading-[1.1] tracking-[-0.035em] text-slate-950">
          {event.title}
        </h1>

        {/* Quick action buttons with increased size and tap targets */}
        <div className="mt-6 grid grid-cols-4 gap-2.5 sm:gap-3">
          <DetailAction
            icon="bookmark"
            label={saved ? "Saved" : "Save"}
            active={saved}
            onClick={onSave}
          />
          <DetailAction
            icon="heart"
            label={interested ? "Interested" : "Interest"}
            active={interested}
            onClick={onInterest}
          />
          <DetailAction icon="share" label="Share" onClick={onShare} />
          <DetailAction
            icon="bell"
            label={reminder ? "Reminder set" : "Remind"}
            active={reminder}
            onClick={onReminder}
          />
        </div>

        {/* Responsive Layout: On tablet/desktop, provide a dedicated Side Panel */}
        <div className="mt-8 md:grid md:grid-cols-12 md:gap-8 items-start">
          {/* Main details column (7 columns on desktop) */}
          <div className="md:col-span-7 space-y-7">
            {/* Quick summary highlights strip */}
            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:p-5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Key Details
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm font-semibold text-slate-700">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-blue-700">
                    <Icon name="calendar" size={16} />
                  </span>
                  <span>{event.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-blue-700">
                    <Icon name="clock" size={16} />
                  </span>
                  <span>{event.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-100 text-emerald-700">
                    <Icon name="check" size={16} />
                  </span>
                  <span>Free / Student ID</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-purple-100 text-purple-700">
                    <Icon name="people" size={16} />
                  </span>
                  <span>
                    {event.friends.length}{" "}
                    {event.friends.length === 1 ? "friend" : "friends"} going
                  </span>
                </div>
              </div>
            </div>

            {/* About section */}
            <div>
              <div className="text-xl font-extrabold tracking-tight text-slate-900">
                About this event
              </div>
              <p className="mt-3 text-[15px] sm:text-base leading-7 text-slate-600">
                {event.description}
              </p>
              <p className="mt-3 text-[15px] sm:text-base leading-7 text-slate-600">
                Join students and community members from Carnegie Mellon, Pitt, and around the greater Pittsburgh area. Open to everyone.
              </p>
            </div>

            {/* Friends attending section */}
            <div className="border-t border-slate-100 pt-6">
              <div className="text-xl font-extrabold tracking-tight text-slate-900">
                Friends interested or going
              </div>
              {event.friends.length > 0 ? (
                <>
                  <p className="mt-1 text-sm text-slate-500">
                    {event.friends.join(", ")} from your friends list
                  </p>
                  <div className="mt-4">
                    <AvatarStack names={event.friends} onTap={onFriends} />
                  </div>
                </>
              ) : (
                <p className="mt-1 text-sm text-slate-500">
                  None of your friends are interested in this activity yet.
                </p>
              )}
            </div>
          </div>

          {/* Side panel on desktop / stacked card on mobile */}
          <div className="mt-7 md:mt-0 md:col-span-5 space-y-4">
            <div className="sticky top-20 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm space-y-4">
              <div className="text-sm font-extrabold tracking-tight text-slate-900">
                When & Where
              </div>

              <div className="space-y-2">
                <InfoRow
                  icon="calendar"
                  title={`${event.date} at ${event.time}`}
                  subtitle="Add reminder to calendar"
                  onClick={() => onReminder()}
                />
                <InfoRow
                  icon="pin"
                  title={event.location}
                  subtitle={`${event.distance} miles away · View on map`}
                  onClick={onMap}
                />
              </div>

              <div className="border-t border-slate-100 pt-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Organizer
                </div>
                <button
                  className="mt-2 flex w-full items-center gap-3 text-left hover:bg-slate-50 p-2 -mx-2 rounded-xl transition"
                  onClick={() => onOrganizer(event.organizer)}
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-100 font-extrabold text-blue-700">
                    {event.organizer[0]}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-1.5 font-bold text-sm text-slate-900 truncate">
                      {event.organizer}
                      {event.verified && (
                        <span className="verified shrink-0">
                          <Icon name="check" size={9} />
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500 truncate">
                      {event.affiliation}
                    </span>
                  </span>
                  <Icon name="chevron" size={17} />
                </button>
              </div>

              <button
                onClick={onInterest}
                className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition ${
                  interested
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-200"
                    : "bg-blue-600 text-white shadow-md shadow-blue-200 hover:bg-blue-700"
                }`}
              >
                <Icon name={interested ? "check" : "heart"} size={18} />
                {interested ? "You're Interested!" : "Count me in / RSVP"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ icon, title, subtitle, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3.5 rounded-xl p-2.5 -mx-2.5 text-left transition hover:bg-slate-100/70"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
        <Icon name={icon} size={22} />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-[15px] font-bold text-slate-900 truncate">
          {title}
        </span>
        <span className="mt-0.5 block text-xs font-semibold text-blue-600 truncate">
          {subtitle}
        </span>
      </span>
      <Icon name="chevron" size={18} />
    </button>
  )
}

function DetailAction({ icon, label, active, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-2 rounded-2xl py-3.5 sm:py-4 px-2 text-[12px] font-bold transition-all ${
        active
          ? "bg-blue-600 text-white shadow-md shadow-blue-200"
          : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
      }`}
    >
      <Icon
        name={icon}
        size={22}
        filled={active && ["bookmark", "heart"].includes(icon)}
      />
      <span className="truncate">{label}</span>
    </button>
  )
}

function SavedView({
  events,
  businesses,
  saved,
  businessSaved,
  onOpenEvent,
  onOpenBusiness,
  onRemoveEvent,
  onRemoveBusiness,
  onShareItem,
  onShareGroup,
  onDiscover,
}: {
  events: EventItem[]
  businesses: any[]
  saved: number[]
  businessSaved: number[]
  onOpenEvent: (id: number) => void
  onOpenBusiness: (id: number) => void
  onRemoveEvent: (id: number) => void
  onRemoveBusiness: (id: number) => void
  onShareItem: (title: string, subtitle: string, text: string) => void
  onShareGroup: (
    groupName: string,
    items: { title: string; meta: string }[],
  ) => void
  onDiscover: () => void
}) {
  const [viewMode, setViewMode] = useState<"groups" | "grid">("groups")
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {},
  )

  const toggleGroupExpanded = (name: string) => {
    setExpandedGroups((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  const resolveEventGroup = (tags: string[]) => {
    if (tags.includes("Music")) return "Music"
    if (tags.includes("Food")) return "Food"
    if (tags.includes("Sports") || tags.includes("Outdoors")) return "Exercise"
    if (tags.includes("Arts")) return "Arts"
    if (tags.includes("Technology")) return "Technology"
    if (tags.includes("Volunteering")) return "Volunteering"
    return "Other"
  }

  const groupStyles: Record<
    string,
    { badge: string; accent: string; icon: string; cover: string }
  > = {
    Music: {
      badge: "bg-violet-50 text-violet-700",
      accent: "bg-violet-100 text-violet-700",
      icon: "heart",
      cover: photos.concert,
    },
    Food: {
      badge: "bg-orange-50 text-orange-700",
      accent: "bg-orange-100 text-orange-700",
      icon: "store",
      cover: photos.food,
    },
    Exercise: {
      badge: "bg-emerald-50 text-emerald-700",
      accent: "bg-emerald-100 text-emerald-700",
      icon: "location",
      cover: photos.frickTrail,
    },
    Arts: {
      badge: "bg-pink-50 text-pink-700",
      accent: "bg-pink-100 text-pink-700",
      icon: "photo",
      cover: photos.phipps,
    },
    Technology: {
      badge: "bg-blue-50 text-blue-700",
      accent: "bg-blue-100 text-blue-700",
      icon: "sliders",
      cover: photos.stage,
    },
    Volunteering: {
      badge: "bg-teal-50 text-teal-700",
      accent: "bg-teal-100 text-teal-700",
      icon: "people",
      cover: photos.bridge,
    },
    Other: {
      badge: "bg-slate-100 text-slate-700",
      accent: "bg-slate-100 text-slate-700",
      icon: "bookmark",
      cover: photos.city,
    },
  }

  type SavedEntry = {
    key: string
    kind: "event" | "business"
    id: number
    title: string
    subtitle: string
    meta: string
    image: string
    group: string
  }

  const savedEvents = events.filter((event) => saved.includes(event.id))
  const savedBusinesses = (businesses || []).filter((business) =>
    (businessSaved || []).includes(business.id),
  )

  const entries: SavedEntry[] = [
    ...savedEvents.map((event) => ({
      key: `event-${event.id}`,
      kind: "event" as const,
      id: event.id,
      title: event.title,
      subtitle: `${event.date} · ${event.time}`,
      meta: event.location,
      image: event.image,
      group: resolveEventGroup(event.tags || []),
    })),
    ...savedBusinesses.map((business) => ({
      key: `business-${business.id}`,
      kind: "business" as const,
      id: business.id,
      title: business.postTitle || business.name,
      subtitle: `${business.name} · ${business.postDate || `${business.distance} mi`}`,
      meta: business.address,
      image: business.image,
      group: "Food",
    })),
  ]

  const groupOrder = [
    "Music",
    "Food",
    "Exercise",
    "Arts",
    "Technology",
    "Volunteering",
    "Other",
  ]

  const grouped = groupOrder
    .map((name) => ({
      name,
      items: entries.filter((entry) => entry.group === name),
    }))
    .filter((group) => group.items.length > 0)

  return (
    <>
      <div className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/95 backdrop-blur-xl">
        <PageHeader
          eyebrow="YOUR COLLECTIONS"
          title="Saved"
          action={
            entries.length > 0 ? (
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                {entries.length} saved
              </span>
            ) : undefined
          }
        />
        {entries.length > 0 && (
          <div className="px-5 pb-3.5">
            <div className="segmented">
              <button
                type="button"
                className={viewMode === "groups" ? "active" : ""}
                onClick={() => setViewMode("groups")}
              >
                <span className="inline-flex items-center justify-center gap-1.5">
                  <Icon name="list" size={14} />
                  <span>Groups</span>
                </span>
              </button>
              <button
                type="button"
                className={viewMode === "grid" ? "active" : ""}
                onClick={() => setViewMode("grid")}
              >
                <span className="inline-flex items-center justify-center gap-1.5">
                  <Icon name="grid" size={14} />
                  <span>All grid</span>
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="p-4">
        {entries.length === 0 ? (
          <EmptyState
            title="Nothing saved yet"
            text="Bookmark events or local spots to organize them into groups like Music, Food, or Exercise."
            action="Explore events"
            onAction={onDiscover}
          />
        ) : viewMode === "groups" ? (
          <div className="space-y-4">
            {grouped.map((group) => {
              const style = groupStyles[group.name] || groupStyles.Other
              const isExpanded = Boolean(expandedGroups[group.name])
              const coverImage = group.items[0]?.image || style.cover
              return (
                <section
                  key={group.name}
                  className="overflow-hidden rounded-[22px] bg-white shadow-sm"
                >
                  <div className="relative h-28 overflow-hidden">
                    <img
                      src={coverImage}
                      alt={group.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/25" />
                    <button
                      type="button"
                      onClick={() => toggleGroupExpanded(group.name)}
                      className="absolute inset-0 flex items-end justify-between pb-3 pl-4 pr-3 text-left text-white"
                      aria-expanded={isExpanded}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="text-lg font-extrabold leading-tight">
                          {group.name}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white/85">
                          <span>
                            {group.items.length}{" "}
                            {group.items.length === 1 ? "item" : "items"}
                          </span>
                          <span>·</span>
                          <span>
                            {isExpanded ? "Click to collapse" : "Click to expand"}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/20 text-white backdrop-blur transition-transform ${
                          isExpanded ? "rotate-90" : ""
                        }`}
                      >
                        <Icon name="chevron" size={16} />
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onShareGroup(
                          group.name,
                          group.items.map((item) => ({
                            title: item.title,
                            meta: item.subtitle,
                          })),
                        )
                      }}
                      className="absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-md ring-1 ring-black/10 backdrop-blur transition hover:bg-white"
                      aria-label={`Share ${group.name} saved group`}
                      title={`Send ${group.name} group to friends`}
                    >
                      <Icon name="share" size={14} />
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="space-y-2.5 p-3.5">
                      {group.items.map((entry) => (
                        <div
                          key={entry.key}
                          className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-2.5"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              entry.kind === "event"
                                ? onOpenEvent(entry.id)
                                : onOpenBusiness(entry.id)
                            }
                            className="h-16 w-16 shrink-0 overflow-hidden rounded-xl"
                          >
                            <img
                              src={entry.image}
                              className="h-full w-full object-cover"
                              alt={entry.title}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              entry.kind === "event"
                                ? onOpenEvent(entry.id)
                                : onOpenBusiness(entry.id)
                            }
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="truncate text-sm font-extrabold text-slate-950">
                              {entry.title}
                            </div>
                            <div className="mt-0.5 truncate text-xs font-bold text-blue-600">
                              {entry.subtitle}
                            </div>
                            <div className="mt-0.5 truncate text-xs text-slate-500">
                              {entry.meta}
                            </div>
                          </button>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                onShareItem(
                                  entry.title,
                                  `${entry.subtitle} · ${entry.meta}`,
                                  `Check out ${entry.title} (${entry.subtitle}) on Around Pittsburgh!`,
                                )
                              }
                              className="grid h-8 w-8 place-items-center rounded-full bg-white text-slate-600 shadow-xs transition hover:bg-blue-50 hover:text-blue-600"
                              aria-label={`Share ${entry.title}`}
                              title="Send to friends"
                            >
                              <Icon name="share" size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                entry.kind === "event"
                                  ? onRemoveEvent(entry.id)
                                  : onRemoveBusiness(entry.id)
                              }
                              className="grid h-8 w-8 place-items-center rounded-full bg-white text-blue-600 shadow-xs transition hover:bg-red-50 hover:text-red-600"
                              aria-label={`Remove ${entry.title} from saved`}
                              title="Remove from saved"
                            >
                              <Icon name="bookmark" size={15} filled />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {entries.map((entry) => {
              const style = groupStyles[entry.group] || groupStyles.Other
              return (
                <div
                  key={entry.key}
                  className="flex flex-col overflow-hidden rounded-[20px] bg-white shadow-sm"
                >
                  <div className="relative h-28 w-full overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        entry.kind === "event"
                          ? onOpenEvent(entry.id)
                          : onOpenBusiness(entry.id)
                      }
                      className="h-full w-full"
                    >
                      <img
                        src={entry.image}
                        className="h-full w-full object-cover"
                        alt={entry.title}
                      />
                    </button>
                    <div className="absolute right-2 top-2 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          onShareItem(
                            entry.title,
                            `${entry.subtitle} · ${entry.meta}`,
                            `Check out ${entry.title} (${entry.subtitle}) on Around Pittsburgh!`,
                          )
                        }
                        className="grid h-7 w-7 place-items-center rounded-full bg-white/95 text-slate-700 shadow-sm backdrop-blur transition hover:text-blue-600"
                        aria-label={`Share ${entry.title}`}
                        title="Send to friends"
                      >
                        <Icon name="share" size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          entry.kind === "event"
                            ? onRemoveEvent(entry.id)
                            : onRemoveBusiness(entry.id)
                        }
                        className="grid h-7 w-7 place-items-center rounded-full bg-white/95 text-blue-600 shadow-sm backdrop-blur transition hover:text-red-600"
                        aria-label={`Remove ${entry.title} from saved`}
                        title="Remove from saved"
                      >
                        <Icon name="bookmark" size={13} filled />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      entry.kind === "event"
                        ? onOpenEvent(entry.id)
                        : onOpenBusiness(entry.id)
                    }
                    className="flex flex-1 flex-col p-3 text-left"
                  >
                    <span
                      className={`inline-block self-start rounded-full px-2 py-0.5 text-[10px] font-extrabold ${style.badge}`}
                    >
                      {entry.group}
                    </span>
                    <div className="mt-1.5 line-clamp-2 text-sm font-extrabold leading-snug text-slate-950">
                      {entry.title}
                    </div>
                    <div className="mt-1 truncate text-[11px] font-bold text-blue-600">
                      {entry.subtitle}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-slate-500">
                      {entry.meta}
                    </div>
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}

function SavedContent({
  events,
  saved,
  interested,
  attended,
  businesses,
  businessSaved,
  onOpen,
  onOpenBusiness,
  onRemove,
  onRemoveBusiness,
  onAttend,
  onDiscover,
}: any) {
  const [subTab, setSubTab] = useState<"upcoming" | "history">("upcoming")
  const savedEvents = events.filter((event: EventItem) =>
    saved.includes(event.id),
  )
  const savedBusinesses = (businesses || []).filter((business: any) =>
    (businessSaved || []).includes(business.id),
  )
  const recap = events
    .filter(
      (event: EventItem) =>
        interested.includes(event.id) && !saved.includes(event.id),
    )
    .slice(0, 3)

  return (
    <div>
      <div className="section-tabs">
        <button
          className={subTab === "upcoming" ? "active" : ""}
          onClick={() => setSubTab("upcoming")}
        >
          Upcoming
        </button>
        <button
          className={subTab === "history" ? "active" : ""}
          onClick={() => setSubTab("history")}
        >
          History
        </button>
      </div>
      {subTab === "upcoming" ? (
        <>
          {savedEvents.length ? (
            <div className="mt-4 space-y-3">
              {savedEvents.map((event: EventItem) => (
                <div
                  key={event.id}
                  className="flex gap-3 rounded-2xl bg-white p-3 shadow-xs"
                >
                  <button
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl"
                    onClick={() => onOpen(event.id)}
                  >
                    <img
                      src={event.image}
                      className="h-full w-full object-cover"
                      alt=""
                    />
                  </button>
                  <button
                    className="min-w-0 flex-1 text-left"
                    onClick={() => onOpen(event.id)}
                  >
                    <div className="truncate font-bold">{event.title}</div>
                    <div className="mt-1 text-xs font-bold text-blue-600">
                      {event.date} · {event.time}
                    </div>
                    <div className="mt-1 truncate text-xs text-slate-500">
                      {event.location}
                    </div>
                  </button>
                  <button
                    className="icon-button text-blue-600"
                    onClick={() => onRemove(event.id)}
                    aria-label="Remove saved event"
                  >
                    <Icon name="bookmark" size={19} filled />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState
                title="Nothing saved yet"
                text="Bookmark events you want to find again."
                action="Start discovering"
                onAction={onDiscover}
              />
            </div>
          )}
          {savedBusinesses.length > 0 && (
            <div className="mt-8">
              <div className="section-title">Saved local spots</div>
              <div className="mt-3 space-y-3">
                {savedBusinesses.map((business: any) => (
                  <div
                    key={business.id}
                    className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-xs"
                  >
                    <button
                      className="h-16 w-16 shrink-0 overflow-hidden rounded-xl"
                      onClick={() => onOpenBusiness?.(business.id)}
                    >
                      <img
                        src={business.image}
                        className="h-full w-full object-cover"
                        alt=""
                      />
                    </button>
                    <button
                      className="min-w-0 flex-1 text-left"
                      onClick={() => onOpenBusiness?.(business.id)}
                    >
                      <div className="truncate font-bold">{business.name}</div>
                      <div className="mt-1 text-xs text-slate-500">
                        {business.category} · {business.distance} mi
                      </div>
                    </button>
                    <button
                      className="icon-button text-blue-600"
                      onClick={() => onRemoveBusiness?.(business.id)}
                      aria-label="Remove saved spot"
                    >
                      <Icon name="bookmark" size={19} filled />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          {(() => {
            const historyIds = Array.from(new Set([6, ...(attended || [])]))
            const historyEvents = historyIds
              .map((id) => events.find((ev: EventItem) => ev.id === id))
              .filter(Boolean) as EventItem[]
            return (
              <div className="mt-4 space-y-3">
                {historyEvents.map((ev) => (
                  <div key={ev.id} className="rounded-2xl bg-white p-4">
                    <button
                      type="button"
                      onClick={() => onOpen(ev.id)}
                      className="block w-full text-left"
                    >
                      <div className="font-bold">{ev.title}</div>
                      <div className="mt-1 text-xs text-slate-500">
                        {ev.date} · {ev.location}
                      </div>
                    </button>
                    <button
                      onClick={() => onAttend(ev.id)}
                      className={`mt-3 rounded-xl px-3 py-2 text-xs font-bold ${
                        attended.includes(ev.id)
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100"
                      }`}
                    >
                      {attended.includes(ev.id) ? "Attended" : "Mark attended"}
                    </button>
                  </div>
                ))}
              </div>
            )
          })()}
          {recap.length > 0 && (
            <div className="mt-8">
              <div className="section-title">Your interest recap</div>
              <p className="mt-1 text-sm text-slate-500">
                Events you expressed interest in
              </p>
              <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                {recap.map((event: EventItem) => (
                  <button
                    key={event.id}
                    className="w-40 shrink-0 overflow-hidden rounded-2xl bg-white text-left"
                    onClick={() => onOpen(event.id)}
                  >
                    <img
                      src={event.image}
                      className="h-24 w-full object-cover"
                      alt=""
                    />
                    <div className="p-3 text-sm font-bold leading-5">
                      {event.title}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function CommunitiesView({
  tab,
  onTabChange,
  states,
  friendProfiles,
  friendStates,
  onOpen,
  onJoinCommunity,
  onSendFriendRequest,
  onCancelFriendRequest,
  onAcceptFriendRequest,
  onDeclineFriendRequest,
  onOpenFriendProfile,
}: {
  tab: "groups" | "friends"
  onTabChange: (tab: "groups" | "friends") => void
  states: Record<number, string>
  friendProfiles: FriendProfile[]
  friendStates: Record<string, FriendStatus>
  onOpen: (id: number) => void
  onJoinCommunity: (id: number) => void
  onSendFriendRequest: (profile: FriendProfile) => void
  onCancelFriendRequest: (profile: FriendProfile) => void
  onAcceptFriendRequest: (profile: FriendProfile) => void
  onDeclineFriendRequest: (profile: FriendProfile) => void
  onOpenFriendProfile: (profile: FriendProfile) => void
}) {
  const [groupSearch, setGroupSearch] = useState("")
  const [friendSearch, setFriendSearch] = useState("")

  const groupQuery = groupSearch.trim().toLowerCase()
  const filteredCommunities = communities.filter((community) =>
    `${community.name} ${community.affiliation} ${community.description}`
      .toLowerCase()
      .includes(groupQuery),
  )

  const yourCommunities = filteredCommunities.filter(
    (c) => states[c.id] === "joined" || states[c.id] === "pending",
  )
  const discoverCommunities = filteredCommunities.filter(
    (c) => states[c.id] !== "joined" && states[c.id] !== "pending",
  )

  const friendQuery = friendSearch.trim().toLowerCase()
  const filteredFriends = friendProfiles.filter((profile) =>
    `${profile.name} ${profile.handle} ${profile.neighborhood} ${profile.bio} ${profile.interests.join(" ")}`
      .toLowerCase()
      .includes(friendQuery),
  )

  const incomingRequests = filteredFriends.filter(
    (p) => (friendStates[p.id] || p.defaultStatus) === "incoming",
  )
  const currentFriends = filteredFriends.filter(
    (p) => (friendStates[p.id] || p.defaultStatus) === "friend",
  )
  const discoverFriends = filteredFriends.filter((p) => {
    const s = friendStates[p.id] || p.defaultStatus
    return s === "suggested" || s === "pending"
  })

  const totalIncomingCount = friendProfiles.filter(
    (p) => (friendStates[p.id] || p.defaultStatus) === "incoming",
  ).length

  const renderCommunityCard = (community: (typeof communities)[number], i: number) => {
    const isMgr = community.id === 1
    const status = states[community.id] || "available"
    const communityImages: Record<number, string> = {
      1: photos.outdoorCover,
      2: photos.food,
      3: photos.stage,
      4: photos.frickTrail,
      5: photos.bridge,
      6: photos.city,
    }
    const fallbackImages = [
      photos.outdoorCover,
      photos.frickTrail,
      photos.food,
      photos.stage,
      photos.bridge,
      photos.city,
    ]
    const bgImage =
      communityImages[community.id] || fallbackImages[i % fallbackImages.length]
    return (
      <div
        key={community.id}
        onClick={() => onOpen(community.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onOpen(community.id)
          }
        }}
        className="w-full cursor-pointer overflow-hidden rounded-[22px] bg-white text-left shadow-sm transition hover:shadow-md"
      >
        <div className="relative h-32 overflow-hidden p-5 text-white">
          <img
            src={bgImage}
            alt={community.name}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/20" />
          <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
            {isMgr && (
              <span className="status-pill available shadow-sm ring-1 ring-black/5">
                Manager
              </span>
            )}
            {status === "joined" ? (
              <span className="status-pill joined shadow-sm ring-1 ring-black/5">
                Member
              </span>
            ) : status === "pending" ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onJoinCommunity(community.id)
                }}
                className="status-pill pending shadow-sm ring-1 ring-black/5 transition hover:opacity-90"
              >
                Requested
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onJoinCommunity(community.id)
                }}
                className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-3 py-1.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-blue-700"
              >
                <Icon name="plus" size={13} />
                Join
              </button>
            )}
          </div>
          <div className="relative z-10 flex h-full flex-col justify-end">
            <div className="text-xs font-bold uppercase tracking-widest text-white/85">
              {community.affiliation}
            </div>
            <div className="mt-1 text-xl font-extrabold">{community.name}</div>
          </div>
        </div>
        <div className="p-4">
          <p className="text-sm leading-6 text-slate-600">
            {community.description}
          </p>
          <div className="mt-2 text-xs font-semibold text-slate-400">
            {community.members.toLocaleString()} members
          </div>
        </div>
      </div>
    )
  }

  const renderFriendCard = (profile: FriendProfile) => {
    const status = friendStates[profile.id] || profile.defaultStatus
    return (
      <div
        key={profile.id}
        onClick={() => onOpenFriendProfile(profile)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onOpenFriendProfile(profile)
          }
        }}
        className="flex w-full cursor-pointer items-center gap-3 rounded-[20px] bg-white p-3.5 text-left shadow-sm transition hover:shadow-md"
      >
        <img
          src={profile.avatar}
          alt={profile.name}
          className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-slate-100"
        />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-extrabold text-slate-950">
            {profile.name}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-400">
            <span>{profile.handle}</span>
            <span>·</span>
            <span className="truncate">{profile.neighborhood}</span>
          </div>
        </div>
        <div
          className="flex shrink-0 items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          {status === "friend" && (
            <span className="status-pill joined inline-flex items-center gap-1">
              <Icon name="check" size={12} />
              Friends
            </span>
          )}
          {status === "pending" && (
            <button
              type="button"
              onClick={() => onCancelFriendRequest(profile)}
              className="status-pill pending transition hover:opacity-80"
            >
              Requested
            </button>
          )}
          {status === "incoming" && (
            <>
              <button
                type="button"
                onClick={() => onAcceptFriendRequest(profile)}
                className="rounded-full bg-blue-600 px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-blue-700"
              >
                Accept
              </button>
              <button
                type="button"
                onClick={() => onDeclineFriendRequest(profile)}
                className="rounded-full bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-200"
              >
                Ignore
              </button>
            </>
          )}
          {status === "suggested" && (
            <button
              type="button"
              onClick={() => onSendFriendRequest(profile)}
              className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-3 py-1.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-blue-700"
            >
              <Icon name="plus" size={13} />
              Add
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="bg-white">
        <PageHeader eyebrow="BELONG HERE" title="Communities" />
        <div className="px-5 pb-4">
          <div className="segmented">
            <button
              type="button"
              className={tab === "groups" ? "active" : ""}
              onClick={() => onTabChange("groups")}
            >
              Groups
            </button>
            <button
              type="button"
              className={`flex items-center justify-center gap-1.5 ${
                tab === "friends" ? "active" : ""
              }`}
              onClick={() => onTabChange("friends")}
            >
              <span>Friends</span>
              {totalIncomingCount > 0 && (
                <span className="grid h-4 min-w-4 place-items-center rounded-full bg-blue-600 px-1 text-[10px] font-extrabold text-white">
                  {totalIncomingCount}
                </span>
              )}
            </button>
          </div>

          <div className="search-field mt-3">
            <Icon name="search" size={18} />
            <input
              value={tab === "groups" ? groupSearch : friendSearch}
              onChange={(e) =>
                tab === "groups"
                  ? setGroupSearch(e.target.value)
                  : setFriendSearch(e.target.value)
              }
              placeholder={
                tab === "groups"
                  ? "Search communities to add or explore"
                  : "Search friends by name, @handle, or area"
              }
            />
            {(tab === "groups" ? groupSearch : friendSearch) && (
              <button
                type="button"
                onClick={() =>
                  tab === "groups" ? setGroupSearch("") : setFriendSearch("")
                }
                className="text-xs font-bold text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {tab === "groups" ? (
        <div className="space-y-4 p-4">
          {filteredCommunities.length === 0 ? (
            <EmptyState
              title="No communities found"
              text={`No groups matched “${groupSearch}”. Try a neighborhood or interest.`}
              action="Clear search"
              onAction={() => setGroupSearch("")}
            />
          ) : groupQuery ? (
            <>
              <div className="px-1 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                {filteredCommunities.length}{" "}
                {filteredCommunities.length === 1 ? "community" : "communities"}{" "}
                found
              </div>
              {filteredCommunities.map((community, i) =>
                renderCommunityCard(community, i),
              )}
            </>
          ) : (
            <>
              {yourCommunities.length > 0 && (
                <div className="space-y-3">
                  <div className="px-1 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Your groups
                  </div>
                  {yourCommunities.map((community) =>
                    renderCommunityCard(
                      community,
                      communities.findIndex((c) => c.id === community.id),
                    ),
                  )}
                </div>
              )}
              {discoverCommunities.length > 0 && (
                <div className="space-y-3 pt-1">
                  <div className="px-1 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Discover communities to join
                  </div>
                  {discoverCommunities.map((community) =>
                    renderCommunityCard(
                      community,
                      communities.findIndex((c) => c.id === community.id),
                    ),
                  )}
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4 p-4">
          {filteredFriends.length === 0 ? (
            <EmptyState
              title="No people found"
              text={`No one matched “${friendSearch}”. Try searching by name, @handle, or Pittsburgh neighborhood.`}
              action="Clear search"
              onAction={() => setFriendSearch("")}
            />
          ) : (
            <>
              {incomingRequests.length > 0 && (
                <div className="space-y-3">
                  <div className="px-1 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Friend requests ({incomingRequests.length})
                  </div>
                  {incomingRequests.map(renderFriendCard)}
                </div>
              )}
              {currentFriends.length > 0 && (
                <div className="space-y-3">
                  <div className="px-1 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Your friends ({currentFriends.length})
                  </div>
                  {currentFriends.map(renderFriendCard)}
                </div>
              )}
              {discoverFriends.length > 0 && (
                <div className="space-y-3">
                  <div className="px-1 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Find & add friends
                  </div>
                  {discoverFriends.map(renderFriendCard)}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </>
  )
}

function CommunityView({
  community,
  status,
  isManager,
  friendProfiles = [],
  friendStates = {},
  onOpenFriend,
  communityPosts,
  draftEvent,
  onClearDraftEvent,
  onChangeDraftEventVisibility,
  onOpenCreateCommunityEvent,
  onOpenLinkCommunityEvent,
  onOpenEvent,
  onJoin,
  onPublishCommunityPost,
  onEditCommunityPost,
  onTogglePinCommunityPost,
  onDeleteCommunityPost,
  onAddContribution,
  onEditContribution,
  onDeleteContribution,
  onToggleFeatureContribution,
  onReact,
  onShare,
  onAction,
}: any) {
  const [notificationsOn, setNotificationsOn] = useState(true)
  const [interested, setInterested] = useState(false)
  const [expandedEvent, setExpandedEvent] = useState(false)
  const [reactedPosts, setReactedPosts] = useState<string[]>([])
  const [viewAsMember, setViewAsMember] = useState(false)
  const [publisherTitle, setPublisherTitle] = useState("")
  const [publisherCategory, setPublisherCategory] = useState("Announcement")
  const [publisherContent, setPublisherContent] = useState("")
  const [publisherPinned, setPublisherPinned] = useState(false)
  const [memberComposerOpen, setMemberComposerOpen] = useState(false)
  const [memberPostTitle, setMemberPostTitle] = useState("")
  const [memberPostCategory, setMemberPostCategory] = useState("Discussion")
  const [memberPostContent, setMemberPostContent] = useState("")

  useEffect(() => {
    setViewAsMember(false)
    setMemberComposerOpen(false)
    setMemberPostTitle("")
    setMemberPostCategory("Discussion")
    setMemberPostContent("")
  }, [community.id])

  const effectiveManager = Boolean(isManager) && !viewAsMember

  const communityFriends: FriendProfile[] = (friendProfiles || []).filter(
    (profile: FriendProfile) =>
      (friendStates?.[profile.id] || profile.defaultStatus) === "friend" &&
      profile.groupIds.includes(community.id),
  )

  const avatarUrls: Record<string, string> = {
    You: "https://i.pravatar.cc/120?img=47",
    "Maya Chen": "https://i.pravatar.cc/120?img=32",
    "Jon Bell": "https://i.pravatar.cc/120?img=12",
    "Priya Shah": "https://i.pravatar.cc/120?img=44",
    "Omar Hassan": "https://i.pravatar.cc/120?img=14",
    "CMU Outdoor Club": photos.outdoorClub,
    "East End Run & Coffee": photos.coffee,
    "Pittsburgh Foodies": photos.food,
    "Tech & Social Impact": photos.stage,
    "Three Rivers Cycling": photos.bridge,
    "Lawrenceville Arts Collective": photos.city,
    "Alex Rivera": "https://i.pravatar.cc/120?img=11",
    "Jordan Lee": "https://i.pravatar.cc/120?img=15",
    "Nina Patel": "https://i.pravatar.cc/120?img=45",
    "Sam Wilson": "https://i.pravatar.cc/120?img=5",
    "Leo Martinez": "https://i.pravatar.cc/120?img=68",
  }

  const toggleReaction = (id: string) => {
    setReactedPosts((current) =>
      current.includes(id)
        ? current.filter((postId) => postId !== id)
        : [...current, id],
    )
    onReact()
  }

  const sortedPosts = [...communityPosts].sort(
    (a: CommunityPost, b: CommunityPost) =>
      Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)),
  )

  const submitOfficialPost = () => {
    if (!publisherTitle.trim() || !publisherContent.trim()) return
    onPublishCommunityPost({
      title: publisherTitle,
      categoryTag: publisherCategory,
      content: publisherContent,
      pinned: publisherPinned,
      eventRef: draftEvent
        ? {
            id: draftEvent.id,
            date: draftEvent.date,
            title: draftEvent.title,
            location: draftEvent.location,
            image: draftEvent.image,
            visibility: draftEvent.visibility,
          }
        : undefined,
    })
    setPublisherTitle("")
    setPublisherCategory("Announcement")
    setPublisherContent("")
    setPublisherPinned(false)
  }

  const renderManagerPublisher = () => {
    if (effectiveManager) {
      return (
        <div className="rounded-2xl border border-blue-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <img
                src={avatarUrls[community.name] || photos.outdoorClub}
                className="h-9 w-9 rounded-full object-cover"
                alt={community.name}
              />
              <div>
                <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-950">
                  <span>Publish as {community.name}</span>
                  <span className="verified">
                    <Icon name="check" size={9} />
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-blue-600">
                  Authorized Community Manager
                </div>
              </div>
            </div>
          </div>
          <div className="mt-3 space-y-2.5">
            <input
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-500"
              value={publisherTitle}
              onChange={(e) => setPublisherTitle(e.target.value)}
              placeholder="Official post headline…"
            />
            <div className="flex flex-wrap gap-1.5">
              {["Announcement", "Trip update", "Trail guide", "Discussion"].map(
                (tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setPublisherCategory(tag)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      publisherCategory === tag
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tag}
                  </button>
                ),
              )}
            </div>
            <textarea
              className="min-h-20 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none focus:border-blue-500"
              value={publisherContent}
              onChange={(e) => setPublisherContent(e.target.value)}
              placeholder={`Write an official post published by ${community.name}…`}
            />

            {/* Event Attachment Section for Community Manager */}
            <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
                  <Icon name="calendar" size={14} />
                  <span>Attach Event</span>
                </div>
                {draftEvent && (
                  <button
                    type="button"
                    onClick={onClearDraftEvent}
                    className="text-[11px] font-bold text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              {draftEvent ? (
                <div className="mt-2.5 space-y-2.5">
                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5">
                    <img
                      src={draftEvent.image}
                      alt={draftEvent.title}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                        {draftEvent.date}
                      </div>
                      <div className="truncate text-sm font-extrabold text-slate-950">
                        {draftEvent.title}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-slate-500">
                        {draftEvent.location}
                      </div>
                    </div>
                  </div>
                  {draftEvent.isNew && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-600">
                          Event visibility
                        </span>
                        <div className="inline-flex rounded-xl bg-slate-200/80 p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              onChangeDraftEventVisibility("public")
                            }
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                              draftEvent.visibility === "public"
                                ? "bg-white text-slate-950 shadow-xs"
                                : "text-slate-600"
                            }`}
                          >
                            Public
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onChangeDraftEventVisibility("community")
                            }
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                              draftEvent.visibility === "community"
                                ? "bg-white text-indigo-700 shadow-xs"
                                : "text-slate-600"
                            }`}
                          >
                            Community only
                          </button>
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {draftEvent.visibility === "community"
                          ? `Only ${community.name} members can see this event.`
                          : "Visible to everyone on Around Pittsburgh."}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onOpenCreateCommunityEvent}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:border-blue-300 hover:bg-blue-50/50 transition"
                  >
                    <Icon name="plus" size={14} />
                    Create event
                  </button>
                  <button
                    type="button"
                    onClick={onOpenLinkCommunityEvent}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:border-blue-300 hover:bg-blue-50/50 transition"
                  >
                    <Icon name="search" size={14} />
                    Link event
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={publisherPinned}
                onChange={(e) => setPublisherPinned(e.target.checked)}
                className="h-4 w-4 accent-blue-600"
              />
              Pin post
            </label>
            <button
              type="button"
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
              disabled={!publisherTitle.trim() || !publisherContent.trim()}
              onClick={submitOfficialPost}
            >
              Publish official post
            </button>
          </div>
        </div>
      )
    }

    if (isManager && viewAsMember) {
      return (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 shadow-xs">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-800">
              <Icon name="eye" size={14} />
              <span>Temporary Member View</span>
            </div>
            <div className="mt-0.5 text-xs leading-5 text-amber-900/80">
              You&apos;re viewing as a member. You can still post comments, and
              this view won&apos;t be saved.
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setViewAsMember(false)
              onAction("Returned to manager view")
            }}
            className="shrink-0 rounded-xl bg-amber-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-amber-800 transition"
          >
            Exit view
          </button>
        </div>
      )
    }

    return null
  }

  const submitMemberPost = () => {
    if (!memberPostTitle.trim() || !memberPostContent.trim()) return
    onPublishCommunityPost({
      title: memberPostTitle,
      categoryTag: memberPostCategory,
      content: memberPostContent,
      asMember: true,
    })
    setMemberPostTitle("")
    setMemberPostCategory("Discussion")
    setMemberPostContent("")
    setMemberComposerOpen(false)
  }

  const renderMemberComposer = () => {
    if (effectiveManager || !memberComposerOpen) return null
    return (
      <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <img
              src={avatarUrls["You"]}
              className="h-9 w-9 rounded-full object-cover"
              alt="You"
            />
            <div>
              <div className="text-sm font-extrabold text-slate-950">
                New post in {community.name}
              </div>
              <div className="text-[11px] font-semibold text-slate-500">
                Posting as Community Member
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMemberComposerOpen(false)}
            className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-200"
          >
            Cancel
          </button>
        </div>
        <div className="mt-3 space-y-2.5">
          <input
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-500"
            value={memberPostTitle}
            onChange={(e) => setMemberPostTitle(e.target.value)}
            placeholder="Post headline…"
          />
          <div className="flex flex-wrap gap-1.5">
            {["Discussion", "Question", "Tip", "Update"].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setMemberPostCategory(tag)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  memberPostCategory === tag
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
          <textarea
            className="min-h-20 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none focus:border-blue-500"
            value={memberPostContent}
            onChange={(e) => setMemberPostContent(e.target.value)}
            placeholder={`Share a tip, question, or update with ${community.name}…`}
          />
        </div>
        <div className="mt-3 flex justify-end border-t border-slate-100 pt-3">
          <button
            type="button"
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
            disabled={!memberPostTitle.trim() || !memberPostContent.trim()}
            onClick={submitMemberPost}
          >
            Publish post
          </button>
        </div>
      </div>
    )
  }

  const renderPostsList = () => (
    <div className="mt-4 space-y-4">
      {sortedPosts.length > 0 ? (
        sortedPosts.map((post: CommunityPost) => (
          <CommunityPostCard
            key={post.id}
            post={post}
            communityAvatar={avatarUrls[post.publisherName] || photos.outdoorClub}
            avatarUrls={avatarUrls}
            isManager={effectiveManager}
            reacted={reactedPosts.includes(post.id)}
            onReact={() => toggleReaction(post.id)}
            onShare={onShare}
            onAction={onAction}
            onOpenEvent={onOpenEvent}
            onEditPost={(updates: any) => onEditCommunityPost(post.id, updates)}
            onTogglePin={() => onTogglePinCommunityPost(post.id)}
            onDeletePost={() => onDeleteCommunityPost(post.id)}
            onAddContribution={(text: string, tag?: ContributionTag) =>
              onAddContribution(post.id, text, tag, viewAsMember)
            }
            onEditContribution={(
              contributionId: string,
              text: string,
              tag?: ContributionTag,
            ) => onEditContribution(post.id, contributionId, text, tag)}
            onDeleteContribution={(
              contributionId: string,
              moderated?: boolean,
            ) => onDeleteContribution(post.id, contributionId, moderated)}
            onToggleFeatureContribution={(contributionId: string) =>
              onToggleFeatureContribution(post.id, contributionId)
            }
          />
        ))
      ) : (
        <div className="rounded-2xl bg-white p-6 text-center shadow-xs">
          <div className="text-base font-extrabold text-slate-900">
            No community posts yet
          </div>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            {effectiveManager
              ? `Publish the first official post on behalf of ${community.name} above.`
              : `Check back soon for official posts from ${community.name}.`}
          </p>
        </div>
      )}
    </div>
  )

  const joinedCommunityProfiles: Record<
    number,
    {
      coverImage: string
      coverAlt: string
      avatarImage: string
      avatarAlt: string
      friends: string[]
      friendsText: string
      upcomingEvent: {
        title: string
        image: string
        imageAlt: string
        dateLine: string
        locationLine: string
        details: string
        statsLine: string
      }
      newMembersSubtitle: string
      newMembers: string[]
      aboutText: string
      frequency: string
      activities: string
      contactEmail: string
    }
  > = {
    1: {
      coverImage: photos.outdoorCover,
      coverAlt: "A group of hikers walking together on a wooded trail",
      avatarImage: photos.outdoorClub,
      avatarAlt: "CMU Outdoor Club profile",
      friends: ["Maya Chen", "Priya Shah"],
      friendsText: "2 friends are members",
      upcomingEvent: {
        title: "Fall Hike at Ohiopyle",
        image: photos.ohiopyle,
        imageAlt: "Hikers crossing a mountain landscape",
        dateLine: "Saturday, October 24 · 8:00 AM",
        locationLine: "Meet at the Cohon University Center",
        details:
          "Transportation and trail snacks are included. Bring water, sturdy shoes, and a light rain layer.",
        statsLine: "24 going · 11 interested",
      },
      newMembersSubtitle: "Welcome to the club",
      newMembers: ["Omar Hassan", "Alex Rivera", "Sam Wilson", "Maya Chen"],
      aboutText:
        "A welcoming campus community for getting outside, learning trail skills, and exploring western Pennsylvania together.",
      frequency: "Every other Tuesday at 7:00 PM",
      activities: "Day hikes, climbing, camping, and skills workshops",
      contactEmail: "outdoors@andrew.cmu.edu",
    },
    4: {
      coverImage: photos.frickTrail,
      coverAlt: "Tree-lined trail through Frick Park in Pittsburgh",
      avatarImage: photos.coffee,
      avatarAlt: "East End Run & Coffee profile",
      friends: ["Maya Chen", "Jon Bell"],
      friendsText: "2 friends are members",
      upcomingEvent: {
        title: "Saturday 5K & Espresso Social",
        image: photos.coffee,
        imageAlt: "Pour-over coffee and pastries on a cafe counter",
        dateLine: "Saturday, May 23 · 9:00 AM",
        locationLine: "Meet at Phipps Conservatory Front Steps",
        details:
          "Conversational 5K loop through Schenley Park with multiple pace groups, followed by coffee and pastries in Squirrel Hill.",
        statsLine: "38 going · 16 interested",
      },
      newMembersSubtitle: "Recently joined neighbors",
      newMembers: ["Maya Chen", "Jon Bell", "Jordan Lee", "Sam Wilson"],
      aboutText:
        "A relaxed East End running and walking crew connecting Pittsburgh neighbors over park miles and morning coffee.",
      frequency: "Saturdays at 9:00 AM · Wednesdays at 6:00 PM",
      activities: "3–5 mile social runs, walking pace groups, and cafe meetups",
      contactEmail: "hello@eastendrun.org",
    },
  }

  const richProfile = joinedCommunityProfiles[community.id]

  if (richProfile && (status === "joined" || isManager)) {
    return (
      <div className="bg-slate-100 pb-8">
        <div className="relative h-56 overflow-hidden">
          <img
            src={richProfile.coverImage}
            className="h-full w-full object-cover"
            alt={richProfile.coverAlt}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
          <div className="absolute right-4 top-4 flex gap-2">
            <button
              className={`icon-button border border-white/20 shadow-lg backdrop-blur-xl ${
                notificationsOn
                  ? "bg-blue-600 text-white"
                  : "bg-white/90 text-slate-700"
              }`}
              onClick={() => {
                setNotificationsOn(!notificationsOn)
                onAction(
                  notificationsOn
                    ? "Community notifications muted"
                    : "Community notifications turned on",
                )
              }}
              aria-label="Toggle community notifications"
            >
              <Icon name="bell" size={19} filled={notificationsOn} />
            </button>
          </div>
          <div className="absolute bottom-4 left-5 right-5 flex items-end gap-3 text-white">
            <img
              src={richProfile.avatarImage}
              className="h-20 w-20 shrink-0 rounded-full border-4 border-white object-cover shadow-lg"
              alt={richProfile.avatarAlt}
            />
            <div className="min-w-0 pb-1">
              <div className="text-xs font-bold uppercase tracking-widest text-white/75">
                {community.affiliation}
              </div>
              <div className="mt-1 text-2xl font-extrabold leading-tight">
                {community.name}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white px-5 pb-5 pt-4">
          <p className="text-sm leading-6 text-slate-600">
            {community.description}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-500">
            <span>{community.members.toLocaleString()} members</span>
            <span>·</span>
            <span className="font-bold text-emerald-700">Member</span>
            {effectiveManager && (
              <>
                <span>·</span>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                  Community Manager
                </span>
              </>
            )}
            {isManager && viewAsMember && (
              <>
                <span>·</span>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                  Viewing as member
                </span>
              </>
            )}
          </div>
          <button
            className="mt-4 flex items-center text-left"
            onClick={() => {
              if (communityFriends[0] && onOpenFriend) {
                onOpenFriend(communityFriends[0].id)
              } else {
                onAction(`Showing your friends in ${community.name}`)
              }
            }}
          >
            {communityFriends.length > 0 && (
              <span className="mr-3 flex -space-x-2">
                {communityFriends.map((friend) => (
                  <img
                    key={friend.id}
                    src={friend.avatar}
                    className="h-8 w-8 rounded-full border-2 border-white object-cover"
                    alt={friend.name}
                  />
                ))}
              </span>
            )}
            <span className="text-xs font-semibold text-slate-500">
              {communityFriends.length > 0
                ? `${communityFriends.length} ${
                    communityFriends.length === 1
                      ? "friend is a member"
                      : "friends are members"
                  }`
                : "No friends in this group yet"}
            </span>
          </button>
          <div className="mt-4">
            <button className="secondary-button w-full" onClick={onShare}>
              <Icon name="share" size={18} />
              Share
            </button>
          </div>
          {isManager && (
            <button
              type="button"
              onClick={() => {
                const next = !viewAsMember
                setViewAsMember(next)
                onAction(
                  next
                    ? "Viewing as member (temporary preview)"
                    : "Returned to manager view",
                )
              }}
              className={`mt-2.5 flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                viewAsMember
                  ? "border-amber-300 bg-amber-50 text-amber-900"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center gap-2">
                <Icon name="eye" size={16} />
                <span>{viewAsMember ? "Viewing as member" : "View as member"}</span>
              </span>
              <span className="text-[11px] font-semibold opacity-75">
                {viewAsMember ? "Exit temporary view" : "Temporary preview"}
              </span>
            </button>
          )}
        </div>

        <div className="p-4">
          {renderManagerPublisher()}

          <div className="mt-5">
            <div className="mb-3 flex items-center justify-between px-1">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  Pinned
                </div>
                <div className="mt-1 text-lg font-extrabold">
                  Upcoming event
                </div>
              </div>
              <Icon name="bookmark" size={19} filled />
            </div>
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <img
                src={richProfile.upcomingEvent.image}
                className="h-44 w-full object-cover"
                alt={richProfile.upcomingEvent.imageAlt}
              />
              <div className="p-4">
                <div className="text-xl font-extrabold">
                  {richProfile.upcomingEvent.title}
                </div>
                <div className="mt-3 flex gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon name="calendar" size={19} />
                  </span>
                  <div>
                    <div className="text-sm font-bold">
                      {richProfile.upcomingEvent.dateLine}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {richProfile.upcomingEvent.locationLine}
                    </div>
                  </div>
                </div>
                {expandedEvent && (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                    {richProfile.upcomingEvent.details}
                  </p>
                )}
                <div className="mt-4 text-xs font-semibold text-slate-500">
                  {richProfile.upcomingEvent.statsLine}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    className="secondary-button"
                    onClick={() => setExpandedEvent(!expandedEvent)}
                  >
                    {expandedEvent ? "Hide details" : "View Event"}
                  </button>
                  <button
                    className={`secondary-button ${interested ? "active" : ""}`}
                    onClick={() => {
                      setInterested(!interested)
                      onAction(
                        interested
                          ? "Removed from interested"
                          : "Added to interested",
                      )
                    }}
                  >
                    <Icon name="heart" size={17} filled={interested} />
                    {interested ? "Interested" : "I'm interested"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 px-1">
            <div>
              <div className="text-lg font-extrabold">Community posts</div>
              <span className="text-xs font-bold text-slate-400">
                {sortedPosts.length} posts
              </span>
            </div>
            {!effectiveManager && (
              <button
                type="button"
                onClick={() => setMemberComposerOpen((open) => !open)}
                className="flex items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700"
              >
                <Icon name={memberComposerOpen ? "x" : "plus"} size={14} />
                <span>{memberComposerOpen ? "Close" : "Add post"}</span>
              </button>
            )}
          </div>

          {renderMemberComposer()}

          {renderPostsList()}

          <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-extrabold">New members</div>
                <div className="mt-1 text-xs text-slate-500">
                  {richProfile.newMembersSubtitle}
                </div>
              </div>
              <Icon name="people" size={21} />
            </div>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {richProfile.newMembers.map((name) => {
                const matched = (friendProfiles || []).find(
                  (p: FriendProfile) => p.name === name,
                )
                return (
                  <button
                    key={name}
                    className="text-center"
                    onClick={() =>
                      matched && onOpenFriend
                        ? onOpenFriend(matched.id)
                        : onAction(`Opened ${name}'s profile`)
                    }
                  >
                    <img
                      src={matched?.avatar || avatarUrls[name]}
                      className="mx-auto h-14 w-14 rounded-full object-cover"
                      alt={name}
                    />
                    <span className="mt-2 block text-xs font-bold leading-4">
                      {name}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm">
            <div className="text-lg font-extrabold">About the club</div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {richProfile.aboutText}
            </p>
            <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
              <div className="flex gap-3">
                <Icon name="calendar" size={18} />
                <div>
                  <div className="text-sm font-bold">Meeting frequency</div>
                  <div className="text-xs text-slate-500">
                    {richProfile.frequency}
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <Icon name="map" size={18} />
                <div>
                  <div className="text-sm font-bold">Typical activities</div>
                  <div className="text-xs text-slate-500">
                    {richProfile.activities}
                  </div>
                </div>
              </div>
              <button
                className="flex w-full gap-3 text-left"
                onClick={() => onAction("Organizer contact copied")}
              >
                <Icon name="person" size={18} />
                <span>
                  <span className="block text-sm font-bold">
                    Organizer contact
                  </span>
                  <span className="text-xs text-blue-600">
                    {richProfile.contactEmail}
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-slate-100 pb-8">
      <div className="bg-gradient-to-br from-blue-600 to-violet-700 px-5 pb-8 pt-8 text-white">
        <div className="text-xs font-bold uppercase tracking-widest text-white/70">
          {community.affiliation}
        </div>
        <div className="mt-2 text-3xl font-extrabold">{community.name}</div>
        <p className="mt-3 leading-6 text-white/80">{community.description}</p>
        <div className="mt-5 flex items-center justify-between text-sm">
          <span>{community.members.toLocaleString()} members</span>
          {status === "available" && !isManager ? (
            <button
              className="rounded-full bg-white px-4 py-2 font-bold text-blue-700"
              onClick={onJoin}
            >
              Request to join
            </button>
          ) : (
            <span className="rounded-full bg-white/20 px-4 py-2 font-bold">
              {isManager
                ? "Manager"
                : status === "joined"
                  ? "Member"
                  : "Approval pending"}
            </span>
          )}
        </div>
      </div>
      <div className="p-4">
        {status === "joined" || isManager ? (
          <>
            {renderManagerPublisher()}
            <div className="mt-5 flex items-center justify-between gap-3 px-1">
              <div>
                <div className="text-lg font-extrabold">Community posts</div>
                <span className="text-xs font-bold text-slate-400">
                  {sortedPosts.length} posts
                </span>
              </div>
              {!effectiveManager && (
                <button
                  type="button"
                  onClick={() => setMemberComposerOpen((open) => !open)}
                  className="flex items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700"
                >
                  <Icon name={memberComposerOpen ? "x" : "plus"} size={14} />
                  <span>{memberComposerOpen ? "Close" : "Add post"}</span>
                </button>
              )}
            </div>
            {renderMemberComposer()}
            {renderPostsList()}
          </>
        ) : (
          <EmptyState
            title={
              status === "pending" ? "Request pending" : "Members-only posts"
            }
            text={
              status === "pending"
                ? "An admin will review your request soon."
                : "Join this community to view official posts and contribute."
            }
            action={status === "pending" ? "Got it" : "Request to join"}
            onAction={onJoin}
          />
        )}
      </div>
    </div>
  )
}

function CommunityPostCard({
  post,
  communityAvatar,
  avatarUrls,
  isManager,
  reacted,
  onReact,
  onShare,
  onAction,
  onOpenEvent,
  onEditPost,
  onTogglePin,
  onDeletePost,
  onAddContribution,
  onEditContribution,
  onDeleteContribution,
  onToggleFeatureContribution,
}: any) {
  const [editingPost, setEditingPost] = useState(false)
  const [editTitle, setEditTitle] = useState(post.title)
  const [editCategory, setEditCategory] = useState(post.categoryTag)
  const [editContent, setEditContent] = useState(post.content)
  const [editPinned, setEditPinned] = useState(Boolean(post.pinned))

  const isMemberPost = post.authorRole === "Member"
  const canEditOrDelete = Boolean(isManager) || Boolean(post.isMine)

  useEffect(() => {
    if (!isManager && !post.isMine) setEditingPost(false)
  }, [isManager, post.isMine])

  const [contributing, setContributing] = useState(false)
  const [contribDraft, setContribDraft] = useState("")
  const [contribTag, setContribTag] = useState<ContributionTag>("Tip")

  const [editingContribId, setEditingContribId] = useState<string | null>(null)
  const [editingContribText, setEditingContribText] = useState("")
  const [editingContribTag, setEditingContribTag] =
    useState<ContributionTag>("Tip")

  const savePostEdit = () => {
    if (!editTitle.trim() || !editContent.trim()) return
    onEditPost({
      title: editTitle,
      categoryTag: editCategory,
      content: editContent,
      pinned: isManager ? editPinned : false,
    })
    setEditingPost(false)
  }

  const submitContribution = () => {
    if (!contribDraft.trim()) return
    onAddContribution(contribDraft, contribTag)
    setContribDraft("")
    setContributing(false)
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-blue-100/90 bg-white shadow-sm">
      {/* Community Post Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <CommunityPostHeader
            avatar={
              isMemberPost
                ? avatarUrls[post.publisherName] || avatarUrls["You"]
                : communityAvatar
            }
            name={post.publisherName}
            role={isMemberPost ? "Community Member" : "Official Community Post"}
            time={`${post.createdAt}${post.edited ? " · Edited" : ""}`}
            verified={!isMemberPost}
          />
          {canEditOrDelete && !editingPost && (
            <div className="flex shrink-0 items-center gap-1">
              {isManager && (
                <button
                  type="button"
                  onClick={onTogglePin}
                  className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                    post.pinned
                      ? "bg-blue-50 text-blue-600"
                      : "bg-slate-100 text-slate-600"
                  }`}
                  aria-label="Pin post"
                >
                  {post.pinned ? "Pinned" : "Pin"}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditTitle(post.title)
                  setEditCategory(post.categoryTag)
                  setEditContent(post.content)
                  setEditPinned(Boolean(post.pinned))
                  setEditingPost(true)
                }}
                className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-200"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={onDeletePost}
                className="rounded-lg bg-red-50 px-2 py-1 text-[11px] font-bold text-red-600 hover:bg-red-100"
                aria-label="Delete community post"
              >
                Delete
              </button>
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-extrabold text-blue-700">
            {post.categoryTag}
          </span>
          {post.pinned && (
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-extrabold text-amber-700">
              Pinned
            </span>
          )}
        </div>

        {editingPost ? (
          <div className="mt-3 space-y-2.5 rounded-xl border border-blue-200 bg-blue-50/40 p-3">
            <input
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-900 outline-none focus:border-blue-500"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
            />
            <div className="flex flex-wrap gap-1.5">
              {(isMemberPost
                ? ["Discussion", "Question", "Tip", "Update"]
                : ["Announcement", "Trip update", "Trail guide", "Discussion"]
              ).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setEditCategory(tag)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    editCategory === tag
                      ? "bg-blue-600 text-white"
                      : "bg-white text-slate-600"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
            <textarea
              className="min-h-20 w-full resize-none rounded-lg border border-slate-200 bg-white p-2.5 text-sm text-slate-800 outline-none focus:border-blue-500"
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
            />
            <div className="flex items-center justify-between pt-1">
              {isManager ? (
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                  <input
                    type="checkbox"
                    checked={editPinned}
                    onChange={(e) => setEditPinned(e.target.checked)}
                    className="h-4 w-4 accent-blue-600"
                  />
                  Pinned
                </label>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPost(false)}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={savePostEdit}
                  className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-2.5 rounded-2xl bg-blue-50/70 p-3.5">
            <div className="text-[16px] font-extrabold leading-snug text-slate-950">
              {post.title}
            </div>
            <p className="mt-1.5 text-sm leading-6 text-slate-700">
              {post.content}
            </p>
          </div>
        )}

        {post.images && post.images.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-1 overflow-hidden rounded-2xl">
            {post.images.map((image: string, index: number) => (
              <button
                key={image}
                type="button"
                className="h-32 overflow-hidden"
                onClick={() => onAction(`Opened hike photo ${index + 1}`)}
              >
                <img
                  src={image}
                  className="h-full w-full object-cover"
                  alt={`Community post photo ${index + 1}`}
                />
              </button>
            ))}
          </div>
        )}

        {post.eventRef && (
          <button
            type="button"
            className="mt-3 block w-full overflow-hidden rounded-2xl border border-slate-200 text-left hover:border-blue-300 transition"
            onClick={() =>
              onOpenEvent
                ? onOpenEvent(post.eventRef)
                : onAction(`Opened ${post.eventRef.title}`)
            }
          >
            <img
              src={post.eventRef.image}
              className="h-36 w-full object-cover"
              alt={post.eventRef.title}
            />
            <span className="block p-3">
              <span className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  {post.eventRef.date}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    post.eventRef.visibility === "community"
                      ? "bg-indigo-50 text-indigo-700"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {post.eventRef.visibility === "community"
                    ? "Community only"
                    : "Public event"}
                </span>
              </span>
              <span className="mt-1 block font-extrabold">
                {post.eventRef.title}
              </span>
              <span className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <Icon name="pin" size={13} />
                {post.eventRef.location}
              </span>
            </span>
          </button>
        )}

        <CommunityActions
          id={post.id}
          reactions={post.reactions}
          comments={post.contributions.length}
          reacted={reacted}
          onReact={onReact}
          onComment={() => setContributing((v) => !v)}
          onShare={onShare}
          commentLabel="Contribute"
        />
      </div>

      {/* Nested User Contributions */}
      <div className="border-t border-slate-100 bg-slate-50/90 px-4 py-3.5">
        <div className="flex items-center justify-between">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
            Member Contributions ({post.contributions.length})
          </div>
          {!contributing && (
            <button
              type="button"
              onClick={() => setContributing(true)}
              className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-blue-600 shadow-xs hover:bg-blue-50"
            >
              <Icon name="plus" size={12} />
              Contribute
            </button>
          )}
        </div>

        {post.contributions.length > 0 && (
          <div className="mt-2.5 space-y-2.5 border-l-2 border-slate-200 pl-3">
            {post.contributions.map((item: UserContribution) => {
              const isEditingThis = editingContribId === item.id
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border bg-white p-3 ${
                    item.featured
                      ? "border-amber-200 bg-amber-50/30"
                      : "border-slate-200/70"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      {avatarUrls[item.author] ? (
                        <img
                          src={avatarUrls[item.author]}
                          className="h-7 w-7 shrink-0 rounded-full object-cover"
                          alt={item.author}
                        />
                      ) : (
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-violet-500 text-[10px] font-bold text-white">
                          {item.author
                            .split(" ")
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-xs font-bold text-slate-900">
                            {item.author}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            {item.isMine ? "You · " : ""}
                            {item.authorRole}
                          </span>
                          {item.tag && (
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                              {item.tag}
                            </span>
                          )}
                          {item.featured && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              Featured
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {item.createdAt}
                          {item.edited ? " · Edited" : ""}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {item.isMine && !isEditingThis && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingContribId(item.id)
                              setEditingContribText(item.text)
                              setEditingContribTag(item.tag || "Tip")
                            }}
                            className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-200"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteContribution(item.id, false)}
                            className="rounded-md bg-red-50 px-2 py-1 text-[10px] font-bold text-red-600 hover:bg-red-100"
                          >
                            Remove
                          </button>
                        </>
                      )}
                      {isManager && !item.isMine && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              onToggleFeatureContribution(item.id)
                            }
                            className={`rounded-md px-2 py-1 text-[10px] font-bold ${
                              item.featured
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {item.featured ? "Featured" : "Feature"}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteContribution(item.id, true)}
                            className="rounded-md bg-red-50 px-2 py-1 text-[10px] font-bold text-red-600 hover:bg-red-100"
                            title="Moderate contribution"
                          >
                            Moderate
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {isEditingThis ? (
                    <div className="mt-2.5 space-y-2">
                      <div className="flex flex-wrap gap-1">
                        {(
                          ["Tip", "Question", "Update", "Photo"] as ContributionTag[]
                        ).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setEditingContribTag(tag)}
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              editingContribTag === tag
                                ? "bg-blue-600 text-white"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                      <textarea
                        className="min-h-16 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs text-slate-800 outline-none focus:border-blue-500"
                        value={editingContribText}
                        onChange={(e) => setEditingContribText(e.target.value)}
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingContribId(null)}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onEditContribution(
                              item.id,
                              editingContribText,
                              editingContribTag,
                            )
                            setEditingContribId(null)
                          }}
                          className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs leading-5 text-slate-700">
                      {item.text}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {contributing ? (
          <div className="mt-3 rounded-xl border border-blue-200 bg-white p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["Tip", "Question", "Update", "Photo"] as ContributionTag[]).map(
                (tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setContribTag(tag)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      contribTag === tag
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tag}
                  </button>
                ),
              )}
            </div>
            <textarea
              className="mt-2 min-h-16 w-full resize-none bg-transparent text-xs leading-5 text-slate-800 outline-none"
              value={contribDraft}
              onChange={(e) => setContribDraft(e.target.value)}
              placeholder={`Add your contribution to "${post.title}"…`}
              autoFocus
            />
            <div className="mt-2 flex items-center justify-end gap-2 border-t border-slate-100 pt-2">
              <button
                type="button"
                onClick={() => {
                  setContributing(false)
                  setContribDraft("")
                }}
                className="rounded-lg px-3 py-1.5 text-xs font-bold text-slate-500"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!contribDraft.trim()}
                onClick={submitContribution}
                className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-40"
              >
                Post contribution
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setContributing(true)}
            className="mt-2.5 flex w-full items-center gap-2.5 rounded-xl border border-dashed border-slate-300 bg-white/80 px-3 py-2 text-left text-xs text-slate-400 hover:border-blue-300 hover:text-slate-600 transition"
          >
            <img
              src={avatarUrls.You}
              className="h-6 w-6 rounded-full object-cover"
              alt="Your avatar"
            />
            <span>Contribute a tip, question, or update to this post…</span>
          </button>
        )}
      </div>
    </article>
  )
}

function CommunityPostHeader({
  avatar,
  name,
  role,
  time,
  verified = false,
}: any) {
  return (
    <div className="flex items-center gap-3">
      <img
        src={avatar}
        className="h-10 w-10 rounded-full object-cover"
        alt={`${name} profile`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-sm font-bold">
          <span className="truncate">{name}</span>
          {verified && (
            <span className="verified">
              <Icon name="check" size={9} />
            </span>
          )}
        </div>
        <div className="mt-0.5 text-xs text-slate-400">
          {role} · {time}
        </div>
      </div>
    </div>
  )
}

function CommunityActions({
  id,
  reactions,
  comments,
  reacted,
  onReact,
  onComment,
  onShare,
  commentLabel = "Comment",
}: any) {
  return (
    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
      <button
        className={`flex items-center gap-1.5 text-xs font-bold ${
          reacted ? "text-blue-600" : "text-slate-500"
        }`}
        onClick={() => onReact(id)}
      >
        <Icon name="heart" size={16} filled={reacted} />
        {reactions + (reacted ? 1 : 0)}
      </button>
      <button
        className="flex items-center gap-1.5 text-xs font-bold text-slate-500"
        onClick={onComment}
      >
        <Icon name="comment" size={16} />
        {commentLabel} · {comments}
      </button>
      <button
        className="flex items-center gap-1.5 text-xs font-bold text-slate-500"
        onClick={onShare}
      >
        <Icon name="share" size={15} />
        Share
      </button>
    </div>
  )
}

function OrganizerView({ name, events, isVerified, onOpen, onCreate }: any) {
  const list = events.length ? events : initialEvents.slice(0, 2)
  const showVerified =
    typeof isVerified === "boolean"
      ? isVerified
      : list.some((event: EventItem) => event.verified)
  return (
    <div>
      <div className="relative h-40 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700">
        <div className="absolute bottom-[-36px] left-5 grid h-20 w-20 place-items-center rounded-[22px] border-4 border-white bg-slate-950 text-2xl font-extrabold text-white">
          {name[0]}
        </div>
      </div>
      <div className="bg-white px-5 pb-6 pt-12">
        <div className="flex items-center gap-2 text-2xl font-extrabold">
          {name}
          {showVerified && (
            <span className="verified h-5 w-5" title="Verified organization">
              <Icon name="check" size={11} />
            </span>
          )}
        </div>
        <div className="mt-1 text-sm font-semibold text-slate-500">
          Carnegie Mellon University
        </div>
        <p className="mt-4 leading-6 text-slate-600">
          Creating welcoming events that bring the campus and Pittsburgh
          communities together.
        </p>
        <button
          className="primary-button mt-5 flex items-center justify-center gap-2"
          onClick={onCreate}
        >
          <Icon name="plus" size={19} />
          Create Event
        </button>
      </div>
      <div className="p-4">
        <div className="section-title">Upcoming events</div>
        <div className="mt-3 space-y-3">
          {list.map((event: EventItem) => (
            <button
              className="flex w-full gap-3 rounded-2xl bg-white p-3 text-left"
              onClick={() => onOpen(event.id)}
              key={event.id}
            >
              <img
                src={event.image}
                className="h-20 w-20 rounded-xl object-cover"
                alt=""
              />
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{event.title}</span>
                <span className="mt-1 block text-xs font-bold text-blue-600">
                  {event.date} · {event.time}
                </span>
                <span className="mt-1 block truncate text-xs text-slate-500">
                  {event.location}
                </span>
              </span>
              <Icon name="chevron" size={18} />
            </button>
          ))}
        </div>
        <div className="section-title mt-8">Past events</div>
        <div className="mt-3 rounded-2xl bg-white p-5 text-sm text-slate-500">
          Spring Community Meetup · 128 attended
        </div>
      </div>
    </div>
  )
}

function CreateEventSheet({
  initialEvent,
  onClose,
  onPublish,
  onSaveDraft,
  organizer,
  defaultAffiliation = "Carnegie Mellon University",
  communityMode = false,
  communityName = "Community",
  vendorMode = false,
  verificationStatus = "unverified",
  onOpenVerify,
}: any) {
  const [form, setForm] = useState({
    title: initialEvent?.title || "",
    description: initialEvent?.description || "",
    date: initialEvent?.date || "",
    time: initialEvent?.time || "",
    address: initialEvent?.location || "",
    category:
      initialEvent?.tags?.[0] || (communityMode ? "Outdoors" : "Technology"),
    affiliation: initialEvent?.affiliation || defaultAffiliation,
    image: initialEvent?.image || (communityMode ? photos.ohiopyle : photos.city),
    visibility: (initialEvent?.visibility || "public") as "public" | "community",
  })
  const [errors, setErrors] = useState<string[]>([])
  const buildEventPayload = (): EventItem => ({
    id: initialEvent?.id || Date.now(),
    title: form.title,
    description: form.description,
    date: form.date,
    time: form.time,
    location: form.address,
    distance: initialEvent?.distance ?? 0.5,
    tags: [form.category],
    organizer: initialEvent?.organizer || organizer,
    affiliation: form.affiliation,
    verified: vendorMode ? verificationStatus === "verified" : true,
    image: form.image,
    friends: initialEvent?.friends || [],
    visibility: form.visibility,
  })
  const validate = () => {
    const missing = ["title", "description", "date", "time", "address"].filter(
      (key) => !form[key as keyof typeof form],
    )
    setErrors(missing)
    return missing.length === 0
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    onPublish(buildEventPayload())
  }
  const isVerifiedVendor = verificationStatus === "verified"
  return (
    <Sheet
      title={
        initialEvent
          ? initialEvent.status === "draft"
            ? "Edit Event Draft"
            : "Edit Event"
          : communityMode
            ? `Create ${communityName} Event`
            : "Create Event"
      }
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        {vendorMode && !communityMode && !isVerifiedVendor && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-5 text-amber-950">
            <div className="flex items-center justify-between gap-2">
              <span className="font-extrabold uppercase tracking-wider text-amber-800">
                Verification Required for Public Events
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-amber-800">
                {verificationStatus === "pending"
                  ? "Pending"
                  : verificationStatus === "rejected"
                    ? "Rejected"
                    : "Unverified"}
              </span>
            </div>
            <p className="mt-1 text-amber-900/80">
              You can save private event drafts right now. Only verified
              organizations can publish public events or promote them.
            </p>
            {onOpenVerify && (
              <button
                type="button"
                onClick={onOpenVerify}
                className="mt-2 rounded-lg bg-amber-900 px-3 py-1.5 text-[11px] font-bold text-white"
              >
                Verify Organization
              </button>
            )}
          </div>
        )}
        <label className="form-field">
          <span>Event image</span>
          <button
            type="button"
            className="relative h-40 overflow-hidden rounded-2xl"
            onClick={() =>
              setForm({
                ...form,
                image:
                  form.image === photos.city ? photos.concert : photos.city,
              })
            }
          >
            <img
              src={form.image}
              className="h-full w-full object-cover"
              alt="Event preview"
            />
            <span className="absolute bottom-3 right-3 rounded-full bg-white px-3 py-2 text-xs font-bold">
              Change image
            </span>
          </button>
        </label>
        <FormInput
          label="Title"
          value={form.title}
          error={errors.includes("title")}
          onChange={(value: string) => setForm({ ...form, title: value })}
        />
        <label className="form-field">
          <span>Description</span>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={errors.includes("description") ? "error" : ""}
            placeholder="Tell people what to expect"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <FormInput
            label="Date"
            type="date"
            value={form.date}
            error={errors.includes("date")}
            onChange={(value: string) => setForm({ ...form, date: value })}
          />
          <FormInput
            label="Time"
            type="time"
            value={form.time}
            error={errors.includes("time")}
            onChange={(value: string) => setForm({ ...form, time: value })}
          />
        </div>
        <FormInput
          label="Address"
          value={form.address}
          error={errors.includes("address")}
          onChange={(value: string) => setForm({ ...form, address: value })}
        />
        <label className="form-field">
          <span>Category</span>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {interests.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <FormInput
          label="Organization affiliation"
          value={form.affiliation}
          onChange={(value: string) => setForm({ ...form, affiliation: value })}
        />
        {communityMode && (
          <div>
            <div className="field-label">Visibility</div>
            <div className="segmented">
              <button
                type="button"
                className={form.visibility === "public" ? "active" : ""}
                onClick={() => setForm({ ...form, visibility: "public" })}
              >
                Public
              </button>
              <button
                type="button"
                className={form.visibility === "community" ? "active" : ""}
                onClick={() => setForm({ ...form, visibility: "community" })}
              >
                Community only
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {form.visibility === "community"
                ? `Private to ${communityName} members only — hidden from the public feed and map.`
                : "Visible to everyone on the public Events feed, Map, and this community."}
            </p>
          </div>
        )}
        {errors.length > 0 && (
          <div className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
            Please complete all required fields.
          </div>
        )}
        {vendorMode && !communityMode && onSaveDraft ? (
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                if (!validate()) return
                onSaveDraft(buildEventPayload())
              }}
              className={
                isVerifiedVendor ? "secondary-button w-full" : "primary-button"
              }
            >
              Save as draft
            </button>
            <button
              className={
                isVerifiedVendor
                  ? "primary-button"
                  : "secondary-button w-full text-slate-500"
              }
              type="submit"
            >
              {isVerifiedVendor
                ? initialEvent && initialEvent.status !== "draft"
                  ? "Save changes"
                  : "Publish public event"
                : "Publish public event (Verified only)"}
            </button>
          </div>
        ) : (
          <button className="primary-button" type="submit">
            {initialEvent
              ? "Save changes"
              : communityMode
                ? "Create & add to post"
                : "Publish event"}
          </button>
        )}
      </form>
    </Sheet>
  )
}

function LinkEventSheet({
  events,
  savedIds,
  selectedInterests,
  communityName,
  initialSelectedId,
  onClose,
  onConfirm,
}: {
  events: EventItem[]
  savedIds: number[]
  selectedInterests: string[]
  communityName: string
  initialSelectedId: number | null
  onClose: () => void
  onConfirm: (event: EventItem) => void
}) {
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState<number | null>(initialSelectedId)

  const q = query.trim().toLowerCase()
  const matches = (event: EventItem) =>
    !q ||
    `${event.title} ${event.location} ${event.organizer} ${event.tags.join(" ")}`
      .toLowerCase()
      .includes(q)

  const savedEvents = events.filter(
    (event) => savedIds.includes(event.id) && matches(event),
  )

  const suggestedEvents = events
    .filter((event) => !savedIds.includes(event.id) && matches(event))
    .sort((a, b) => {
      const aMatch = a.tags.some(
        (tag) => selectedInterests.includes(tag) || tag === "Outdoors",
      )
      const bMatch = b.tags.some(
        (tag) => selectedInterests.includes(tag) || tag === "Outdoors",
      )
      return Number(bMatch) - Number(aMatch)
    })

  const chosen = events.find((ev) => ev.id === selectedId) || null

  const renderEventOption = (event: EventItem, badge?: string) => {
    const isSelected = selectedId === event.id
    return (
      <button
        key={event.id}
        type="button"
        onClick={() => setSelectedId(event.id)}
        className={`flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition ${
          isSelected
            ? "border-blue-600 bg-blue-50/70"
            : "border-slate-200 bg-white hover:border-slate-300"
        }`}
      >
        <img
          src={event.image}
          alt={event.title}
          className="h-14 w-14 shrink-0 rounded-xl object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
              {event.date} · {event.time}
            </span>
            {badge && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                {badge}
              </span>
            )}
          </div>
          <div className="truncate text-sm font-extrabold text-slate-950">
            {event.title}
          </div>
          <div className="mt-0.5 truncate text-xs text-slate-500">
            {event.location}
          </div>
        </div>
        <span
          className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${
            isSelected
              ? "border-blue-600 bg-blue-600 text-white"
              : "border-slate-300 bg-white"
          }`}
        >
          {isSelected && <Icon name="check" size={13} />}
        </span>
      </button>
    )
  }

  return (
    <Sheet title={`Link Event to ${communityName}`} onClose={onClose}>
      <div className="search-field mb-4">
        <Icon name="search" size={18} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search events by title, place, or organizer…"
          autoFocus
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="text-slate-400 hover:text-slate-600"
            aria-label="Clear search"
          >
            <Icon name="x" size={16} />
          </button>
        )}
      </div>

      <div className="space-y-5">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Your saved events
            </span>
            <span className="text-xs font-bold text-slate-400">
              {savedEvents.length}
            </span>
          </div>
          {savedEvents.length > 0 ? (
            <div className="space-y-2">
              {savedEvents.map((event) => renderEventOption(event, "Saved"))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
              {query
                ? "No saved events match your search."
                : "No saved events yet."}
            </div>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Suggested events for you
            </span>
            <span className="text-xs font-bold text-slate-400">
              {suggestedEvents.length}
            </span>
          </div>
          {suggestedEvents.length > 0 ? (
            <div className="space-y-2">
              {suggestedEvents.map((event) =>
                renderEventOption(event, event.tags[0]),
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
              No suggested events match your search.
            </div>
          )}
        </div>
      </div>

      <div className="sticky bottom-0 mt-5 border-t border-slate-100 bg-white pt-3">
        <button
          type="button"
          className="primary-button disabled:opacity-40"
          disabled={!chosen}
          onClick={() => chosen && onConfirm(chosen)}
        >
          {chosen ? `Add "${chosen.title}" to post` : "Select an event to add"}
        </button>
      </div>
    </Sheet>
  )
}
function FormInput({ label, value, onChange, error, type = "text" }: any) {
  return (
    <label className="form-field">
      <span>{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={error ? "error" : ""}
        placeholder={label}
      />
    </label>
  )
}

function FriendProfileView({
  profile,
  status,
  communities: allCommunities,
  communityStates,
  events: allEvents,
  userSavedEventIds,
  onOpenCommunity,
  onOpenEvent,
  onSendRequest,
  onCancelRequest,
  onAcceptRequest,
  onDeclineRequest,
  onRemoveFriend,
}: {
  profile: FriendProfile
  status: FriendStatus
  communities: typeof communities
  communityStates: Record<number, string>
  events: EventItem[]
  userSavedEventIds: number[]
  onOpenCommunity: (id: number) => void
  onOpenEvent: (id: number) => void
  onSendRequest: (profile: FriendProfile) => void
  onCancelRequest: (profile: FriendProfile) => void
  onAcceptRequest: (profile: FriendProfile) => void
  onDeclineRequest: (profile: FriendProfile) => void
  onRemoveFriend: (profile: FriendProfile) => void
}) {
  const sharedGroups = allCommunities.filter(
    (c) =>
      communityStates[c.id] === "joined" && profile.groupIds.includes(c.id),
  )
  const mutuallySaved = allEvents.filter(
    (ev) =>
      userSavedEventIds.includes(ev.id) &&
      profile.savedEventIds.includes(ev.id),
  )

  return (
    <div className="px-4 pb-10 pt-5">
      <div className="rounded-[24px] bg-white p-5 text-center shadow-sm">
        <img
          src={profile.avatar}
          alt={profile.name}
          className="mx-auto h-20 w-20 rounded-full object-cover ring-4 ring-blue-50"
        />
        <div className="mt-3 text-xl font-extrabold text-slate-950">
          {profile.name}
        </div>
        <div className="mt-0.5 text-xs font-semibold text-slate-400">
          {profile.handle} · {profile.neighborhood}, Pittsburgh
        </div>
        <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-slate-600">
          {profile.bio}
        </p>

        <div className="mt-5 grid grid-cols-3 divide-x divide-slate-200 rounded-2xl bg-slate-50 py-3.5 text-center">
          <Stat value={profile.stats.events} label="Events" />
          <Stat value={profile.groupIds.length} label="Groups" />
          <Stat value={profile.stats.mutualFriends} label="Mutual friends" />
        </div>

        <div className="mt-5 flex gap-2">
          {status === "friend" && (
            <>
              <div className="flex flex-1 items-center justify-center gap-1.5 rounded-[15px] bg-emerald-50 py-3 text-sm font-extrabold text-emerald-700">
                <Icon name="check" size={16} />
                Friends
              </div>
              <button
                type="button"
                onClick={() => onRemoveFriend(profile)}
                className="rounded-[15px] bg-slate-100 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-200"
              >
                Remove
              </button>
            </>
          )}
          {status === "pending" && (
            <button
              type="button"
              onClick={() => onCancelRequest(profile)}
              className="secondary-button w-full"
            >
              Request sent · Tap to cancel
            </button>
          )}
          {status === "incoming" && (
            <>
              <button
                type="button"
                onClick={() => onAcceptRequest(profile)}
                className="primary-button flex-1"
              >
                Accept friend request
              </button>
              <button
                type="button"
                onClick={() => onDeclineRequest(profile)}
                className="rounded-[15px] bg-slate-100 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-200"
              >
                Ignore
              </button>
            </>
          )}
          {status === "suggested" && (
            <button
              type="button"
              onClick={() => onSendRequest(profile)}
              className="primary-button flex items-center justify-center gap-2"
            >
              <Icon name="plus" size={17} />
              Add friend
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="font-extrabold text-slate-950">
            Same groups you&apos;re in
          </div>
          <span className="text-xs font-bold text-slate-400">
            {sharedGroups.length}
          </span>
        </div>
        {sharedGroups.length > 0 ? (
          <div className="mt-3 space-y-2">
            {sharedGroups.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => onOpenCommunity(group.id)}
                className="flex w-full items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-left transition hover:bg-slate-100"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-slate-900">
                    {group.name}
                  </div>
                  <div className="truncate text-xs text-slate-500">
                    {group.affiliation} · {group.members.toLocaleString()}{" "}
                    members
                  </div>
                </div>
                <Icon name="chevron" size={16} />
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            No groups in common yet.
          </p>
        )}
      </div>

      <div className="mt-4 rounded-2xl bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="font-extrabold text-slate-950">Mutually saved</div>
          <span className="text-xs font-bold text-slate-400">
            {mutuallySaved.length}
          </span>
        </div>
        {mutuallySaved.length > 0 ? (
          <div className="mt-3 space-y-2.5">
            {mutuallySaved.map((event) => (
              <button
                key={event.id}
                type="button"
                onClick={() => onOpenEvent(event.id)}
                className="flex w-full items-center gap-3 rounded-xl bg-slate-50 p-2 text-left transition hover:bg-slate-100"
              >
                <img
                  src={event.image}
                  alt=""
                  className="h-14 w-14 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-slate-900">
                    {event.title}
                  </div>
                  <div className="mt-0.5 truncate text-xs font-semibold text-blue-600">
                    {event.date} · {event.time}
                  </div>
                  <div className="truncate text-xs text-slate-500">
                    {event.location}
                  </div>
                </div>
                <Icon name="chevron" size={16} />
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            No mutually saved events yet. Save more events to see overlaps
            here.
          </p>
        )}
      </div>

      <div className="mt-4 rounded-2xl bg-white p-4 shadow-xs">
        <div className="font-extrabold text-slate-950">Interests</div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {profile.interests.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function BusinessDetails({
  business,
  saved,
  registered,
  onSave,
  onRegister,
  onShare,
}: any) {
  return (
    <div className="bg-white pb-10">
      <img src={business.image} className="h-64 w-full object-cover" alt="" />
      <div className="px-5 pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-extrabold text-blue-700">
            {business.category}
          </span>
          {business.registrationRequired && (
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-amber-800">
              Registration required
            </span>
          )}
        </div>
        <div className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-950">
          {business.postTitle || business.name}
        </div>
        <div className="mt-1.5 text-sm font-bold text-slate-700">
          Hosted at {business.name}
        </div>
        <div className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">
          <Icon name="calendar" size={15} />
          <span>{business.postDate}</span>
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
          <Icon name="pin" size={15} />
          <span>
            {business.distance} mi · {business.address}
          </span>
        </div>

        <p className="mt-5 text-sm leading-6 text-slate-600">
          {business.description}
        </p>

        {business.registrationRequired && (
          <button
            type="button"
            onClick={onRegister}
            className={`mt-5 flex w-full items-center justify-center gap-2 rounded-[15px] py-3.5 text-sm font-extrabold transition ${
              registered
                ? "bg-emerald-50 text-emerald-700"
                : "bg-blue-600 text-white shadow-sm hover:bg-blue-700"
            }`}
          >
            {registered ? (
              <>
                <Icon name="check" size={16} />
                Registered
              </>
            ) : (
              "Register to attend"
            )}
          </button>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            className={`secondary-button ${saved ? "active" : ""}`}
            onClick={onSave}
          >
            <Icon name="bookmark" size={19} filled={saved} />
            {saved ? "Saved" : "Save"}
          </button>
          <button className="secondary-button" onClick={onShare}>
            <Icon name="share" size={18} />
            Share
          </button>
        </div>
      </div>
    </div>
  )
}

function VerifyOrganizationSheet({
  vendorName,
  orgCategory,
  contactEmail,
  website,
  verification,
  apiCall,
  onVerificationChange,
  onToast,
  onClose,
}: any) {
  return (
    <Sheet title="Verify Organization" onClose={onClose}>
      <VerifyOrganizationPanel
        vendorName={vendorName}
        orgCategory={orgCategory}
        contactEmail={contactEmail}
        website={website}
        verification={verification}
        apiCall={apiCall}
        onVerificationChange={onVerificationChange}
        onToast={onToast}
        onSubmitted={onClose}
      />
    </Sheet>
  )
}

function VerifyOrganizationPanel({
  vendorName,
  orgCategory,
  contactEmail,
  website,
  verification,
  apiCall,
  onVerificationChange,
  onToast,
  onSubmitted,
}: any) {
  const [method, setMethod] = useState<VerificationMethod>(
    orgCategory === "University Organization" ? "university" : "email",
  )
  const [email, setEmail] = useState(contactEmail || "")
  const [otpInput, setOtpInput] = useState("")
  const [demoCodePreview, setDemoCodePreview] = useState<{
    code: string
    token: string
    expiresAt: number
  } | null>(null)

  const [universityName, setUniversityName] = useState(
    "Carnegie Mellon University",
  )
  const [officerRole, setOfficerRole] = useState("")
  const [documentName, setDocumentName] = useState("")
  const [authorizationNote, setAuthorizationNote] = useState("")

  const [proofUrl, setProofUrl] = useState(website || "")
  const [contactInfo, setContactInfo] = useState("")
  const [explanation, setExplanation] = useState("")

  const [rejectReasonInput, setRejectReasonInput] = useState(
    "Authorization document did not show an official officer or advisor signature.",
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const status: VerificationStatus = verification?.status || "unverified"

  const statusMeta: Record<
    VerificationStatus,
    { label: string; pillClass: string; summary: string }
  > = {
    unverified: {
      label: "Unverified",
      pillClass: "bg-slate-100 text-slate-700",
      summary:
        "You can browse, edit your profile privately, and save drafts. Public publishing, promotion, and verified badges are locked.",
    },
    pending: {
      label: "Pending Review",
      pillClass: "bg-amber-100 text-amber-800",
      summary:
        "Evidence submitted and awaiting review. You can keep saving drafts while review is pending.",
    },
    verified: {
      label: "Verified Organization",
      pillClass: "bg-emerald-100 text-emerald-800",
      summary:
        "Verified organizations can publish public events, promote events, and display a verified badge.",
    },
    rejected: {
      label: "Rejected",
      pillClass: "bg-red-100 text-red-700",
      summary:
        "Verification was not approved. Review the reason below and resubmit updated evidence.",
    },
  }

  const requestEmailCode = async () => {
    setError("")
    setBusy(true)
    try {
      const data = await apiCall("/api/vendor/verify/email/request", {
        method: "POST",
        body: JSON.stringify({ email }),
      })
      setDemoCodePreview({
        code: data.demoCode,
        token: data.demoToken,
        expiresAt: data.expiresAt,
      })
      onToast("Demo verification code generated (expires in 5 min)")
    } catch (err: any) {
      setError(err.message || "Could not generate code")
    } finally {
      setBusy(false)
    }
  }

  const confirmEmailVerification = async (payload: {
    code?: string
    token?: string
  }) => {
    setError("")
    setBusy(true)
    try {
      const data = await apiCall("/api/vendor/verify/email/confirm", {
        method: "POST",
        body: JSON.stringify(payload),
      })
      onVerificationChange(data.verification)
      setDemoCodePreview(null)
      setOtpInput("")
      onToast("Organization verified via one-time code")
      onSubmitted?.()
    } catch (err: any) {
      setError(err.message || "Invalid or expired code")
    } finally {
      setBusy(false)
    }
  }

  const submitUniversityEvidence = async () => {
    setError("")
    setBusy(true)
    try {
      const data = await apiCall("/api/vendor/verify/university", {
        method: "POST",
        body: JSON.stringify({
          universityName,
          officerRole,
          documentName,
          authorizationNote,
        }),
      })
      onVerificationChange(data.verification)
      onToast("Submitted for review (status: Pending)")
      onSubmitted?.()
    } catch (err: any) {
      setError(err.message || "Please complete required fields")
    } finally {
      setBusy(false)
    }
  }

  const submitManualReview = async () => {
    setError("")
    setBusy(true)
    try {
      const data = await apiCall("/api/vendor/verify/manual", {
        method: "POST",
        body: JSON.stringify({
          proofUrl,
          contactInfo,
          explanation,
        }),
      })
      onVerificationChange(data.verification)
      onToast("Manual review requested (status: Pending)")
      onSubmitted?.()
    } catch (err: any) {
      setError(err.message || "Please complete required fields")
    } finally {
      setBusy(false)
    }
  }

  const runDemoReview = async (
    decision: "approve" | "reject" | "reset",
    reason?: string,
  ) => {
    setError("")
    setBusy(true)
    try {
      const data = await apiCall("/api/vendor/demo-review", {
        method: "POST",
        body: JSON.stringify({ decision, reason }),
      })
      onVerificationChange(data.verification)
      onToast(
        decision === "approve"
          ? "Demo review: Verified"
          : decision === "reject"
            ? "Demo review: Rejected"
            : "Demo: Reset to Unverified",
      )
    } catch (err: any) {
      setError(err.message || "Demo action failed")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
            <Icon name="shield" size={15} />
            <span>{vendorName || "Organization"}</span>
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${statusMeta[status].pillClass}`}
          >
            {statusMeta[status].label}
          </span>
        </div>
        <p className="mt-2 text-xs leading-5 text-slate-600">
          {statusMeta[status].summary}
        </p>
        <p className="mt-1.5 text-[11px] leading-4 text-slate-500">
          Why we verify: Verification prevents unauthorized accounts from
          publishing or promoting events on behalf of local organizations.
        </p>
        {status === "rejected" && verification.rejectionReason && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            <div className="font-extrabold">Rejection reason</div>
            <div className="mt-0.5 leading-5">
              {verification.rejectionReason}
            </div>
          </div>
        )}
        {status === "pending" && verification.evidenceSummary && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <div className="font-extrabold">Submitted evidence</div>
            <div className="mt-0.5 leading-5">
              {verification.evidenceSummary}
            </div>
          </div>
        )}
      </div>

      {status === "pending" && (
        <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/60 p-3.5">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
            Demo Behavior · Moderator Review Simulation
          </div>
          <p className="mt-1 text-xs leading-5 text-amber-900/80">
            Uploads and manual requests are never auto-approved. Use these demo
            controls to test approval or rejection on the backend:
          </p>
          <input
            className="mt-2.5 w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none"
            value={rejectReasonInput}
            onChange={(e) => setRejectReasonInput(e.target.value)}
            placeholder="Rejection reason for demo…"
          />
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => runDemoReview("approve")}
              className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white"
            >
              Approve (Demo)
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => runDemoReview("reject", rejectReasonInput)}
              className="rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white"
            >
              Reject (Demo)
            </button>
          </div>
        </div>
      )}

      {status !== "verified" && (
        <>
          <div>
            <div className="field-label">Choose verification method</div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "email" as VerificationMethod, label: "Org Email" },
                {
                  id: "university" as VerificationMethod,
                  label: "University",
                },
                { id: "manual" as VerificationMethod, label: "Manual Review" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMethod(tab.id)
                    setError("")
                  }}
                  className={`rounded-xl border px-2.5 py-2.5 text-xs font-bold transition ${
                    method === tab.id
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-600"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {method === "email" && (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-bold text-slate-800">
                1. Official organization email (one-time code or link)
              </div>
              <p className="text-xs leading-5 text-slate-500">
                Enter your organization email to request a server-generated
                one-time code (expires in 5 minutes). Matching a domain alone
                never grants verification.
              </p>
              <FormInput
                label="Organization email"
                type="email"
                value={email}
                onChange={setEmail}
              />
              <button
                type="button"
                disabled={busy}
                onClick={requestEmailCode}
                className="secondary-button w-full"
              >
                Send one-time verification code
              </button>

              {demoCodePreview && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs">
                  <div className="font-extrabold uppercase tracking-wider text-blue-700">
                    Demo Mode · Simulated Email Delivery
                  </div>
                  <p className="mt-1 text-slate-600">
                    No real email was sent. Enter the 6-digit code below or
                    click the one-time link before it expires:
                  </p>
                  <div className="mt-2 flex items-center justify-between rounded-lg bg-white px-3 py-2 font-mono text-sm font-extrabold text-slate-950">
                    <span>{demoCodePreview.code}</span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        confirmEmailVerification({
                          token: demoCodePreview.token,
                        })
                      }
                      className="font-sans text-xs font-bold text-blue-600 underline"
                    >
                      Simulate one-time link
                    </button>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <input
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-500"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="6-digit code"
                />
                <button
                  type="button"
                  disabled={busy || !otpInput.trim()}
                  onClick={() => confirmEmailVerification({ code: otpInput })}
                  className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-40"
                >
                  Confirm code
                </button>
              </div>
            </div>
          )}

          {method === "university" && (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-bold text-slate-800">
                2. University organization authorization
              </div>
              <p className="text-xs leading-5 text-slate-500">
                Upload proof of student-org or department authorization (e.g.,
                advisor letter or roster screenshot). Submissions enter Pending
                review and are not auto-approved.
              </p>
              <FormInput
                label="University / Institution"
                value={universityName}
                onChange={setUniversityName}
              />
              <FormInput
                label="Your officer or advisor role"
                value={officerRole}
                onChange={setOfficerRole}
              />
              <label className="form-field">
                <span>Authorization document</span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) setDocumentName(file.name)
                  }}
                  className="text-xs"
                />
                {documentName && (
                  <span className="text-[11px] font-semibold text-blue-600">
                    Attached: {documentName}
                  </span>
                )}
              </label>
              <FormInput
                label="Authorization details (optional)"
                value={authorizationNote}
                onChange={setAuthorizationNote}
              />
              <button
                type="button"
                disabled={busy}
                onClick={submitUniversityEvidence}
                className="primary-button"
              >
                {status === "rejected"
                  ? "Resubmit authorization evidence"
                  : "Submit for review"}
              </button>
            </div>
          )}

          {method === "manual" && (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-bold text-slate-800">
                3. Manual review (no official organization email)
              </div>
              <p className="text-xs leading-5 text-slate-500">
                Provide a public listing, business profile, or organizer
                explanation. Submissions enter Pending review and are not
                auto-approved.
              </p>
              <FormInput
                label="Public website, storefront, or social link"
                value={proofUrl}
                onChange={setProofUrl}
              />
              <FormInput
                label="Phone or secondary contact handle"
                value={contactInfo}
                onChange={setContactInfo}
              />
              <label className="form-field">
                <span>How are you affiliated with this organization?</span>
                <textarea
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Describe your role and how a reviewer can confirm it"
                />
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={submitManualReview}
                className="primary-button"
              >
                {status === "rejected"
                  ? "Resubmit for manual review"
                  : "Request manual review"}
              </button>
            </div>
          )}
        </>
      )}

      {status === "verified" && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
          <div className="font-extrabold">All organization tools unlocked</div>
          <p className="mt-1 leading-5">
            {verification.evidenceSummary ||
              "Your organization has completed verification."}
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => runDemoReview("reset")}
            className="mt-3 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-[11px] font-bold text-emerald-800"
          >
            Demo: Reset to Unverified
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 p-3 text-xs font-bold text-red-700">
          {error}
        </div>
      )}
    </div>
  )
}

function ProfileView({
  accountType,
  vendorName,
  vendorOrgCategory,
  vendorWebsite,
  vendorCategory,
  vendorBio,
  vendorVerification,
  vendorDrafts = [],
  interests,
  location,
  savedCount,
  joined,
  posts,
  profileTab,
  setProfileTab,
  events,
  saved,
  interested,
  attended,
  businesses,
  businessSaved,
  onOpenEvent,
  onOpenBusiness,
  onRemoveSaved,
  onRemoveBusinessSaved,
  onAttend,
  onDiscover,
  onOpenSaved,
  onCreateEvent,
  onEditEvent,
  onPublishDraft,
  onPromoteEvent,
  onDeleteEvent,
  onShareEvent,
  onEdit,
  onVerifyOrg,
  onDemoReview,
  onNotifications,
  onCommunity,
  onRestartOnboarding,
}: any) {
  if (accountType === "vendor") {
    const vStatus: VerificationStatus =
      vendorVerification?.status || "unverified"
    const isVerified = vStatus === "verified"
    const publishedVendorEvents = events.filter(
      (event: EventItem) =>
        event.status !== "draft" &&
        (Boolean(event.vendorId) ||
          event.id > 1000 ||
          event.organizer === vendorName),
    )
    const totalInterested = publishedVendorEvents.reduce(
      (sum: number, event: EventItem) =>
        sum + event.friends.length + (interested.includes(event.id) ? 1 : 0),
      0,
    )

    const statusBadge: Record<
      VerificationStatus,
      { text: string; cls: string }
    > = {
      unverified: {
        text: "Unverified",
        cls: "bg-slate-100 text-slate-600",
      },
      pending: {
        text: "Pending review",
        cls: "bg-amber-100 text-amber-800",
      },
      verified: {
        text: "Verified",
        cls: "bg-emerald-100 text-emerald-800",
      },
      rejected: {
        text: "Rejected",
        cls: "bg-red-100 text-red-700",
      },
    }

    return (
      <>
        <PageHeader
          eyebrow="BUSINESS ACCOUNT"
          title="Business Profile"
          action={
            <button
              className="icon-button bg-slate-100"
              onClick={onEdit}
              aria-label="Edit business profile"
            >
              <Icon name="pencil" size={19} />
            </button>
          }
        />
        <div className="px-4 pb-8 pt-5">
          <div className="rounded-[24px] bg-white p-5">
            <div className="flex items-start gap-4">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-[20px] bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md shadow-blue-200">
                <Icon name="store" size={28} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="truncate text-xl font-extrabold">
                    {vendorName}
                  </div>
                  {isVerified && (
                    <span className="verified" title="Verified organization">
                      <Icon name="check" size={9} />
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${statusBadge[vStatus].cls}`}
                  >
                    {statusBadge[vStatus].text}
                  </span>
                </div>
                <div className="mt-1 text-xs font-bold text-blue-600">
                  {vendorOrgCategory || vendorCategory} · {location}, Pittsburgh
                </div>
                {vendorWebsite && (
                  <div className="mt-0.5 truncate text-xs text-slate-400">
                    {vendorWebsite}
                  </div>
                )}
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600">
              {vendorBio}
            </p>
            <div className="mt-5 grid grid-cols-3 divide-x divide-slate-200 border-t border-slate-100 pt-4 text-center">
              <Stat value={publishedVendorEvents.length} label="Published" />
              <Stat value={vendorDrafts.length} label="Drafts" />
              <Stat value={totalInterested} label="Interested" />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                className="primary-button flex items-center justify-center gap-2"
                onClick={onCreateEvent}
              >
                <Icon name="plus" size={18} />
                {isVerified ? "Create Event" : "New Draft"}
              </button>
              <button className="secondary-button" onClick={onEdit}>
                <Icon name="pencil" size={16} />
                Edit profile
              </button>
            </div>
          </div>

          {/* Organization Verification Status Card */}
          <div className="mt-4 rounded-[22px] border border-slate-200/80 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-950">
                <Icon name="shield" size={18} />
                <span>Organization Verification</span>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${statusBadge[vStatus].cls}`}
              >
                {statusBadge[vStatus].text}
              </span>
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-600">
              {vStatus === "verified"
                ? "Verified organizations can publish public events, promote events in the feed, and show a verified badge."
                : "Verification prevents unauthorized accounts from publishing on behalf of businesses or campus groups. Until verified, you can edit your profile privately and save event drafts, while public publishing, promotion, and verified badges remain locked."}
            </p>

            {vStatus === "rejected" && vendorVerification?.rejectionReason && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <span className="font-extrabold">Reason: </span>
                {vendorVerification.rejectionReason}
              </div>
            )}

            {vStatus === "pending" && (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <div className="font-extrabold">
                  Pending review ({vendorVerification?.method || "manual"})
                </div>
                {vendorVerification?.evidenceSummary && (
                  <div className="mt-0.5 text-amber-900/80">
                    {vendorVerification.evidenceSummary}
                  </div>
                )}
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onDemoReview("approve")}
                    className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white"
                  >
                    Approve (Demo)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onDemoReview(
                        "reject",
                        "Submitted document could not be matched to an authorized organization representative.",
                      )
                    }
                    className="rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-bold text-white"
                  >
                    Reject (Demo)
                  </button>
                </div>
              </div>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              {vStatus !== "verified" ? (
                <button
                  type="button"
                  onClick={onVerifyOrg}
                  className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white"
                >
                  {vStatus === "rejected"
                    ? "Resubmit Evidence"
                    : vStatus === "pending"
                      ? "Review Verification"
                      : "Verify Organization"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onDemoReview("reset")}
                  className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600"
                >
                  Demo: Reset verification
                </button>
              )}
            </div>
          </div>

          {vendorDrafts.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between px-1">
                <div className="section-title">Saved event drafts</div>
                <span className="text-xs font-bold text-slate-400">
                  {vendorDrafts.length} private
                </span>
              </div>
              <div className="mt-3 space-y-3">
                {vendorDrafts.map((draft: EventItem) => (
                  <div
                    key={draft.id}
                    className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
                  >
                    <div className="flex gap-3">
                      <img
                        src={draft.image}
                        className="h-20 w-20 shrink-0 rounded-xl object-cover"
                        alt={draft.title}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="status-pill pending">
                            Private Draft
                          </span>
                          <span className="text-[11px] font-semibold text-slate-400">
                            Not public
                          </span>
                        </div>
                        <div className="mt-1.5 truncate text-base font-extrabold text-slate-950">
                          {draft.title}
                        </div>
                        <div className="mt-1 text-xs font-bold text-blue-600">
                          {draft.date} · {draft.time}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-slate-500">
                          {draft.location}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
                      <button
                        className="action-button justify-center"
                        onClick={() => onEditEvent(draft)}
                      >
                        <Icon name="pencil" size={15} />
                        Edit
                      </button>
                      <button
                        className={`action-button justify-center ${
                          isVerified
                            ? "bg-blue-50 text-blue-700"
                            : "text-slate-500"
                        }`}
                        onClick={() => onPublishDraft(draft)}
                      >
                        <Icon name="check" size={15} />
                        Publish
                      </button>
                      <button
                        className="action-button justify-center text-red-600"
                        onClick={() => onDeleteEvent(draft.id)}
                      >
                        <Icon name="trash" size={15} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6">
            <div className="flex items-center justify-between px-1">
              <div className="section-title">Published events</div>
              <span className="text-xs font-bold text-slate-400">
                {publishedVendorEvents.length} active
              </span>
            </div>
            {publishedVendorEvents.length > 0 ? (
              <div className="mt-3 space-y-3">
                {publishedVendorEvents.map((event: EventItem) => (
                  <div
                    key={event.id}
                    className="rounded-2xl bg-white p-4 shadow-xs"
                  >
                    <div className="flex gap-3">
                      <button
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-xl"
                        onClick={() => onOpenEvent(event.id)}
                      >
                        <img
                          src={event.image}
                          className="h-full w-full object-cover"
                          alt={event.title}
                        />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="status-pill joined">Published</span>
                            {event.promoted && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                                Promoted
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-semibold text-slate-400">
                            {event.friends.length +
                              (interested.includes(event.id) ? 1 : 0)}{" "}
                            interested
                          </span>
                        </div>
                        <button
                          className="mt-1.5 block w-full truncate text-left text-base font-extrabold text-slate-950"
                          onClick={() => onOpenEvent(event.id)}
                        >
                          {event.title}
                        </button>
                        <div className="mt-1 text-xs font-bold text-blue-600">
                          {event.date} · {event.time}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-slate-500">
                          {event.location}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-4 gap-1.5 border-t border-slate-100 pt-3">
                      <button
                        className="action-button justify-center"
                        onClick={() => onEditEvent(event)}
                      >
                        <Icon name="pencil" size={14} />
                        Edit
                      </button>
                      <button
                        className={`action-button justify-center ${
                          event.promoted ? "active" : ""
                        }`}
                        onClick={() => onPromoteEvent(event.id)}
                      >
                        <Icon name="sliders" size={14} />
                        {event.promoted ? "Promoted" : "Promote"}
                      </button>
                      <button
                        className="action-button justify-center"
                        onClick={() => onShareEvent(event.id)}
                      >
                        <Icon name="share" size={14} />
                        Share
                      </button>
                      <button
                        className="action-button justify-center text-red-600"
                        onClick={() => onDeleteEvent(event.id)}
                      >
                        <Icon name="trash" size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 rounded-3xl bg-white px-6 py-8 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
                  <Icon name="calendar" size={26} />
                </span>
                <div className="mt-4 text-base font-extrabold">
                  No published events yet
                </div>
                <p className="mx-auto mt-1.5 max-w-xs text-sm text-slate-500">
                  {isVerified
                    ? "Publish your first event to promote it across the feed and map."
                    : "Save event drafts now and verify your organization when you are ready to publish publicly."}
                </p>
                <button
                  className="mt-4 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white"
                  onClick={onCreateEvent}
                >
                  {isVerified ? "Create your first event" : "Save an event draft"}
                </button>
              </div>
            )}
          </div>

          <div className="mt-5 rounded-2xl bg-white p-4">
            <div className="flex items-center justify-between">
              <div className="font-bold">Event categories</div>
              <button
                className="text-xs font-bold text-blue-600"
                onClick={onEdit}
              >
                Edit
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {interests.map((item: string) => (
                <span className="tag" key={item}>
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl bg-white">
            <button className="profile-row" onClick={onNotifications}>
              <span className="profile-icon">
                <Icon name="bell" size={19} />
              </span>
              <span>Notification defaults</span>
              <Icon name="chevron" size={18} />
            </button>
            <button className="profile-row" onClick={onCommunity}>
              <span className="profile-icon">
                <Icon name="people" size={19} />
              </span>
              <span>Joined communities</span>
              <Icon name="chevron" size={18} />
            </button>
            <button className="profile-row" onClick={onEdit}>
              <span className="profile-icon">
                <Icon name="store" size={19} />
              </span>
              <span>Account type · Vendor / Business</span>
              <Icon name="chevron" size={18} />
            </button>
            <button
              className="profile-row text-slate-500"
              onClick={onRestartOnboarding}
            >
              <span className="profile-icon">
                <Icon name="refresh" size={19} />
              </span>
              <span>Restart Onboarding</span>
              <Icon name="chevron" size={18} />
            </button>
          </div>
        </div>
      </>
    )
  }

  const recap = events
    .filter(
      (event: EventItem) =>
        interested.includes(event.id) && !saved.includes(event.id),
    )
    .slice(0, 3)

  return (
    <>
      <PageHeader
        title="Profile"
        action={
          <button className="icon-button bg-slate-100" onClick={onEdit}>
            <Icon name="pencil" size={19} />
          </button>
        }
      />
      <div className="px-4 pb-8 pt-7">
        <div className="relative rounded-[24px] bg-white p-5 text-center shadow-xs">
          <button
            type="button"
            onClick={onRestartOnboarding}
            className="absolute -top-3.5 right-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 shadow-lg ring-1 ring-slate-900/5 transition hover:bg-slate-50"
          >
            <Icon name="refresh" size={13} />
            <span>Restart Onboarding</span>
          </button>
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-blue-600 text-xl font-extrabold text-white">
            YU
          </div>
          <div className="mt-3 text-xl font-extrabold">Your profile</div>
          <div className="mt-1 text-sm text-slate-500">
            {location}, Pittsburgh
          </div>
          <div className="mt-5 grid grid-cols-2 divide-x divide-slate-200">
            <button
              type="button"
              onClick={onOpenSaved}
              className="transition hover:opacity-80"
            >
              <Stat value={savedCount} label="Saved" />
            </button>
            <Stat value={joined} label="Groups" />
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-white p-4">
          <div className="flex items-center justify-between">
            <div className="font-bold">Your interests</div>
            <button
              className="text-xs font-bold text-blue-600"
              onClick={onEdit}
            >
              Edit
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {interests.map((item: string) => (
              <span className="tag" key={item}>
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl bg-white">
          <button className="profile-row" onClick={onNotifications}>
            <span className="profile-icon">
              <Icon name="bell" size={19} />
            </span>
            <span>Notification defaults</span>
            <Icon name="chevron" size={18} />
          </button>
        </div>

        <div className="mt-6">
          <div className="section-title px-1">History</div>
          {(() => {
            const historyIds = Array.from(new Set([6, ...(attended || [])]))
            const historyEvents = historyIds
              .map((id) => events.find((ev: EventItem) => ev.id === id))
              .filter(Boolean) as EventItem[]
            return (
              <div className="mt-3 space-y-3">
                {historyEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-2xl bg-white p-4 shadow-xs"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenEvent(ev.id)}
                      className="block w-full text-left"
                    >
                      <div className="font-bold">{ev.title}</div>
                      <div className="mt-1 text-xs text-slate-500">
                        {ev.date} · {ev.location}
                      </div>
                    </button>
                    <button
                      onClick={() => onAttend(ev.id)}
                      className={`mt-3 rounded-xl px-3 py-2 text-xs font-bold ${
                        attended.includes(ev.id)
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100"
                      }`}
                    >
                      {attended.includes(ev.id) ? "Attended" : "Mark attended"}
                    </button>
                  </div>
                ))}
              </div>
            )
          })()}
          {recap.length > 0 && (
            <div className="mt-6">
              <div className="section-title px-1">Your interest recap</div>
              <p className="mt-1 px-1 text-sm text-slate-500">
                Events you expressed interest in
              </p>
              <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                {recap.map((event: EventItem) => (
                  <button
                    key={event.id}
                    className="w-40 shrink-0 overflow-hidden rounded-2xl bg-white text-left shadow-xs"
                    onClick={() => onOpenEvent(event.id)}
                  >
                    <img
                      src={event.image}
                      className="h-24 w-full object-cover"
                      alt=""
                    />
                    <div className="p-3 text-sm font-bold leading-5">
                      {event.title}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
function Stat({ value, label }: any) {
  return (
    <div>
      <div className="text-xl font-extrabold">{value}</div>
      <div className="mt-1 text-xs font-semibold text-slate-400">{label}</div>
    </div>
  )
}
function EmptyState({ title, text, action, onAction }: any) {
  return (
    <div className="rounded-3xl bg-white px-7 py-12 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-blue-50 text-blue-600">
        <Icon name="search" size={28} />
      </span>
      <div className="mt-4 text-lg font-extrabold">{title}</div>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-500">
        {text}
      </p>
      <button
        className="mt-5 text-sm font-bold text-blue-600"
        onClick={onAction}
      >
        {action}
      </button>
    </div>
  )
}
