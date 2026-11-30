import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useApp } from "../context/AppContext";
import { EVENTS } from "../data/seed";
import NotificationsSheet from "../components/NotificationsSheet";
import BottomSheet from "../components/BottomSheet";
import { INTERESTS as ALL_INTERESTS } from "../constants/onboarding";
import { getOrganizationId } from "../utils/organizations";
import type { RootStackParamList } from "../../App";

const RESET_MESSAGE =
  "This resets the app to its starting sample data: saved events, groups, friends, and settings. You'll go through onboarding again.";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [notifVisible, setNotifVisible] = useState(false);
  const [confirmResetVisible, setConfirmResetVisible] = useState(false);

  const isOrg = state.accountType === "organization";
  const joinedGroupCount = Object.values(state.communityStates).filter((s) => s === "joined").length;
  const totalSaved = state.savedEventIds.length + state.businessSavedIds.length;

  const allEvents = [...EVENTS, ...state.orgEvents];
  const attendedEvents = allEvents.filter((e) => state.attendedEventIds.includes(e.id));
  const interestedEvents = allEvents.filter((e) => state.interestedEventIds.includes(e.id));
  const profileCollections = isOrg
    ? state.orgCollections.filter(
        (collection) => collection.organizationId === getOrganizationId(state.orgName)
      )
    : state.orgCollections;

  function toggleInterest(interest: string) {
    const current = state.selectedInterests;
    const next = current.includes(interest)
      ? current.filter((i) => i !== interest)
      : [...current, interest];
    dispatch({ type: "SET_INTERESTS", interests: next });
  }

  function restartOnboarding() {
    setConfirmResetVisible(false);
    dispatch({ type: "RESET_ALL" });
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
        <TouchableOpacity onPress={() => setNotifVisible(true)} style={styles.notifBtn}>
          <Ionicons name="notifications-outline" size={22} color="#334155" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Avatar + name */}
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>Y</Text>
          </View>
          <Text style={styles.name}>You</Text>
          <Text style={styles.location}>
            <Ionicons name="location-outline" size={13} color="#64748b" /> {state.location}
          </Text>
        </View>

        {/* Stats */}
        {isOrg ? (
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{state.orgEvents.length}</Text>
              <Text style={styles.statLabel}>Published</Text>
            </View>
          </View>
        ) : (
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{totalSaved}</Text>
              <Text style={styles.statLabel}>Saved</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>{joinedGroupCount}</Text>
              <Text style={styles.statLabel}>Groups</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>{attendedEvents.length}</Text>
              <Text style={styles.statLabel}>Attended</Text>
            </View>
          </View>
        )}

        {/* Org info or interests */}
        {isOrg ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Org Info</Text>
            {state.orgName ? (
              <View style={styles.orgInfoRow}>
                <Ionicons name="business-outline" size={16} color="#64748b" />
                <Text style={styles.orgInfoText}>{state.orgName}</Text>
              </View>
            ) : null}
            {state.orgCategory ? (
              <View style={styles.orgInfoRow}>
                <Ionicons name="pricetag-outline" size={16} color="#64748b" />
                <Text style={styles.orgInfoText}>{state.orgCategory}</Text>
              </View>
            ) : null}
            {state.orgBio ? (
              <Text style={styles.orgBio}>{state.orgBio}</Text>
            ) : null}
          </View>
        ) : (
          <>
            {/* Interests */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Interests</Text>
              <View style={styles.interestsGrid}>
                {ALL_INTERESTS.map((interest) => {
                  const active = state.selectedInterests.includes(interest);
                  return (
                    <TouchableOpacity
                      key={interest}
                      style={[styles.interestChip, active && styles.activeChip]}
                      onPress={() => toggleInterest(interest)}
                    >
                      <Text style={[styles.interestText, active && styles.activeChipText]}>
                        {interest}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Interested events */}
            {interestedEvents.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="heart" size={15} color="#e11d48" />
                  <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Interested In</Text>
                </View>
                {interestedEvents.map((event) => (
                  <TouchableOpacity key={event.id} style={styles.eventRow}
                    onPress={() => navigation.navigate("EventDetail", { eventId: event.id })}>
                    <Image source={{ uri: event.image }} style={styles.eventRowThumb} contentFit="cover" />
                    <View style={styles.eventRowInfo}>
                      <Text style={styles.eventRowTitle} numberOfLines={1}>{event.title}</Text>
                      <Text style={styles.eventRowMeta}>{event.date} · {event.location}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* History */}
            {attendedEvents.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Attendance History</Text>
                {attendedEvents.map((event) => (
                  <TouchableOpacity key={event.id} style={styles.historyRow}
                    onPress={() => navigation.navigate("EventDetail", { eventId: event.id, pastEvent: true })}>
                    <View style={styles.historyDot} />
                    <View style={styles.historyInfo}>
                      <Text style={styles.historyTitle}>{event.title}</Text>
                      <Text style={styles.historyMeta}>{event.date} · {event.location}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}

        <View style={styles.section}>
          <View style={styles.collectionSectionHeader}>
            <View style={styles.collectionTitleRow}>
              <Ionicons name="albums-outline" size={16} color="#2563eb" />
              <Text style={[styles.sectionTitle, styles.collectionSectionTitle]}>
                Collections
              </Text>
            </View>
            {isOrg && (
              <TouchableOpacity
                onPress={() => navigation.navigate("OrganizationCollections")}
                accessibilityRole="button"
                accessibilityLabel="Manage organization collections"
              >
                <Text style={styles.manageCollections}>Manage</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.collectionDescription}>
            Public event lists curated by {state.orgName || "local organizations"}.
          </Text>
          {profileCollections.length > 0 ? profileCollections.map((collection) => (
            <TouchableOpacity
              key={collection.id}
              style={styles.collectionRow}
              onPress={() => navigation.navigate("CollectionDetail", { collectionId: collection.id })}
              accessibilityRole="button"
              accessibilityLabel={`Open collection ${collection.title}`}
            >
              <View style={styles.collectionIcon}>
                <Ionicons name="albums-outline" size={18} color="#2563eb" />
              </View>
              <View style={styles.eventRowInfo}>
                <Text style={styles.eventRowTitle} numberOfLines={1}>{collection.title}</Text>
                <Text style={styles.eventRowMeta} numberOfLines={1}>
                  {state.orgName || "Organization"} · {collection.eventIds.length} events
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
            </TouchableOpacity>
          )) : (
            <Text style={styles.noCollections}>
              {isOrg ? "Create a collection to share your event recommendations." : "No public collections yet."}
            </Text>
          )}
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <TouchableOpacity style={styles.settingRow} onPress={() => setNotifVisible(true)}>
            <Ionicons name="notifications-outline" size={18} color="#334155" />
            <Text style={styles.settingLabel}>Notifications</Text>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" style={styles.settingChevron} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingRow} onPress={() => setConfirmResetVisible(true)}>
            <Ionicons name="refresh-outline" size={18} color="#334155" />
            <Text style={styles.settingLabel}>Restart Onboarding</Text>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" style={styles.settingChevron} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* In-app confirm (a browser dialog would appear outside the phone frame on web). */}
      <BottomSheet
        visible={confirmResetVisible}
        onClose={() => setConfirmResetVisible(false)}
        title="Restart onboarding?"
      >
        <Text style={styles.confirmText}>{RESET_MESSAGE}</Text>
        <TouchableOpacity style={styles.confirmDanger} onPress={restartOnboarding}>
          <Text style={styles.confirmDangerText}>Restart</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.confirmCancel} onPress={() => setConfirmResetVisible(false)}>
          <Text style={styles.confirmCancelText}>Cancel</Text>
        </TouchableOpacity>
      </BottomSheet>

      <NotificationsSheet
        visible={notifVisible}
        onClose={() => setNotifVisible(false)}
        pushEnabled={state.pushEnabled}
        inAppEnabled={state.inAppEnabled}
        onTogglePush={() => dispatch({ type: "TOGGLE_PUSH" })}
        onToggleInApp={() => dispatch({ type: "TOGGLE_IN_APP" })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  confirmText: {
    fontSize: 14,
    lineHeight: 20,
    color: "#475569",
    marginTop: 8,
    marginBottom: 20,
  },
  confirmDanger: {
    backgroundColor: "#dc2626",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  confirmDangerText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  confirmCancel: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  confirmCancelText: {
    color: "#334155",
    fontSize: 15,
    fontWeight: "600",
  },
  container: {
    flex: 1,
    backgroundColor: "#f7f8fa",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
  },
  notifBtn: {
    padding: 6,
  },
  scroll: {
    paddingBottom: 48,
  },
  profileSection: {
    alignItems: "center",
    paddingVertical: 28,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
  },
  name: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0f172a",
  },
  location: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 4,
  },
  stats: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 16,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  stat: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
  },
  statLabel: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 4,
  },
  section: {
    backgroundColor: "#fff",
    marginBottom: 10,
    padding: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#f1f5f9",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 12,
  },
  interestsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  interestChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  activeChip: {
    backgroundColor: "#2563eb",
    borderColor: "#2563eb",
  },
  interestText: {
    fontSize: 13,
    color: "#475569",
    fontWeight: "500",
  },
  activeChipText: {
    color: "#fff",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  collectionSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  collectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  collectionSectionTitle: {
    marginBottom: 0,
  },
  manageCollections: {
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "700",
  },
  collectionDescription: {
    color: "#64748b",
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 8,
  },
  collectionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  collectionIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#eff6ff",
    alignItems: "center",
    justifyContent: "center",
  },
  noCollections: {
    color: "#64748b",
    fontSize: 13,
    lineHeight: 19,
    paddingVertical: 8,
  },
  eventRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  eventRowThumb: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: "#e2e8f0",
  },
  eventRowInfo: { flex: 1 },
  eventRowTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0f172a",
  },
  eventRowMeta: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 10,
  },
  historyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#2563eb",
  },
  historyInfo: { flex: 1 },
  historyTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0f172a",
  },
  historyMeta: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    gap: 12,
  },
  settingLabel: {
    flex: 1,
    fontSize: 14,
    color: "#0f172a",
    fontWeight: "500",
  },
  settingChevron: {
    marginLeft: "auto",
  },
  orgInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  orgInfoText: {
    fontSize: 14,
    color: "#334155",
    fontWeight: "500",
  },
  orgBio: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 20,
    marginTop: 6,
  },
});
