import React from "react";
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
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useApp } from "../context/AppContext";
import { FRIEND_PROFILES, EVENTS, COMMUNITIES } from "../data/seed";
import EventCard from "../components/EventCard";
import type { FriendStatus } from "../types";
import type { RootStackParamList } from "../../App";

type Props = NativeStackScreenProps<RootStackParamList, "FriendProfile">;

export default function FriendProfileScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();

  const profile = FRIEND_PROFILES.find((p) => p.id === route.params.friendId);
  if (!profile) {
    return <View style={styles.notFound}><Text>Friend not found.</Text></View>;
  }

  const profileId = profile.id;
  const friendStatus = (state.friendStates[profileId] || profile.defaultStatus) as FriendStatus;

  // Mutually saved events
  const profileSavedIds = profile.savedEventIds;
  const profileGroupIds = profile.groupIds;
  const mutualEvents = EVENTS.filter(
    (e) => state.savedEventIds.includes(e.id) && profileSavedIds.includes(e.id)
  );

  // Shared groups (both joined)
  const userJoinedGroupIds = Object.entries(state.communityStates)
    .filter(([, s]) => s === "joined")
    .map(([id]) => Number(id));
  const sharedGroups = COMMUNITIES.filter(
    (c) => userJoinedGroupIds.includes(c.id) && profileGroupIds.includes(c.id)
  );

  function setStatus(status: FriendStatus) {
    dispatch({ type: "SET_FRIEND_STATUS", id: profileId, status });
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{profile.name}</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Profile hero */}
        <View style={styles.hero}>
          <Image source={{ uri: profile.avatar }} style={styles.avatar} contentFit="cover" />
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.handle}>{profile.handle}</Text>
          <Text style={styles.neighborhood}>
            <Ionicons name="location-outline" size={12} color="#64748b" /> {profile.neighborhood}
          </Text>

          <View style={styles.interestsRow}>
            {profile.interests.map((i) => (
              <View key={i} style={styles.interestChip}>
                <Text style={styles.interestText}>{i}</Text>
              </View>
            ))}
          </View>

          {/* Action button */}
          {friendStatus === "friend" && (
            <TouchableOpacity style={styles.friendBtn} onPress={() => setStatus("suggested")}>
              <Text style={styles.friendTxt}>✓ Friends</Text>
            </TouchableOpacity>
          )}
          {friendStatus === "pending" && (
            <TouchableOpacity style={styles.pendingBtn} onPress={() => setStatus("suggested")}>
              <Text style={styles.pendingTxt}>Request Sent</Text>
            </TouchableOpacity>
          )}
          {friendStatus === "incoming" && (
            <View style={styles.incomingRow}>
              <TouchableOpacity style={styles.acceptBtn} onPress={() => setStatus("friend")}>
                <Text style={styles.acceptTxt}>Accept</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.declineBtn} onPress={() => setStatus("suggested")}>
                <Text style={styles.declineTxt}>Decline</Text>
              </TouchableOpacity>
            </View>
          )}
          {friendStatus === "suggested" && (
            <TouchableOpacity style={styles.addBtn} onPress={() => setStatus("pending")}>
              <Text style={styles.addTxt}>+ Add Friend</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Shared groups */}
        {sharedGroups.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Groups you're both in</Text>
            {sharedGroups.map((g) => (
              <View key={g.id} style={styles.groupRow}>
                <View style={styles.groupIcon}>
                  <Ionicons name="people-outline" size={16} color="#2563eb" />
                </View>
                <Text style={styles.groupName}>{g.name}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Mutual saves */}
        {mutualEvents.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Mutually saved ({mutualEvents.length})</Text>
            {mutualEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                saved={state.savedEventIds.includes(event.id)}
                interested={state.interestedEventIds.includes(event.id)}
                activeFriends={[]}
                onPress={() => navigation.navigate("EventDetail", { eventId: event.id })}
                onSave={() => dispatch({ type: "TOGGLE_SAVED_EVENT", id: event.id })}
                onInterested={() => dispatch({ type: "TOGGLE_INTERESTED", id: event.id })}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f8fa",
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  backBtn: { padding: 6 },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    textAlign: "center",
  },
  scroll: { paddingBottom: 40 },
  hero: {
    backgroundColor: "#fff",
    padding: 24,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    marginBottom: 10,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
    backgroundColor: "#e2e8f0",
  },
  name: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0f172a",
  },
  handle: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 2,
  },
  neighborhood: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 4,
    marginBottom: 12,
  },
  interestsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    justifyContent: "center",
    marginBottom: 16,
  },
  interestChip: {
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  interestText: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "500",
  },
  friendBtn: {
    backgroundColor: "#f1f5f9",
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  friendTxt: { fontSize: 14, fontWeight: "600", color: "#0f172a" },
  pendingBtn: {
    backgroundColor: "#fef3c7",
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  pendingTxt: { fontSize: 14, fontWeight: "600", color: "#92400e" },
  incomingRow: {
    flexDirection: "row",
    gap: 12,
  },
  acceptBtn: {
    backgroundColor: "#2563eb",
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  acceptTxt: { fontSize: 14, fontWeight: "600", color: "#fff" },
  declineBtn: {
    backgroundColor: "#fee2e2",
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  declineTxt: { fontSize: 14, fontWeight: "600", color: "#b91c1c" },
  addBtn: {
    backgroundColor: "#2563eb",
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  addTxt: { fontSize: 14, fontWeight: "600", color: "#fff" },
  section: {
    backgroundColor: "#fff",
    padding: 16,
    marginBottom: 10,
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
  groupRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f8fafc",
  },
  groupIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#eff6ff",
    alignItems: "center",
    justifyContent: "center",
  },
  groupName: {
    fontSize: 14,
    color: "#0f172a",
    fontWeight: "500",
  },
});
