import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Share } from "react-native";
import { Image } from "expo-image";
import BottomSheet from "./BottomSheet";
import type { FriendProfile } from "../types";

interface Props {
  visible: boolean;
  onClose: () => void;
  title: string;
  friends: FriendProfile[];
  onShareToFriend: (friendId: string) => void;
}

export default function ShareSheet({ visible, onClose, title, friends, onShareToFriend }: Props) {
  async function shareExternal() {
    await Share.share({ message: `Check out "${title}" on Around Pittsburgh!` });
    onClose();
  }

  const activeFriends = friends.filter((f) => f.defaultStatus === "friend");

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Share">
      <TouchableOpacity style={styles.externalBtn} onPress={shareExternal}>
        <Text style={styles.externalTxt}>Share via…</Text>
      </TouchableOpacity>
      {activeFriends.length > 0 && (
        <>
          <Text style={styles.section}>Send to friends</Text>
          {activeFriends.map((friend) => (
            <TouchableOpacity
              key={friend.id}
              style={styles.friendRow}
              onPress={() => { onShareToFriend(friend.id); onClose(); }}
            >
              <Image source={{ uri: friend.avatar }} style={styles.avatar} contentFit="cover" />
              <View style={styles.info}>
                <Text style={styles.name}>{friend.name}</Text>
                <Text style={styles.handle}>{friend.handle}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  externalBtn: {
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    marginTop: 8,
  },
  externalTxt: {
    fontSize: 15,
    fontWeight: "600",
    color: "#334155",
  },
  section: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748b",
    marginTop: 20,
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  friendRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#e2e8f0",
  },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: "600", color: "#0f172a" },
  handle: { fontSize: 12, color: "#64748b" },
});
