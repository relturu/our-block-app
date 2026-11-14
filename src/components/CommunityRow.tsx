import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Community, CommunityStatus } from "../types";

interface Props {
  community: Community;
  status: CommunityStatus;
  onPress: () => void;
  onJoin: () => void;
  onLeave: () => void;
}

export default function CommunityRow({ community, status, onPress, onJoin, onLeave }: Props) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.avatar}>
        <Ionicons name="people-outline" size={22} color="#2563eb" />
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{community.name}</Text>
        <Text style={styles.affiliation} numberOfLines={1}>{community.affiliation}</Text>
        <Text style={styles.members}>{community.members.toLocaleString()} members</Text>
      </View>
      <View style={styles.action}>
        {status === "joined" && (
          <TouchableOpacity style={styles.leaveBtn} onPress={onLeave}>
            <Text style={styles.leaveTxt}>Joined</Text>
          </TouchableOpacity>
        )}
        {status === "pending" && (
          <TouchableOpacity style={styles.pendingBtn} onPress={onLeave}>
            <Text style={styles.pendingTxt}>Pending</Text>
          </TouchableOpacity>
        )}
        {status === "available" && (
          <TouchableOpacity style={styles.joinBtn} onPress={onJoin}>
            <Text style={styles.joinTxt}>Join</Text>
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
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#eff6ff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  info: {
    flex: 1,
    marginRight: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
  },
  affiliation: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 1,
  },
  members: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 2,
  },
  joinBtn: {
    backgroundColor: "#2563eb",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  joinTxt: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  leaveBtn: {
    backgroundColor: "#f1f5f9",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  leaveTxt: {
    color: "#0f172a",
    fontSize: 13,
    fontWeight: "600",
  },
  action: {
    alignItems: "flex-end",
  },
  pendingBtn: {
    backgroundColor: "#fef3c7",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  pendingTxt: {
    color: "#92400e",
    fontSize: 13,
    fontWeight: "600",
  },
});
