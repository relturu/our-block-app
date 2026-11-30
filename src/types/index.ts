export type Category =
  | "Music"
  | "Food"
  | "Arts"
  | "Outdoors"
  | "Sports"
  | "Volunteering"
  | "Technology";

export type SavedGroup =
  | "Music"
  | "Food"
  | "Exercise"
  | "Arts"
  | "Technology"
  | "Volunteering"
  | "Other";

export type FriendStatus = "friend" | "pending" | "incoming" | "suggested";
export type CommunityStatus = "joined" | "pending" | "available";
export type SortOption = "default" | "distance" | "az" | "za";
export type ContributionTag = "Tip" | "Question" | "Update" | "Photo";

export interface Event {
  id: number;
  title: string;
  date: string;
  time: string;
  location: string;
  distance: number;
  tags: Category[];
  organizer: string;
  description: string;
  image: string;
  friends: string[];
  past?: boolean;
}

export interface EventCollection {
  id: string;
  organizationId: string;
  title: string;
  description: string;
  eventIds: number[];
}

export interface Business {
  id: number;
  name: string;
  postTitle: string;
  category: string;
  postDate: string;
  registrationRequired: boolean;
  distance: number;
  image: string;
  address: string;
  description: string;
}

export interface Community {
  id: number;
  name: string;
  affiliation: string;
  description: string;
  members: number;
  image: string; // banner / thumbnail photo URL
}

export interface UserContribution {
  id: string;
  author: string;
  authorRole: "Member" | "Manager";
  text: string;
  tag?: ContributionTag;
  createdAt: string;
  isMine?: boolean;
}

export interface CommunityPost {
  id: string;
  communityId: number;
  title: string;
  content: string;
  publisherName: string;
  pinned?: boolean;
  eventRef?: {
    date: string;
    title: string;
    location: string;
    image: string;
  };
  reactions: number;
  contributions: UserContribution[];
}

export interface FriendProfile {
  id: string;
  name: string;
  handle: string;
  neighborhood: string;
  avatar: string;
  interests: string[];
  groupIds: number[];
  savedEventIds: number[];
  defaultStatus: FriendStatus;
}

export type AccountType = "individual" | "organization";
export type OrgCategory = "Club" | "Business" | "Nonprofit" | "University" | "Government" | "Other";

export interface AppState {
  onboarded: boolean;
  accountType: AccountType;
  selectedInterests: string[];
  location: string;
  savedEventIds: number[];
  interestedEventIds: number[];
  attendedEventIds: number[];
  reminderEventIds: number[];
  businessSavedIds: number[];
  registeredBusinessIds: number[];
  communityStates: Record<number, CommunityStatus>;
  friendStates: Record<string, FriendStatus>;
  communityPosts: CommunityPost[];
  likedPostIds: string[];
  pushEnabled: boolean;
  inAppEnabled: boolean;
  orgName: string;
  orgCategory: OrgCategory | "";
  orgBio: string;
  orgEvents: Event[];
  orgCollections: EventCollection[];
}

export type AppAction =
  | { type: "HYDRATE"; payload: Partial<AppState> }
  | {
      type: "COMPLETE_ONBOARDING";
      accountType: AccountType;
      interests: string[];
      location: string;
      pushEnabled: boolean;
      inAppEnabled: boolean;
      orgName?: string;
      orgCategory?: OrgCategory | "";
      orgBio?: string;
    }
  | { type: "RESET_ALL" }
  | { type: "TOGGLE_SAVED_EVENT"; id: number }
  | { type: "TOGGLE_INTERESTED"; id: number }
  | { type: "TOGGLE_ATTENDED"; id: number }
  | { type: "TOGGLE_REMINDER"; id: number }
  | { type: "TOGGLE_BUSINESS_SAVED"; id: number }
  | { type: "TOGGLE_BUSINESS_REGISTERED"; id: number }
  | { type: "SET_COMMUNITY_STATUS"; id: number; status: CommunityStatus }
  | { type: "SET_FRIEND_STATUS"; id: string; status: FriendStatus }
  | { type: "ADD_CONTRIBUTION"; postId: string; contribution: UserContribution }
  | { type: "TOGGLE_POST_LIKE"; postId: string }
  | { type: "TOGGLE_PUSH" }
  | { type: "TOGGLE_IN_APP" }
  | { type: "SET_INTERESTS"; interests: string[] }
  | { type: "CREATE_EVENT"; event: Event }
  | { type: "UPDATE_EVENT"; event: Event }
  | { type: "DELETE_EVENT"; eventId: number }
  | { type: "CREATE_EVENT_COLLECTION"; collection: EventCollection }
  | { type: "UPDATE_EVENT_COLLECTION"; collection: EventCollection }
  | { type: "DELETE_EVENT_COLLECTION"; collectionId: string }
  | { type: "ADD_EVENT_TO_COLLECTION"; collectionId: string; eventId: number }
  | { type: "REMOVE_EVENT_FROM_COLLECTION"; collectionId: string; eventId: number };
