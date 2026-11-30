import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  AppState,
  AppAction,
  AccountType,
  OrgCategory,
  CommunityStatus,
  FriendStatus,
  CommunityPost,
  Event,
  EventCollection,
} from "../types";
import {
  DEFAULT_SAVED_EVENT_IDS,
  DEFAULT_BUSINESS_SAVED_IDS,
  DEFAULT_COMMUNITY_STATES,
  DEFAULT_ATTENDED_IDS,
  DEFAULT_INTERESTED_IDS,
  DEFAULT_ORG_EVENTS,
  buildDefaultOrgCollections,
  COMMUNITY_POSTS,
  FRIEND_PROFILES,
} from "../data/seed";
import { loadAllState, saveState } from "../utils/storage";

function buildInitialFriendStates(): Record<string, FriendStatus> {
  const states: Record<string, FriendStatus> = {};
  for (const p of FRIEND_PROFILES) {
    states[p.id] = p.defaultStatus;
  }
  return states;
}

const initialState: AppState = {
  onboarded: false,
  accountType: "individual",
  selectedInterests: [],
  location: "Oakland, Pittsburgh",
  savedEventIds: DEFAULT_SAVED_EVENT_IDS,
  interestedEventIds: DEFAULT_INTERESTED_IDS,
  attendedEventIds: DEFAULT_ATTENDED_IDS,
  reminderEventIds: [],
  businessSavedIds: DEFAULT_BUSINESS_SAVED_IDS,
  registeredBusinessIds: [],
  communityStates: DEFAULT_COMMUNITY_STATES,
  friendStates: buildInitialFriendStates(),
  communityPosts: COMMUNITY_POSTS,
  likedPostIds: [],
  pushEnabled: true,
  inAppEnabled: true,
  orgName: "",
  orgCategory: "",
  orgBio: "",
  orgEvents: [],
  orgCollections: [],
};

