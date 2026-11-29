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
  pushEnabled: "around-push",
  inAppEnabled: "around-in-app",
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
    pushEnabled,
    inAppEnabled,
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
    getItem<boolean>(KEYS.pushEnabled),
    getItem<boolean>(KEYS.inAppEnabled),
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
    pushEnabled,
    inAppEnabled,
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
  pushEnabled: boolean;
  inAppEnabled: boolean;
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
    setItem(KEYS.pushEnabled, state.pushEnabled),
    setItem(KEYS.inAppEnabled, state.inAppEnabled),
  ]);
}
