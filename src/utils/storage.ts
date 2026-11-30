import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  onboarded: "around-onboarded",
  accountType: "around-account-type",
  interests: "around-interests",
  location: "around-location",
  savedEventIds: "around-saved",
  interestedEventIds: "around-interested",
  attendedEventIds: "around-attended",
  reminderEventIds: "around-reminders",
  businessSavedIds: "around-business-saved",
  registeredBusinessIds: "around-local-registered",
  communityStates: "around-communities",
  friendStates: "around-friends",
  communityPosts: "around-community-posts",
  likedPostIds: "around-liked-posts",
  pushEnabled: "around-push",
  inAppEnabled: "around-in-app",
  orgName: "around-org-name",
  orgCategory: "around-org-category",
  orgBio: "around-org-bio",
  orgEvents: "around-org-events",
  orgCollections: "around-org-collections",
} as const;

async function getItem<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function setItem<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore write errors in demo
  }
}

export async function loadAllState() {
  const [
    onboarded,
    accountType,
    interests,
    location,
    savedEventIds,
    interestedEventIds,
    attendedEventIds,
    reminderEventIds,
    businessSavedIds,
    registeredBusinessIds,
    communityStates,
    friendStates,
    communityPosts,
    likedPostIds,
    pushEnabled,
    inAppEnabled,
    orgName,
    orgCategory,
    orgBio,
    orgEvents,
    orgCollections,
  ] = await Promise.all([
    getItem<boolean>(KEYS.onboarded),
    getItem<string>(KEYS.accountType),
    getItem<string[]>(KEYS.interests),
    getItem<string>(KEYS.location),
    getItem<number[]>(KEYS.savedEventIds),
    getItem<number[]>(KEYS.interestedEventIds),
    getItem<number[]>(KEYS.attendedEventIds),
    getItem<number[]>(KEYS.reminderEventIds),
    getItem<number[]>(KEYS.businessSavedIds),
    getItem<number[]>(KEYS.registeredBusinessIds),
    getItem<Record<number, string>>(KEYS.communityStates),
    getItem<Record<string, string>>(KEYS.friendStates),
    getItem<unknown[]>(KEYS.communityPosts),
    getItem<string[]>(KEYS.likedPostIds),
    getItem<boolean>(KEYS.pushEnabled),
    getItem<boolean>(KEYS.inAppEnabled),
    getItem<string>(KEYS.orgName),
    getItem<string>(KEYS.orgCategory),
    getItem<string>(KEYS.orgBio),
    getItem<unknown[]>(KEYS.orgEvents),
    getItem<unknown[]>(KEYS.orgCollections),
  ]);

  return {
    onboarded,
    accountType,
    interests,
    location,
    savedEventIds,
    interestedEventIds,
    attendedEventIds,
    reminderEventIds,
    businessSavedIds,
    registeredBusinessIds,
    communityStates,
    friendStates,
    communityPosts,
    likedPostIds,
    pushEnabled,
    inAppEnabled,
    orgName,
    orgCategory,
    orgBio,
    orgEvents,
    orgCollections,
  };
}

export async function saveState(state: {
  onboarded: boolean;
  accountType: string;
  selectedInterests: string[];
  location: string;
  savedEventIds: number[];
  interestedEventIds: number[];
  attendedEventIds: number[];
  reminderEventIds: number[];
  businessSavedIds: number[];
  registeredBusinessIds: number[];
  communityStates: Record<number, string>;
  friendStates: Record<string, string>;
  communityPosts: unknown[];
  likedPostIds: string[];
  pushEnabled: boolean;
  inAppEnabled: boolean;
  orgName: string;
  orgCategory: string;
  orgBio: string;
  orgEvents: unknown[];
  orgCollections: unknown[];
}): Promise<void> {
  await Promise.all([
    setItem(KEYS.onboarded, state.onboarded),
    setItem(KEYS.accountType, state.accountType),
    setItem(KEYS.interests, state.selectedInterests),
    setItem(KEYS.location, state.location),
    setItem(KEYS.savedEventIds, state.savedEventIds),
    setItem(KEYS.interestedEventIds, state.interestedEventIds),
    setItem(KEYS.attendedEventIds, state.attendedEventIds),
    setItem(KEYS.reminderEventIds, state.reminderEventIds),
    setItem(KEYS.businessSavedIds, state.businessSavedIds),
    setItem(KEYS.registeredBusinessIds, state.registeredBusinessIds),
    setItem(KEYS.communityStates, state.communityStates),
    setItem(KEYS.friendStates, state.friendStates),
    setItem(KEYS.communityPosts, state.communityPosts),
    setItem(KEYS.likedPostIds, state.likedPostIds),
    setItem(KEYS.pushEnabled, state.pushEnabled),
    setItem(KEYS.inAppEnabled, state.inAppEnabled),
    setItem(KEYS.orgName, state.orgName),
    setItem(KEYS.orgCategory, state.orgCategory),
    setItem(KEYS.orgBio, state.orgBio),
    setItem(KEYS.orgEvents, state.orgEvents),
    setItem(KEYS.orgCollections, state.orgCollections),
  ]);
}
