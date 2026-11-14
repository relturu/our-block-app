import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Image } from "expo-image";
import type { FriendProfile, FriendStatus } from "../types";

interface Props {
  profile: FriendProfile;
  status: FriendStatus;
  onPress: () => void;
  onAdd: () => void;
  onAccept: () => void;
  onDecline: () => void;
  onRemove: () => void;
}

export default function FriendRow({ profile, status, onPress, onAdd, onAccept, onDecline, onRemove }: Props) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.85}>
      <Image source={{ uri: profile.avatar }} style={styles.avatar} contentFit="cover" />
      <View style={styles.info}>
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.sub}>{profile.handle} · {profile.neighborhood}</Text>
        <Text style={styles.interests} numberOfLines={1}>{profile.interests.join(" · ")}</Text>
      </View>
      <View style={styles.actions}>
        {status === "friend" && (
          <TouchableOpacity style={styles.friendBtn} onPress={onRemove}>
            <Text style={styles.friendTxt}>Friends</Text>
          </TouchableOpacity>
        )}
        {status === "pending" && (
          <TouchableOpacity style={styles.pendingBtn} onPress={onRemove}>
            <Text style={styles.pendingTxt}>Pending</Text>
          </TouchableOpacity>
        )}
        {status === "incoming" && (
          <View style={styles.incomingRow}>
            <TouchableOpacity style={styles.acceptBtn} onPress={onAccept}>
              <Text style={styles.acceptTxt}>Accept</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.declineBtn} onPress={onDecline}>
              <Text style={styles.declineTxt}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
        {status === "suggested" && (
          <TouchableOpacity style={styles.addBtn} onPress={onAdd}>
            <Text style={styles.addTxt}>+ Add</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    marginRight: 12,
    backgroundColor: "#e2e8f0",
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
  },
  sub: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 1,
  },
  interests: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 2,
  },
  actions: {
    alignItems: "flex-end",
  },
  friendBtn: {
    backgroundColor: "#f1f5f9",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  friendTxt: { fontSize: 12, fontWeight: "600", color: "#0f172a" },
  pendingBtn: {
    backgroundColor: "#fef9c3",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  pendingTxt: { fontSize: 12, fontWeight: "600", color: "#713f12" },
  incomingRow: { flexDirection: "row", gap: 6 },
  acceptBtn: {
    backgroundColor: "#2563eb",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  acceptTxt: { fontSize: 12, fontWeight: "600", color: "#fff" },
  declineBtn: {
    backgroundColor: "#fee2e2",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  declineTxt: { fontSize: 12, fontWeight: "600", color: "#b91c1c" },
  addBtn: {
    backgroundColor: "#2563eb",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  addTxt: { fontSize: 12, fontWeight: "600", color: "#fff" },
});
