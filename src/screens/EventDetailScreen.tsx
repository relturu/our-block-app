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
import type { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack";
import { useApp } from "../context/AppContext";
import { EVENTS, FRIEND_PROFILES } from "../data/seed";
import DetailActionBar from "../components/DetailActionBar";
import AvatarStack from "../components/AvatarStack";
import ShareSheet from "../components/ShareSheet";
import Toast from "../components/Toast";
import type { RootStackParamList } from "../../App";

type Props = NativeStackScreenProps<RootStackParamList, "EventDetail">;

export default function EventDetailScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();
  const [shareVisible, setShareVisible] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: "" });

  const event = [...EVENTS, ...state.orgEvents].find((e) => e.id === route.params.eventId);
  if (!event) {
    return (
      <View style={styles.notFound}>
        <Text>Event not found.</Text>
      </View>
    );
  }

  const saved = state.savedEventIds.includes(event.id);
  const interested = state.interestedEventIds.includes(event.id);
  const reminded = state.reminderEventIds.includes(event.id);

  const activeFriendIds = Object.entries(state.friendStates)
    .filter(([, s]) => s === "friend")
    .map(([id]) => id);
  const interestedFriends = FRIEND_PROFILES.filter(
    (p) => activeFriendIds.includes(p.id) && event.friends.includes(p.name.split(" ")[0])
  );

  function showToast(msg: string) {
    setToast({ visible: true, message: msg });
    setTimeout(() => setToast({ visible: false, message: "" }), 2500);
  }

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      {route.params.pastEvent && (
        <View style={styles.pastBanner}>
          <Ionicons name="time-outline" size={15} color="#92400e" />
          <Text style={styles.pastBannerText}>This event has already taken place</Text>
        </View>
      )}
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Back button overlay */}
        <View style={styles.imageWrapper}>
          <Image source={{ uri: event.image }} style={styles.image} contentFit="cover" />
          <TouchableOpacity
            style={[styles.backBtn, { top: insets.top + 8 }]}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          {/* Tags */}
          <View style={styles.tagsRow}>
            {event.tags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.title}>{event.title}</Text>
          <Text style={styles.organizer}>by {event.organizer}</Text>

          <View style={styles.metaBlock}>
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={16} color="#2563eb" />
              <Text style={styles.metaText}>{event.date} · {event.time}</Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={16} color="#2563eb" />
              <Text style={styles.metaText}>{event.location} ({event.distance} mi)</Text>
            </View>
          </View>

          <Text style={styles.descTitle}>About this event</Text>
          <Text style={styles.desc}>{event.description}</Text>

          {state.accountType !== "organization" && interestedFriends.length > 0 && (
            <View style={styles.friendsBlock}>
              <Text style={styles.friendsTitle}>Friends interested</Text>
              <View style={styles.friendsRow}>
                <AvatarStack
                  items={interestedFriends.map((f) => ({ name: f.name, avatar: f.avatar }))}
                  max={4}
                  size={32}
                />
                <Text style={styles.friendsText}>
                  {interestedFriends.map((f) => f.name.split(" ")[0]).join(", ")}
                  {interestedFriends.length === 1 ? " is going" : " are going"}
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <DetailActionBar
        actions={[
          {
            icon: saved ? "bookmark" : "bookmark-outline",
            label: "Save",
            active: saved,
            onPress: () => {
              dispatch({ type: "TOGGLE_SAVED_EVENT", id: event.id });
              showToast(saved ? "Removed from saved" : "Saved!");
            },
          },
          {
            icon: interested ? "heart" : "heart-outline",
            label: "Interested",
            active: interested,
            onPress: () => {
              dispatch({ type: "TOGGLE_INTERESTED", id: event.id });
              showToast(interested ? "Removed" : "Marked as interested!");
            },
          },
          {
            icon: reminded ? "notifications" : "notifications-outline",
            label: "Remind",
            active: reminded,
            onPress: () => {
              dispatch({ type: "TOGGLE_REMINDER", id: event.id });
              showToast(reminded ? "Reminder removed" : "Reminder set!");
            },
          },
          {
            icon: "share-outline",
            label: "Share",
            onPress: () => setShareVisible(true),
          },
        ]}
      />

      <ShareSheet
        visible={shareVisible}
        onClose={() => setShareVisible(false)}
        title={event.title}
        friends={FRIEND_PROFILES}
        onShareToFriend={() => showToast("Shared!")}
      />

      <Toast message={toast.message} visible={toast.visible} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    paddingBottom: 16,
  },
  imageWrapper: {
    position: "relative",
  },
  image: {
    width: "100%",
    height: 240,
  },
  backBtn: {
    position: "absolute",
    left: 16,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 20,
    padding: 8,
  },
  body: {
    padding: 20,
  },
  tagsRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 10,
    flexWrap: "wrap",
  },
  tag: {
    backgroundColor: "#eff6ff",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: {
    color: "#2563eb",
    fontSize: 12,
    fontWeight: "600",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
    lineHeight: 28,
    marginBottom: 4,
  },
  organizer: {
    fontSize: 13,
    color: "#64748b",
    marginBottom: 16,
  },
  metaBlock: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 14,
    gap: 8,
    marginBottom: 20,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaText: {
    fontSize: 14,
    color: "#334155",
    fontWeight: "500",
  },
  descTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  desc: {
    fontSize: 14,
    color: "#334155",
    lineHeight: 22,
    marginBottom: 20,
  },
  friendsBlock: {
    backgroundColor: "#eff6ff",
    borderRadius: 12,
    padding: 14,
  },
  friendsTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1d4ed8",
    marginBottom: 8,
  },
  friendsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  friendsText: {
    fontSize: 13,
    color: "#2563eb",
    fontWeight: "500",
    flex: 1,
  },
  pastBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#fef3c7",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  pastBannerText: {
    fontSize: 13,
    color: "#92400e",
    fontWeight: "500",
  },
});
