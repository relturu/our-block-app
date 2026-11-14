import { FormEvent, useEffect, useMemo, useRef, useState } from "react"
import mapboxgl from "mapbox-gl"
import "mapbox-gl/dist/mapbox-gl.css"

mapboxgl.accessToken =
  "pk.eyJ1IjoiamFzbWluZXMyMDIzIiwiYSI6ImNtdmU3YWU4MTE5ZXEyeW9nczV5cGdyNHIifQ.LYj5acmtDKifaLB9k7JLdg"

type Tab = "events" | "map" | "saved" | "communities" | "profile"
type Screen = { type: "tab" tab: Tab } | { type: "event" id: number } | {
  type: "business"
  id: number
} | { type: "organizer" name: string } | { type: "community" id: number }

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
    friends: ["Maya", "Jon", "Priya"],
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
    friends: ["Leo", "Sam"],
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
    friends: ["Nina", "Alex", "Omar"],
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
    friends: ["Chris", "Maya"],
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
    friends: ["Jordan"],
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
    friends: ["Eli", "Zoe", "Tara"],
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
    friends: ["Priya", "Sam"],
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
    friends: ["Omar", "Nina"],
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
]

const businesses = [
  {
    id: 1,
    name: "Commonplace Coffee",
    category: "Coffee & Bakery",
    distance: 0.4,
    deal: "15% off with student ID",
    image: photos.coffee,
    address: "1501 Buena Vista St, Pittsburgh",
    description:
      "Thoughtful coffee, house-roasted beans, and a bright neighborhood space.",
  },
  {
    id: 2,
    name: "Driftwood Oven",
    category: "Pizza",
    distance: 2.1,
    deal: "Weekday lunch special",
    image: photos.food,
    address: "3615 Butler St, Lawrenceville",
    description:
      "Naturally leavened pizza and seasonal dishes from local farms.",
  },
  {
    id: 3,
    name: "The Vandal",
    category: "New American",
    distance: 2.6,
    deal: "",
    image: photos.wine,
    address: "4306 Butler St, Pittsburgh",
    description:
      "A warm neighborhood restaurant with creative, produce-forward plates.",
  },
  {
    id: 4,
    name: "Millie's Homemade Ice Cream",
    category: "Dessert",
    distance: 0.8,
    deal: "Free topping today",
    image: photos.cake,
    address: "232 S Highland Ave, Pittsburgh",
    description:
      "Small-batch ice cream made in Pittsburgh with seasonal ingredients.",
  },
  {
    id: 5,
    name: "The Porch at Schenley",
    category: "American",
    distance: 0.6,
    deal: "Happy hour 4–6 PM",
    image: photos.sandwich,
    address: "221 Schenley Dr, Pittsburgh",
    description:
      "Casual all-day dining with a patio overlooking Schenley Plaza.",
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

function AvatarStack({ names, onTap }: { names: string[] onTap?: () => void }) {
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
            className={`grid h-7 w-7 place-items-center rounded-full border-2 border-white text-[10px] font-bold text-white ${colors[i]}`}
          >
            {name[0]}
          </span>
        ))}
      </span>
      <span className="ml-2 text-xs font-medium text-slate-500">
        {names.length} friends interested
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
  children: React.ReactNode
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
  const [onboarded, setOnboarded] = useState(
    () => localStorage.getItem("around-onboarded") === "true",
  )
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
  const [history, setHistory] = useState<Screen[]>([])
  const [events, setEvents] = useState<EventItem[]>(() => {
    const customEvents = JSON.parse(
      localStorage.getItem("around-custom-events") || "[]",
    )
    return [...customEvents, ...initialEvents]
  })
  const [saved, setSaved] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem("around-saved") || "[1,4]"),
  )
  const [interested, setInterested] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem("around-interested") || "[1,3,8]"),
  )
  const [attended, setAttended] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem("around-attended") || "[6]"),
  )
  const [reminders, setReminders] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem("around-reminders") || "[]"),
  )
  const [businessSaved, setBusinessSaved] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem("around-business-saved") || "[]"),
  )
  const [hidden, setHidden] = useState<number[]>([])
  const [mode, setMode] = useState<"events" | "businesses">("events")
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("All")
  const [distance, setDistance] = useState(10)
  const [dateFilter, setDateFilter] = useState("Any date")
  const [sheet, setSheet] =
    useState<null | "filters" | "actions" | "report" | "share" | "reminder" | "create" | "notifications" | "friends" | "editProfile">(
      null,
    )
  const [activeId, setActiveId] = useState<number | null>(null)
  const [toast, setToast] = useState("")
  const [communityStates, setCommunityStates] =
    useState<Record<number, string>>(() =>
      JSON.parse(
        localStorage.getItem("around-communities") ||
          '{"1":"joined","2":"pending","3":"available"}',
      ),
    )
  const [communityPost, setCommunityPost] = useState("")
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
  }, [saved, interested, attended, reminders, selectedInterests, location])

  useEffect(() => {
    localStorage.setItem("around-business-saved", JSON.stringify(businessSaved))
    localStorage.setItem("around-communities", JSON.stringify(communityStates))
    localStorage.setItem("around-posts", JSON.stringify(posts))
    localStorage.setItem(
      "around-custom-events",
      JSON.stringify(events.filter((event) => event.id > 1000)),
    )
    localStorage.setItem("around-push", String(pushEnabled))
    localStorage.setItem("around-in-app", String(inAppEnabled))
  }, [businessSaved, communityStates, posts, events, pushEnabled, inAppEnabled])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(""), 2200)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    const mapIsActive =
      onboarded && screen.type === "tab" && screen.tab === "map"
    document.documentElement.classList.toggle("map-page", mapIsActive)
    document.body.classList.toggle("map-page", mapIsActive)
    return () => {
      document.documentElement.classList.remove("map-page")
      document.body.classList.remove("map-page")
    }
  }, [onboarded, screen])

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
    if (navigator.share) {
      const item = events.find((event) => event.id === id)
      navigator
        .share({
          title: item?.title || "Around Pittsburgh",
          text: `Check out ${item?.title || "this local find"} on Around.`,
        })
        .catch(() => {})
    } else setSheet("share")
  }

  const filteredEvents = useMemo(
    () =>
      events.filter((event) => {
        const q = search.toLowerCase()
        return (
          !hidden.includes(event.id) &&
          (category === "All" || event.tags.includes(category)) &&
          event.distance <= distance &&
          (dateFilter === "Any date" ||
            (dateFilter === "Today" ? event.id <= 2 : event.id <= 6)) &&
          `${event.title} ${event.organizer} ${event.location}`
            .toLowerCase()
            .includes(q)
        )
      }),
    [events, search, category, distance, hidden],
  )

  if (!onboarded) {
    return (
      <div className="app-bg min-h-screen">
        <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col bg-white px-6 pb-10 pt-[max(2rem,env(safe-area-inset-top))]">
          <div className="flex items-center justify-between">
            <div className="brand-mark">A</div>
            <span className="text-sm font-semibold text-slate-400">
              {onboardingStep + 1} of 3
            </span>
          </div>
          <div className="mt-12 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${(onboardingStep + 1) * 33.33}%` }}
            />
          </div>
          {onboardingStep === 0 && (
            <div className="mt-10">
              <div className="eyebrow">MAKE IT YOURS</div>
              <div className="mt-3 text-[34px] font-extrabold leading-[1.08] tracking-[-0.04em] text-slate-950">
                What are you into?
              </div>
              <p className="mt-4 text-[17px] leading-7 text-slate-500">
                Pick a few interests and we’ll build a local feed that feels
                like you.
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
          {onboardingStep === 1 && (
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
          {onboardingStep === 2 && (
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
              disabled={onboardingStep === 0 && selectedInterests.length === 0}
              onClick={() => {
                if (onboardingStep < 2) setOnboardingStep(onboardingStep + 1)
                else {
                  localStorage.setItem("around-onboarded", "true")
                  setOnboarded(true)
                  setToast("Your local feed is ready")
                }
              }}
              className="primary-button"
            >
              {onboardingStep === 2 ? "Allow notifications" : "Continue"}
            </button>
            {onboardingStep === 2 && (
              <button
                onClick={() => {
                  setPushEnabled(false)
                  localStorage.setItem("around-onboarded", "true")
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
        className={`mx-auto min-h-[100dvh] max-w-md bg-[#f7f8fa] shadow-[0_0_40px_rgba(15,23,42,0.08)] ${
          screen.type === "tab" && screen.tab === "map" ? "map-main" : "pb-28"
        }`}
      >
        {screen.type !== "tab" && (
          <DetailHeader
            onBack={back}
            onShare={() =>
              openShare(screen.type === "event" ? screen.id : undefined)
            }
          />
        )}
        {screen.type === "tab" && screen.tab === "events" && (
          <Feed
            events={filteredEvents}
            mode={mode}
            setMode={setMode}
            search={search}
            setSearch={setSearch}
            category={category}
            distance={distance}
            dateFilter={dateFilter}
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
            onFriends={() => setSheet("friends")}
            businesses={businesses}
            businessSaved={businessSaved}
            onBusinessSave={(id: number) =>
              toggle(id, businessSaved, setBusinessSaved, "Saved business")
            }
            onBusinessOpen={(id: number) => go({ type: "business", id })}
          />
        )}
        {screen.type === "tab" && screen.tab === "map" && (
          <MapView
            events={filteredEvents}
            businesses={businesses}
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
        )}
        {screen.type === "tab" && screen.tab === "saved" && (
          <SavedView
            events={events}
            saved={saved}
            interested={interested}
            attended={attended}
            onOpen={(id: number) => go({ type: "event", id })}
            onRemove={(id: number) =>
              toggle(id, saved, setSaved, "Saved event")
            }
            onAttend={(id: number) =>
              toggle(id, attended, setAttended, "Attendance")
            }
            onDiscover={() => setScreen({ type: "tab", tab: "events" })}
          />
        )}
        {screen.type === "tab" && screen.tab === "communities" && (
          <CommunitiesView
            states={communityStates}
            onOpen={(id: number) => go({ type: "community", id })}
          />
        )}
        {screen.type === "tab" && screen.tab === "profile" && (
          <ProfileView
            interests={selectedInterests}
            location={location}
            savedCount={saved.length}
            joined={
              Object.values(communityStates).filter((s) => s === "joined")
                .length
            }
            posts={posts}
            onEdit={() => setSheet("editProfile")}
            onNotifications={() => setSheet("notifications")}
            onCommunity={() => go({ type: "community", id: 1 })}
          />
        )}
        {screen.type === "event" && (
          <EventDetails
            event={events.find((event) => event.id === screen.id)!}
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
            onMap={() => setScreen({ type: "tab", tab: "map" })}
            onFriends={() => setSheet("friends")}
          />
        )}
        {screen.type === "business" && (
          <BusinessDetails
            business={businesses.find((business) => business.id === screen.id)!}
            saved={businessSaved.includes(screen.id)}
            onSave={() =>
              toggle(
                screen.id,
                businessSaved,
                setBusinessSaved,
                "Saved business",
              )
            }
            onShare={() => openShare()}
          />
        )}
        {screen.type === "organizer" && (
          <OrganizerView
            name={screen.name}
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
            posts={posts}
            draft={communityPost}
            setDraft={setCommunityPost}
            onJoin={() => {
              setCommunityStates({ ...communityStates, [screen.id]: "pending" })
              setToast("Join request sent")
            }}
            onPost={() => {
              if (communityPost.trim()) {
                setPosts([communityPost, ...posts])
                setCommunityPost("")
                setToast("Posted to community")
              }
            }}
            onReact={() => setToast("Reaction added")}
            onShare={() => openShare()}
            onAction={(message: string) => setToast(message)}
          />
        )}
      </main>
      {screen.type === "tab" && (
        <TabBar
          active={currentTab!}
          onSelect={(tab) => {
            setScreen({ type: "tab", tab })
            setHistory([])
            window.scrollTo(0, 0)
          }}
        />
      )}

      {sheet === "filters" && (
        <Sheet title="Filters" onClose={() => setSheet(null)}>
          <FilterSheet
            category={category}
            setCategory={setCategory}
            distance={distance}
            setDistance={setDistance}
            date={dateFilter}
            setDate={setDateFilter}
            onReset={() => {
              setCategory("All")
              setDistance(10)
              setDateFilter("Any date")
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
        <Sheet title="Share" onClose={() => setSheet(null)}>
          <div className="grid grid-cols-3 gap-3">
            {["Messages", "Copy link", "More"].map((item) => (
              <button
                key={item}
                onClick={() => {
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
          {["Maya Chen", "Jon Bell", "Priya Shah", "Omar Hassan"].map(
            (name, i) => (
              <button
                key={name}
                className="sheet-row"
                onClick={() => setToast(`Opened ${name}'s profile`)}
              >
                <span
                  className={`grid h-11 w-11 place-items-center rounded-full text-sm font-bold text-white ${["bg-violet-500", "bg-amber-500", "bg-sky-500", "bg-emerald-500"][i]}`}
                >
                  {name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")}
                </span>
                <span className="flex-1">
                  {name}
                  <span className="block text-xs font-normal text-slate-500">
                    {i < 2 ? "Interested" : "Going"}
                  </span>
                </span>
                <Icon name="chevron" size={18} />
              </button>
            ),
          )}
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
        <Sheet title="Edit your preferences" onClose={() => setSheet(null)}>
          <label className="field-label">Location</label>
          <div className="search-field">
            <Icon name="pin" size={19} />
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <div className="field-label mt-6">Interests</div>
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
            onClick={() => {
              setSheet(null)
              setToast("Profile updated")
            }}
          >
            Save changes
          </button>
        </Sheet>
      )}
      {sheet === "create" && (
        <CreateEventSheet
          onClose={() => setSheet(null)}
          onPublish={(event: EventItem) => {
            setEvents([event, ...events])
            setSheet(null)
            setToast("Event published successfully")
            setScreen({ type: "event", id: event.id })
          }}
          organizer={screen.type === "organizer" ? screen.name : "CMU Wellness"}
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
  onShare: () => void
}) {
  return (
    <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl">
      <button
        className="icon-button bg-slate-100"
        onClick={onBack}
        aria-label="Back"
      >
        <Icon name="back" />
      </button>
      <div className="text-sm font-bold">Around Pittsburgh</div>
      <button
        className="icon-button bg-slate-100"
        onClick={onShare}
        aria-label="Share"
      >
        <Icon name="share" size={20} />
      </button>
    </div>
  )
}

function TabBar({
  active,
  onSelect,
}: {
  active: Tab
  onSelect: (tab: Tab) => void
}) {
  const tabs: {
    id: Tab
    label: string
    icon: string
  }[] = [
    { id: "events", label: "Events", icon: "calendar" },
    { id: "map", label: "Map", icon: "map" },
    { id: "saved", label: "Saved", icon: "bookmark" },
    { id: "communities", label: "Communities", icon: "people" },
    { id: "profile", label: "Profile", icon: "person" },
  ]
  return (
    <nav className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-md -translate-x-1/2 justify-around border-t border-slate-200/80 bg-white/95 px-1 pb-[max(0.45rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onSelect(tab.id)}
          className={`nav-item ${active === tab.id ? "active" : ""}`}
        >
          <Icon
            name={tab.icon}
            size={22}
            filled={
              active === tab.id && ["bookmark", "person"].includes(tab.icon)
            }
          />
          <span>{tab.label}</span>
        </button>
      ))}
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
  action?: React.ReactNode
}) {
  return (
    <header className="bg-white px-5 pb-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <div className="flex items-end justify-between">
        {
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
        }
        {action}
      </div>
    </header>
  )
}

function Feed(props: any) {
  const activeFilters = [
    props.category !== "All",
    props.distance < 10,
    props.dateFilter !== "Any date",
  ].filter(Boolean).length

  return (
    <>
      <div className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/95 backdrop-blur-xl">
        <PageHeader
          eyebrow="NEAR OAKLAND"
          title="Discover"
          action={
            <button
              className="relative icon-button bg-slate-100"
              onClick={props.onNotifications}
              aria-label="Notifications"
            >
              <Icon name="bell" size={20} />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full border border-white bg-red-500" />
            </button>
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
                    : "Search local businesses"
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
              <div className="font-bold">Local favorites</div>

              <div className="text-xs font-semibold text-slate-400">
                Open near you
              </div>
            </div>

            {props.businesses
              .filter((business: any) =>
                business.name
                  .toLowerCase()
                  .includes(props.search.toLowerCase()),
              )
              .map((business: any) => (
                <BusinessCard
                  key={business.id}
                  business={business}
                  saved={props.businessSaved.includes(business.id)}
                  onSave={() => props.onBusinessSave(business.id)}
                  onOpen={() => props.onBusinessOpen(business.id)}
                />
              ))}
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
        <span className="absolute left-3 top-3 rounded-full bg-white/92 px-3 py-1.5 text-xs font-extrabold text-blue-700 shadow-sm">
          {event.date} · {event.time}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onSave(event.id)
          }}
          className={`absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full shadow-sm backdrop-blur ${
            saved.includes(event.id)
              ? "bg-blue-600 text-white"
              : "bg-white/92 text-slate-800"
          }`}
          aria-label="Save"
        >
          <Icon name="bookmark" size={19} filled={saved.includes(event.id)} />
        </button>
      </div>
      <div className="p-4">
        <button className="w-full text-left" onClick={() => onOpen(event.id)}>
          <div className="text-[19px] font-extrabold leading-6 tracking-[-0.02em]">
            {event.title}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
            <Icon name="pin" size={15} />
            <span className="truncate">{event.location}</span>
            <span>· {event.distance} mi</span>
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
          <span className="font-normal text-slate-400">
            · {event.affiliation}
          </span>
        </button>
        <div className="mt-4 border-t border-slate-100 pt-3">
          <AvatarStack names={event.friends} onTap={onFriends} />
        </div>
        <div className="mt-3 flex items-center justify-between">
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
          <div className="flex gap-1">
            <button
              className="icon-button"
              onClick={() => {
                onInterest(event.id)
              }}
              aria-label="React"
            >
              <Icon name="heart" size={19} />
            </button>
            <button
              className="icon-button"
              onClick={() => onShare(event.id)}
              aria-label="Share"
            >
              <Icon name="share" size={18} />
            </button>
            <button
              className="icon-button"
              onClick={() => onActions(event.id)}
              aria-label="More options"
            >
              <Icon name="more" size={21} />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

function BusinessCard({ business, saved, onSave, onOpen }: any) {
  return (
    <article className="flex gap-4 rounded-[22px] bg-white p-3 shadow-[0_3px_16px_rgba(15,23,42,0.06)]">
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
      <div className="min-w-0 flex-1 py-1">
        <button className="w-full text-left" onClick={onOpen}>
          <div className="truncate text-lg font-extrabold">{business.name}</div>
          <div className="mt-1 text-sm text-slate-500">
            {business.category} · {business.distance} mi
          </div>
          {business.deal && (
            <div className="mt-2 inline-block rounded-lg bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700">
              {business.deal}
            </div>
          )}
        </button>
        <button
          className={`mt-2 flex items-center gap-1.5 text-xs font-bold ${
            saved ? "text-blue-600" : "text-slate-500"
          }`}
          onClick={onSave}
        >
          <Icon name="bookmark" size={16} filled={saved} />
          {saved ? "Saved" : "Save"}
        </button>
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
      <div className="field-label mt-2">Date</div>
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
      <div className="field-label mt-6">Within {distance} miles</div>
      <input
        className="range"
        type="range"
        min="1"
        max="10"
        value={distance}
        onChange={(e) => setDistance(Number(e.target.value))}
      />
      <div className="flex justify-between text-xs font-semibold text-slate-400">
        <span>1 mi</span>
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
        <div className="search-field flex-1 border border-black/5 bg-white/95 shadow-lg backdrop-blur-xl">
          <Icon name="search" size={19} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events and places"
          />
        </div>
        <button
          onClick={onFilters}
          className="icon-button h-12 w-12 border border-black/5 bg-white/95 shadow-lg backdrop-blur-xl"
        >
          <Icon name="sliders" size={20} />
        </button>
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
    <div className="bg-white pb-8">
      <div className="relative h-72">
        <img src={event.image} className="h-full w-full object-cover" alt="" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/60 to-transparent" />
        <div className="absolute bottom-4 left-5 flex gap-2">
          {event.tags.map((tag: string) => (
            <span
              className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold"
              key={tag}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div className="px-5 pt-6">
        <div className="text-[30px] font-extrabold leading-[1.1] tracking-[-0.035em]">
          {event.title}
        </div>
        <div className="mt-5 grid gap-4">
          <InfoRow
            icon="calendar"
            title={`${event.date} at ${event.time}`}
            subtitle="Add to calendar"
            onClick={() => onReminder()}
          />
          <InfoRow
            icon="pin"
            title={event.location}
            subtitle={`${event.distance} miles away · Get directions`}
            onClick={onMap}
          />
        </div>
        <div className="mt-6 grid grid-cols-4 gap-2">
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
            label={reminder ? "On" : "Remind"}
            active={reminder}
            onClick={onReminder}
          />
        </div>
        <div className="section">
          <div className="section-title">About</div>
          <p className="mt-3 leading-7 text-slate-600">{event.description}</p>
        </div>
        <div className="section">
          <div className="section-title">Hosted by</div>
          <button
            className="mt-4 flex w-full items-center gap-3 text-left"
            onClick={() => onOrganizer(event.organizer)}
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-100 font-extrabold text-blue-700">
              {event.organizer[0]}
            </span>
            <span className="flex-1">
              <span className="flex items-center gap-1.5 font-bold">
                {event.organizer}
                {event.verified && (
                  <span className="verified">
                    <Icon name="check" size={9} />
                  </span>
                )}
              </span>
              <span className="mt-0.5 block text-sm text-slate-500">
                {event.affiliation}
              </span>
            </span>
            <Icon name="chevron" size={19} />
          </button>
        </div>
        <div className="section">
          <div className="section-title">Friends are going</div>
          <div className="mt-4">
            <AvatarStack names={event.friends} onTap={onFriends} />
          </div>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ icon, title, subtitle, onClick }: any) {
  return (
    <button onClick={onClick} className="flex items-center gap-3 text-left">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-600">
        <Icon name={icon} size={20} />
      </span>
      <span className="flex-1">
        <span className="block text-sm font-bold">{title}</span>
        <span className="mt-0.5 block text-xs text-blue-600">{subtitle}</span>
      </span>
      <Icon name="chevron" size={18} />
    </button>
  )
}
function DetailAction({ icon, label, active, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-2 rounded-2xl py-3 text-[11px] font-bold ${
        active ? "bg-blue-50 text-blue-600" : "bg-slate-50 text-slate-600"
      }`}
    >
      <Icon
        name={icon}
        size={20}
        filled={active && ["bookmark", "heart"].includes(icon)}
      />
      {label}
    </button>
  )
}

function SavedView({
  events,
  saved,
  interested,
  attended,
  onOpen,
  onRemove,
  onAttend,
  onDiscover,
}: any) {
  const savedEvents = events.filter((event: EventItem) =>
    saved.includes(event.id),
  )
  const recap = events
    .filter(
      (event: EventItem) =>
        interested.includes(event.id) && !saved.includes(event.id),
    )
    .slice(0, 3)
  return (
    <>
      <PageHeader eyebrow="YOUR PLANS" title="Saved" />
      <div className="p-4">
        <div className="section-tabs">
          <button className="active">Upcoming</button>
          <button
            onClick={() =>
              document
                .getElementById("history")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            History
          </button>
        </div>
        {savedEvents.length ? (
          <div className="mt-4 space-y-3">
            {savedEvents.map((event: EventItem) => (
              <div
                key={event.id}
                className="flex gap-3 rounded-2xl bg-white p-3"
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
                >
                  <Icon name="bookmark" size={19} filled />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Nothing saved yet"
            text="Bookmark events you want to find again."
            action="Start discovering"
            onAction={onDiscover}
          />
        )}
        <div id="history" className="mt-8">
          <div className="section-title">Attendance history</div>
          <div className="mt-3 rounded-2xl bg-white p-4">
            <div className="font-bold">Pirates Student Night</div>
            <div className="mt-1 text-xs text-slate-500">May 2 · PNC Park</div>
            <button
              onClick={() => onAttend(6)}
              className={`mt-3 rounded-xl px-3 py-2 text-xs font-bold ${
                attended.includes(6)
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100"
              }`}
            >
              {attended.includes(6) ? "Attended" : "Mark attended"}
            </button>
          </div>
        </div>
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
      </div>
    </>
  )
}

function CommunitiesView({ states, onOpen }: any) {
  return (
    <>
      <PageHeader eyebrow="BELONG HERE" title="Communities" />
      <div className="space-y-4 p-4">
        {communities.map((community, i) => (
          <button
            key={community.id}
            onClick={() => onOpen(community.id)}
            className="w-full overflow-hidden rounded-[22px] bg-white text-left shadow-sm"
          >
            <div
              className={`h-24 p-5 text-white ${["bg-gradient-to-br from-emerald-500 to-teal-700", "bg-gradient-to-br from-orange-400 to-rose-600", "bg-gradient-to-br from-blue-500 to-violet-700"][i]}`}
            >
              <div className="text-xs font-bold uppercase tracking-widest opacity-80">
                {community.affiliation}
              </div>
              <div className="mt-2 text-xl font-extrabold">
                {community.name}
              </div>
            </div>
            <div className="p-4">
              <p className="text-sm leading-6 text-slate-600">
                {community.description}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">
                  {community.members.toLocaleString()} members
                </span>
                <span className={`status-pill ${states[community.id]}`}>
                  {states[community.id] === "joined"
                    ? "Member"
                    : states[community.id] === "pending"
                      ? "Pending"
                      : "View group"}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </>
  )
}

function CommunityView({
  community,
  status,
  posts,
  draft,
  setDraft,
  onJoin,
  onPost,
  onReact,
  onShare,
  onAction,
}: any) {
  const [notificationsOn, setNotificationsOn] = useState(true)
  const [interested, setInterested] = useState(false)
  const [expandedEvent, setExpandedEvent] = useState(false)
  const [composerMode, setComposerMode] = useState("")
  const [reactedPosts, setReactedPosts] = useState<string[]>([])
  const avatarUrls: Record<string, string> = {
    You: "https://i.pravatar.cc/120?img=47",
    "Maya Chen": "https://i.pravatar.cc/120?img=32",
    "Daniel Kim": "https://i.pravatar.cc/120?img=12",
    "Priya Shah": "https://i.pravatar.cc/120?img=44",
    "CMU Outdoor Club": photos.outdoorClub,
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
  const chooseComposerMode = (mode: string) => {
    setComposerMode(composerMode === mode ? "" : mode)
    onAction(`${mode} composer ${composerMode === mode ? "closed" : "ready"}`)
  }
  const customPosts = posts.filter(
    (post: string) => post !== "Maya shared Millvale Music Festival",
  )

  if (community.id === 1 && status === "joined") {
    return (
      <div className="bg-slate-100 pb-8">
        <div className="relative h-56 overflow-hidden">
          <img
            src={photos.outdoorCover}
            className="h-full w-full object-cover"
            alt="A group of hikers walking together on a wooded trail"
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
            <button
              className="icon-button border border-white/20 bg-white/90 text-slate-700 shadow-lg backdrop-blur-xl"
              onClick={onShare}
              aria-label="Share community"
            >
              <Icon name="share" size={19} />
            </button>
          </div>
          <div className="absolute bottom-4 left-5 right-5 flex items-end gap-3 text-white">
            <img
              src={photos.outdoorClub}
              className="h-20 w-20 shrink-0 rounded-full border-4 border-white object-cover shadow-lg"
              alt="CMU Outdoor Club profile"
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
          <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-500">
            <span>{community.members.toLocaleString()} members</span>
            <span>·</span>
            <span className="font-bold text-emerald-700">Member</span>
          </div>
          <button
            className="mt-4 flex items-center text-left"
            onClick={() => onAction("Showing your friends in CMU Outdoor Club")}
          >
            <span className="flex -space-x-2">
              {[
                "Maya Chen",
                "Daniel Kim",
                "Priya Shah",
                "Alex Rivera",
                "Nina Patel",
              ].map((name) => (
                <img
                  key={name}
                  src={avatarUrls[name]}
                  className="h-8 w-8 rounded-full border-2 border-white object-cover"
                  alt={name}
                />
              ))}
            </span>
            <span className="ml-3 text-xs font-semibold text-slate-500">
              12 friends are members
            </span>
          </button>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              className={`secondary-button ${notificationsOn ? "active" : ""}`}
              onClick={() => {
                setNotificationsOn(!notificationsOn)
                onAction(
                  notificationsOn
                    ? "Community notifications muted"
                    : "Community notifications turned on",
                )
              }}
            >
              <Icon name="bell" size={18} filled={notificationsOn} />
              {notificationsOn ? "Notifications on" : "Notifications"}
            </button>
            <button className="secondary-button" onClick={onShare}>
              <Icon name="share" size={18} />
              Share
            </button>
          </div>
        </div>

        <div className="p-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex gap-3">
              <img
                src={avatarUrls.You}
                className="h-10 w-10 rounded-full object-cover"
                alt="Your profile"
              />
              <textarea
                className="min-h-20 flex-1 resize-none bg-transparent pt-2 text-sm outline-none"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Share something with the group…"
              />
            </div>
            {composerMode && (
              <div className="mb-3 ml-13 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                Add a {composerMode.toLowerCase()} to your post
              </div>
            )}
            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <div className="flex gap-1">
                {[
                  { label: "Photo", icon: "photo" },
                  { label: "Event", icon: "calendar" },
                  { label: "Question", icon: "question" },
                ].map((action) => (
                  <button
                    key={action.label}
                    className={`flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-bold ${
                      composerMode === action.label
                        ? "bg-blue-50 text-blue-600"
                        : "text-slate-500"
                    }`}
                    onClick={() => chooseComposerMode(action.label)}
                  >
                    <Icon name={action.icon} size={16} />
                    {action.label}
                  </button>
                ))}
              </div>
              <button
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
                disabled={!draft.trim()}
                onClick={() => {
                  onPost()
                  setComposerMode("")
                }}
              >
                Post
              </button>
            </div>
          </div>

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
                src={photos.ohiopyle}
                className="h-44 w-full object-cover"
                alt="Hikers crossing a mountain landscape"
              />
              <div className="p-4">
                <div className="text-xl font-extrabold">
                  Fall Hike at Ohiopyle
                </div>
                <div className="mt-3 flex gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon name="calendar" size={19} />
                  </span>
                  <div>
                    <div className="text-sm font-bold">
                      Saturday, October 24 · 8:00 AM
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      Meet at the Cohon University Center
                    </div>
                  </div>
                </div>
                {expandedEvent && (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                    Transportation and trail snacks are included. Bring water,
                    sturdy shoes, and a light rain layer.
                  </p>
                )}
                <div className="mt-4 text-xs font-semibold text-slate-500">
                  24 going · 11 interested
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

          <div className="mt-6 flex items-center justify-between px-1">
            <div className="text-lg font-extrabold">Community feed</div>
            <button
              className="text-xs font-bold text-blue-600"
              onClick={() => onAction("Feed is up to date")}
            >
              Most recent
            </button>
          </div>

          <div className="mt-3 space-y-4">
            {customPosts.map((post: string, index: number) => (
              <div
                className="rounded-2xl bg-white p-4 shadow-sm"
                key={`${post}-${index}`}
              >
                <CommunityPostHeader
                  avatar={avatarUrls.You}
                  name="You"
                  role="Member"
                  time="Just now"
                />
                <p className="mt-3 text-sm leading-6">{post}</p>
                <CommunityActions
                  id={`user-${index}`}
                  reactions={0}
                  comments={0}
                  reacted={reactedPosts.includes(`user-${index}`)}
                  onReact={toggleReaction}
                  onComment={() => onAction("Comment composer opened")}
                  onShare={onShare}
                />
              </div>
            ))}

            <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className="p-4">
                <CommunityPostHeader
                  avatar={avatarUrls["Maya Chen"]}
                  name="Maya Chen"
                  role="Member"
                  time="18 min"
                />
                <p className="mt-3 text-sm leading-6">
                  A few of us are heading to Millvale Music Festival after
                  Saturday&apos;s morning walk. Join us!
                </p>
              </div>
              <button
                className="mx-4 mb-1 block overflow-hidden rounded-2xl border border-slate-200 text-left"
                onClick={() => onAction("Opened Millvale Music Festival")}
              >
                <img
                  src={photos.concert}
                  className="h-40 w-full object-cover"
                  alt="Crowd gathered at an outdoor music festival"
                />
                <span className="block p-3">
                  <span className="block text-xs font-bold uppercase tracking-wider text-blue-600">
                    May 16 · 6:30 PM
                  </span>
                  <span className="mt-1 block font-extrabold">
                    Millvale Music Festival
                  </span>
                  <span className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <Icon name="pin" size={13} />
                    Mr. Smalls Theatre, Millvale
                  </span>
                </span>
              </button>
              <div className="px-4 pb-4">
                <CommunityActions
                  id="maya"
                  reactions={18}
                  comments={6}
                  reacted={reactedPosts.includes("maya")}
                  onReact={toggleReaction}
                  onComment={() => onAction("Opened 6 comments")}
                  onShare={onShare}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <CommunityPostHeader
                avatar={avatarUrls["Daniel Kim"]}
                name="Daniel Kim"
                role="Member"
                time="2 hr"
              />
              <p className="mt-3 text-sm leading-6">
                Last weekend at McConnells Mill. Perfect weather, a little mud,
                and an elite post-hike snack lineup.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-1 overflow-hidden rounded-2xl">
                {[
                  photos.hikeOne,
                  photos.hikeTwo,
                  photos.hikeThree,
                  photos.hikeFour,
                ].map((image, index) => (
                  <button
                    key={image}
                    className="h-32 overflow-hidden"
                    onClick={() => onAction(`Opened hike photo ${index + 1}`)}
                  >
                    <img
                      src={image}
                      className="h-full w-full object-cover"
                      alt={`McConnells Mill hike photo ${index + 1}`}
                    />
                  </button>
                ))}
              </div>
              <CommunityActions
                id="daniel"
                reactions={42}
                comments={9}
                reacted={reactedPosts.includes("daniel")}
                onReact={toggleReaction}
                onComment={() => onAction("Opened 9 comments")}
                onShare={onShare}
              />
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <CommunityPostHeader
                avatar={avatarUrls["Priya Shah"]}
                name="Priya Shah"
                role="Member"
                time="4 hr"
              />
              <div className="mt-3 rounded-2xl bg-amber-50 p-4 text-base font-bold leading-6 text-slate-800">
                Does anyone have an extra pair of trekking poles for Saturday?
              </div>
              <CommunityActions
                id="priya"
                reactions={7}
                comments={12}
                reacted={reactedPosts.includes("priya")}
                onReact={toggleReaction}
                onComment={() => onAction("Reply composer opened")}
                onShare={onShare}
                commentLabel="Reply"
              />
            </div>

            <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
              <CommunityPostHeader
                avatar={avatarUrls["CMU Outdoor Club"]}
                name="CMU Outdoor Club"
                role="Organizer"
                time="Yesterday"
                verified
              />
              <div className="mt-3 rounded-2xl bg-blue-50 p-4">
                <div className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  Trip update
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  We have 8 seats left for Ohiopyle. Registration closes
                  Thursday at 6:00 PM, or when all seats are filled.
                </p>
                <button
                  className="mt-3 text-sm font-bold text-blue-600"
                  onClick={() => onAction("Registration details opened")}
                >
                  View registration details
                </button>
              </div>
              <CommunityActions
                id="club"
                reactions={31}
                comments={14}
                reacted={reactedPosts.includes("club")}
                onReact={toggleReaction}
                onComment={() => onAction("Opened 14 comments")}
                onShare={onShare}
              />
            </div>

            <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className="p-4">
                <CommunityPostHeader
                  avatar={avatarUrls["Alex Rivera"]}
                  name="Alex Rivera"
                  role="Member"
                  time="2 days"
                />
                <p className="mt-3 text-sm leading-6">
                  Trail recommendation: the Riverview and Falls Ravine loop in
                  Frick Park is especially good right now.
                </p>
              </div>
              <img
                src={photos.frickTrail}
                className="h-52 w-full object-cover"
                alt="A wooded trail through Frick Park"
              />
              <div className="p-4">
                <div className="font-extrabold">Frick Park Loop</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["Moderate", "4.2 miles", "About 2 hours"].map((detail) => (
                    <span
                      key={detail}
                      className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700"
                    >
                      {detail}
                    </span>
                  ))}
                </div>
                <CommunityActions
                  id="alex"
                  reactions={26}
                  comments={8}
                  reacted={reactedPosts.includes("alex")}
                  onReact={toggleReaction}
                  onComment={() => onAction("Opened 8 comments")}
                  onShare={onShare}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-extrabold">New members</div>
                <div className="mt-1 text-xs text-slate-500">
                  Welcome to the club
                </div>
              </div>
              <Icon name="people" size={21} />
            </div>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {["Jordan Lee", "Nina Patel", "Sam Wilson", "Leo Martinez"].map(
                (name) => (
                  <button
                    key={name}
                    className="text-center"
                    onClick={() => onAction(`Opened ${name}'s profile`)}
                  >
                    <img
                      src={avatarUrls[name]}
                      className="mx-auto h-14 w-14 rounded-full object-cover"
                      alt={name}
                    />
                    <span className="mt-2 block text-xs font-bold leading-4">
                      {name}
                    </span>
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm">
            <div className="text-lg font-extrabold">About the club</div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              A welcoming campus community for getting outside, learning trail
              skills, and exploring western Pennsylvania together.
            </p>
            <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
              <div className="flex gap-3">
                <Icon name="calendar" size={18} />
                <div>
                  <div className="text-sm font-bold">Meeting frequency</div>
                  <div className="text-xs text-slate-500">
                    Every other Tuesday at 7:00 PM
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <Icon name="map" size={18} />
                <div>
                  <div className="text-sm font-bold">Typical activities</div>
                  <div className="text-xs text-slate-500">
                    Day hikes, climbing, camping, and skills workshops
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
                    outdoors@andrew.cmu.edu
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
    <div>
      <div className="bg-gradient-to-br from-blue-600 to-violet-700 px-5 pb-8 pt-8 text-white">
        <div className="text-xs font-bold uppercase tracking-widest text-white/70">
          {community.affiliation}
        </div>
        <div className="mt-2 text-3xl font-extrabold">{community.name}</div>
        <p className="mt-3 leading-6 text-white/80">{community.description}</p>
        <div className="mt-5 flex items-center justify-between text-sm">
          <span>{community.members.toLocaleString()} members</span>
          {status === "available" ? (
            <button
              className="rounded-full bg-white px-4 py-2 font-bold text-blue-700"
              onClick={onJoin}
            >
              Request to join
            </button>
          ) : (
            <span className="rounded-full bg-white/20 px-4 py-2 font-bold">
              {status === "joined" ? "Member" : "Approval pending"}
            </span>
          )}
        </div>
      </div>
      <div className="p-4">
        {status === "joined" ? (
          <>
            <div className="rounded-2xl bg-white p-4">
              <textarea
                className="min-h-20 w-full resize-none bg-transparent text-sm outline-none"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Share something with the group…"
              />
              <div className="flex justify-end">
                <button
                  className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
                  disabled={!draft.trim()}
                  onClick={onPost}
                >
                  Post
                </button>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {posts.map((post: string, i: number) => (
                <div className="rounded-2xl bg-white p-4" key={`${post}-${i}`}>
                  <div className="flex items-center gap-2">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-violet-500 text-xs font-bold text-white">
                      {i ? "MC" : "YU"}
                    </span>
                    <div>
                      <div className="text-sm font-bold">
                        {i ? "Maya Chen" : "You"}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Member · Just now
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-6">{post}</p>
                  <div className="mt-3 flex gap-5 border-t border-slate-100 pt-3">
                    <button
                      className="flex items-center gap-1 text-xs font-bold"
                      onClick={onReact}
                    >
                      <Icon name="heart" size={16} />
                      React
                    </button>
                    <button
                      className="flex items-center gap-1 text-xs font-bold"
                      onClick={onShare}
                    >
                      <Icon name="share" size={15} />
                      Share event
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <EmptyState
            title={
              status === "pending" ? "Request pending" : "Members-only posts"
            }
            text={
              status === "pending"
                ? "An admin will review your request soon."
                : "Join this community to see private posts and share events."
            }
            action={status === "pending" ? "Got it" : "Request to join"}
            onAction={onJoin}
          />
        )}
      </div>
    </div>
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

function OrganizerView({ name, events, onOpen, onCreate }: any) {
  const list = events.length ? events : initialEvents.slice(0, 2)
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
          <span className="verified h-5 w-5">
            <Icon name="check" size={11} />
          </span>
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

function CreateEventSheet({ onClose, onPublish, organizer }: any) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    address: "",
    category: "Technology",
    affiliation: "Carnegie Mellon University",
    image: photos.city,
  })
  const [errors, setErrors] = useState<string[]>([])
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const missing = ["title", "description", "date", "time", "address"].filter(
      (key) => !form[(key as keyof typeof form)],
    )
    setErrors(missing)
    if (!missing.length)
      onPublish({
        id: Date.now(),
        title: form.title,
        description: form.description,
        date: form.date,
        time: form.time,
        location: form.address,
        distance: 0.5,
        tags: [form.category],
        organizer,
        affiliation: form.affiliation,
        verified: true,
        image: form.image,
        friends: [],
      })
  }
  return (
    <Sheet title="Create Event" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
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
        {errors.length > 0 && (
          <div className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
            Please complete all required fields.
          </div>
        )}
        <button className="primary-button" type="submit">
          Publish event
        </button>
      </form>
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

function BusinessDetails({ business, saved, onSave, onShare }: any) {
  return (
    <div className="bg-white pb-10">
      <img src={business.image} className="h-72 w-full object-cover" alt="" />
      <div className="px-5 pt-6">
        <div className="text-sm font-bold uppercase tracking-widest text-blue-600">
          {business.category}
        </div>
        <div className="mt-2 text-3xl font-extrabold tracking-tight">
          {business.name}
        </div>
        <div className="mt-2 flex items-center gap-1 text-sm text-slate-500">
          <Icon name="pin" size={16} />
          {business.distance} mi · {business.address}
        </div>
        <p className="mt-6 leading-7 text-slate-600">{business.description}</p>
        {business.deal && (
          <div className="mt-6 rounded-2xl bg-emerald-50 p-4">
            <div className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Current deal
            </div>
            <div className="mt-1 font-extrabold text-emerald-950">
              {business.deal}
            </div>
          </div>
        )}
        <div className="mt-6 grid grid-cols-2 gap-3">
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
        <div className="section">
          <div className="section-title">Latest posts</div>
          <div className="mt-3 rounded-2xl bg-slate-50 p-4 text-sm leading-6">
            Spring menu is here. Stop by this week for new seasonal specials.
          </div>
        </div>
      </div>
    </div>
  )
}

function ProfileView({
  interests,
  location,
  savedCount,
  joined,
  posts,
  onEdit,
  onNotifications,
  onCommunity,
}: any) {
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
      <div className="px-4 pb-8">
        <div className="rounded-[24px] bg-white p-5 text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-blue-600 text-xl font-extrabold text-white">
            YU
          </div>
          <div className="mt-3 text-xl font-extrabold">Your profile</div>
          <div className="mt-1 text-sm text-slate-500">
            {location}, Pittsburgh
          </div>
          <div className="mt-5 grid grid-cols-3 divide-x divide-slate-200">
            <Stat value={savedCount} label="Saved" />
            <Stat value={joined} label="Groups" />
            <Stat value={posts.length} label="Posts" />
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
          <button className="profile-row" onClick={onCommunity}>
            <span className="profile-icon">
              <Icon name="people" size={19} />
            </span>
            <span>Joined communities</span>
            <Icon name="chevron" size={18} />
          </button>
          <button
            className="profile-row"
            onClick={() =>
              document
                .getElementById("personal-posts")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            <span className="profile-icon">
              <Icon name="pencil" size={19} />
            </span>
            <span>Personal posts</span>
            <Icon name="chevron" size={18} />
          </button>
        </div>
        <div id="personal-posts" className="mt-6">
          <div className="section-title">Your posts</div>
          <div className="mt-3 rounded-2xl bg-white p-4 text-sm text-slate-600">
            {posts[0] || "You haven’t posted yet."}
          </div>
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
