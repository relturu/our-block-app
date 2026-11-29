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
import { useApp } from "../context/AppContext";
import { EVENTS } from "../data/seed";
import NotificationsSheet from "../components/NotificationsSheet";
import BottomSheet from "../components/BottomSheet";
import { INTERESTS as ALL_INTERESTS } from "../constants/onboarding";

const RESET_MESSAGE =
  "This resets the app to its starting sample data: saved events, groups, friends, and settings. You'll go through onboarding again.";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();
  const [notifVisible, setNotifVisible] = useState(false);
  const [confirmResetVisible, setConfirmResetVisible] = useState(false);

  const joinedGroupCount = Object.values(state.communityStates).filter((s) => s === "joined").length;
  const totalSaved = state.savedEventIds.length + state.businessSavedIds.length;

  const attendedEvents = EVENTS.filter((e) => state.attendedEventIds.includes(e.id));
  const interestedEvents = EVENTS.filter((e) => state.interestedEventIds.includes(e.id));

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
              <Text style={styles.sectionTitle}>Interested In</Text>
            </View>
            {interestedEvents.map((event) => (
              <View key={event.id} style={styles.interestedRow}>
                <Image source={{ uri: event.image }} style={styles.interestedThumb} contentFit="cover" />
                <View style={styles.interestedInfo}>
                  <Text style={styles.interestedTitle} numberOfLines={1}>{event.title}</Text>
                  <Text style={styles.interestedMeta}>{event.date} · {event.location}</Text>
                  <View style={styles.interestedTags}>
                    {event.tags.slice(0, 2).map((tag) => (
                      <View key={tag} style={styles.interestedTag}>
                        <Text style={styles.interestedTagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* History */}
        {attendedEvents.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Attendance History</Text>
            {attendedEvents.map((event) => (
              <View key={event.id} style={styles.historyRow}>
                <View style={styles.historyDot} />
                <View style={styles.historyInfo}>
                  <Text style={styles.historyTitle}>{event.title}</Text>
                  <Text style={styles.historyMeta}>{event.date} · {event.location}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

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
  interestedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  interestedThumb: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: "#e2e8f0",
  },
  interestedInfo: {
    flex: 1,
  },
  interestedTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0f172a",
  },
  interestedMeta: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  interestedTags: {
    flexDirection: "row",
    gap: 4,
    marginTop: 4,
  },
  interestedTag: {
    backgroundColor: "#eff6ff",
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  interestedTagText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#2563eb",
  },
  historyRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
    gap: 10,
  },
  historyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#2563eb",
    marginTop: 5,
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
});