function toggle(arr: number[], id: number): number[] {
  return arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id];
}

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "HYDRATE":
      return { ...state, ...action.payload };

    case "COMPLETE_ONBOARDING":
      return {
        ...state,
        onboarded: true,
        accountType: action.accountType,
        selectedInterests: action.interests,
        location: action.location,
        pushEnabled: action.pushEnabled,
        inAppEnabled: action.inAppEnabled,
        orgName: action.orgName ?? state.orgName,
        orgCategory: action.orgCategory ?? state.orgCategory,
        orgBio: action.orgBio ?? state.orgBio,
        orgEvents:
          action.accountType === "organization" && state.orgEvents.length === 0
            ? DEFAULT_ORG_EVENTS
            : state.orgEvents,
        orgCollections:
          action.accountType === "organization" && state.orgCollections.length === 0
            ? buildDefaultOrgCollections(action.orgName ?? state.orgName)
            : state.orgCollections,
      };

    // Back to the seed data with onboarding not completed (like a fresh install).
    case "RESET_ALL":
      return initialState;

    case "TOGGLE_SAVED_EVENT":
      return { ...state, savedEventIds: toggle(state.savedEventIds, action.id) };

    case "TOGGLE_INTERESTED":
      return { ...state, interestedEventIds: toggle(state.interestedEventIds, action.id) };

    case "TOGGLE_ATTENDED":
      return { ...state, attendedEventIds: toggle(state.attendedEventIds, action.id) };

    case "TOGGLE_REMINDER":
      return { ...state, reminderEventIds: toggle(state.reminderEventIds, action.id) };

    case "TOGGLE_BUSINESS_SAVED":
      return { ...state, businessSavedIds: toggle(state.businessSavedIds, action.id) };

    case "TOGGLE_BUSINESS_REGISTERED":
      return { ...state, registeredBusinessIds: toggle(state.registeredBusinessIds, action.id) };

    case "SET_COMMUNITY_STATUS":
      return {
        ...state,
        communityStates: { ...state.communityStates, [action.id]: action.status },
      };

    case "SET_FRIEND_STATUS":
      return {
        ...state,
        friendStates: { ...state.friendStates, [action.id]: action.status },
      };

    case "TOGGLE_POST_LIKE":
      return {
        ...state,
        likedPostIds: state.likedPostIds.includes(action.postId)
          ? state.likedPostIds.filter((id) => id !== action.postId)
          : [...state.likedPostIds, action.postId],
      };

    case "ADD_CONTRIBUTION": {
      const posts = state.communityPosts.map((p: CommunityPost) =>
        p.id === action.postId
          ? { ...p, contributions: [...p.contributions, action.contribution] }
          : p
      );
      return { ...state, communityPosts: posts };
    }

    case "TOGGLE_PUSH":
      return { ...state, pushEnabled: !state.pushEnabled };

    case "TOGGLE_IN_APP":
      return { ...state, inAppEnabled: !state.inAppEnabled };

    case "SET_INTERESTS":
      return { ...state, selectedInterests: action.interests };

    case "CREATE_EVENT":
      return { ...state, orgEvents: [...state.orgEvents, action.event] };

    case "UPDATE_EVENT":
      return {
        ...state,
        orgEvents: state.orgEvents.map((e) => e.id === action.event.id ? action.event : e),
      };

    case "DELETE_EVENT":
      return {
        ...state,
        orgEvents: state.orgEvents.filter((e) => e.id !== action.eventId),
        orgCollections: state.orgCollections.map((collection) => ({
          ...collection,
          eventIds: collection.eventIds.filter((id) => id !== action.eventId),
        })),
      };

    case "CREATE_EVENT_COLLECTION":
      return { ...state, orgCollections: [...state.orgCollections, action.collection] };

    case "UPDATE_EVENT_COLLECTION":
      return {
        ...state,
        orgCollections: state.orgCollections.map((collection) =>
          collection.id === action.collection.id ? action.collection : collection
        ),
      };

    case "DELETE_EVENT_COLLECTION":
      return {
        ...state,
        orgCollections: state.orgCollections.filter(
          (collection) => collection.id !== action.collectionId
        ),
      };

    case "ADD_EVENT_TO_COLLECTION":
      return {
        ...state,
        orgCollections: state.orgCollections.map((collection) =>
          collection.id === action.collectionId &&
          !collection.eventIds.includes(action.eventId)
            ? { ...collection, eventIds: [...collection.eventIds, action.eventId] }
            : collection
        ),
      };

    case "REMOVE_EVENT_FROM_COLLECTION":
      return {
        ...state,
        orgCollections: state.orgCollections.map((collection) =>
          collection.id === action.collectionId
            ? {
                ...collection,
                eventIds: collection.eventIds.filter((id) => id !== action.eventId),
              }
            : collection
        ),
      };

    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  /** False until saved state has loaded; avoids flashing onboarding on launch. */
  isHydrated: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const hydrated = useRef(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate from AsyncStorage on mount
  useEffect(() => {
    loadAllState().then((stored) => {
      const patch: Partial<AppState> = {};
      if (stored.onboarded !== null) patch.onboarded = stored.onboarded as boolean;
      if (stored.accountType !== null) patch.accountType = stored.accountType as AccountType;
      if (stored.interests !== null) patch.selectedInterests = stored.interests as string[];
      if (stored.location !== null) patch.location = stored.location as string;
      if (stored.savedEventIds !== null) patch.savedEventIds = stored.savedEventIds as number[];
      if (stored.interestedEventIds !== null) patch.interestedEventIds = stored.interestedEventIds as number[];
      if (stored.attendedEventIds !== null) patch.attendedEventIds = stored.attendedEventIds as number[];
      if (stored.reminderEventIds !== null) patch.reminderEventIds = stored.reminderEventIds as number[];
      if (stored.businessSavedIds !== null) patch.businessSavedIds = stored.businessSavedIds as number[];
      if (stored.registeredBusinessIds !== null) patch.registeredBusinessIds = stored.registeredBusinessIds as number[];
      if (stored.communityStates !== null) patch.communityStates = stored.communityStates as Record<number, CommunityStatus>;
      if (stored.friendStates !== null) patch.friendStates = stored.friendStates as Record<string, FriendStatus>;
      if (stored.communityPosts !== null) patch.communityPosts = stored.communityPosts as CommunityPost[];
      if (stored.likedPostIds !== null) patch.likedPostIds = stored.likedPostIds as string[];
      if (stored.pushEnabled !== null) patch.pushEnabled = stored.pushEnabled as boolean;
      if (stored.inAppEnabled !== null) patch.inAppEnabled = stored.inAppEnabled as boolean;
      if (stored.orgName !== null) patch.orgName = stored.orgName as string;
      if (stored.orgCategory !== null) patch.orgCategory = stored.orgCategory as OrgCategory | "";
      if (stored.orgBio !== null) patch.orgBio = stored.orgBio as string;
      if (stored.orgEvents !== null) patch.orgEvents = stored.orgEvents as Event[];
      if (stored.orgCollections !== null) {
        patch.orgCollections = stored.orgCollections as EventCollection[];
      }
      dispatch({ type: "HYDRATE", payload: patch });
      hydrated.current = true;
      setIsHydrated(true);
    });
  }, []);

  // Persist state changes after hydration
  useEffect(() => {
    if (!hydrated.current) return;
    saveState({
      onboarded: state.onboarded,
      accountType: state.accountType,
      selectedInterests: state.selectedInterests,
      location: state.location,
      savedEventIds: state.savedEventIds,
      interestedEventIds: state.interestedEventIds,
      attendedEventIds: state.attendedEventIds,
      reminderEventIds: state.reminderEventIds,
      businessSavedIds: state.businessSavedIds,
      registeredBusinessIds: state.registeredBusinessIds,
      communityStates: state.communityStates as Record<number, string>,
      friendStates: state.friendStates as Record<string, string>,
      communityPosts: state.communityPosts,
      likedPostIds: state.likedPostIds,
      pushEnabled: state.pushEnabled,
      inAppEnabled: state.inAppEnabled,
      orgName: state.orgName,
      orgCategory: state.orgCategory,
      orgBio: state.orgBio,
      orgEvents: state.orgEvents,
      orgCollections: state.orgCollections,
    });
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch, isHydrated }}>{children}</AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
