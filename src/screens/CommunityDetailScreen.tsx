import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useApp } from "../context/AppContext";
import { COMMUNITIES, FRIEND_PROFILES } from "../data/seed";
import CommunityPostCard from "../components/CommunityPostCard";
import AvatarStack from "../components/AvatarStack";
import EmptyState from "../components/EmptyState";
import type { CommunityStatus, UserContribution } from "../types";
import type { RootStackParamList } from "../../App";

type Props = NativeStackScreenProps<RootStackParamList, "CommunityDetail">;

export default function CommunityDetailScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();

  const community = COMMUNITIES.find((c) => c.id === route.params.communityId);
  if (!community) {
    return <View style={styles.notFound}><Text>Community not found.</Text></View>;
  }

  const communityId = community.id;
  const status = (state.communityStates[communityId] || "available") as CommunityStatus;

  const posts = state.communityPosts.filter((p) => p.communityId === communityId);

  const activeFriendIds = Object.entries(state.friendStates)
    .filter(([, s]) => s === "friend")
    .map(([id]) => id);
  const memberFriends = FRIEND_PROFILES.filter(
    (p) => activeFriendIds.includes(p.id) && p.groupIds.includes(communityId)
  );

  function handleJoinLeave() {
    if (status === "joined") {
      dispatch({ type: "SET_COMMUNITY_STATUS", id: communityId, status: "available" });
    } else if (status === "pending") {
      dispatch({ type: "SET_COMMUNITY_STATUS", id: communityId, status: "available" });
    } else {
      dispatch({ type: "SET_COMMUNITY_STATUS", id: communityId, status: "pending" });
    }
  }

  function addContribution(postId: string, contribution: UserContribution) {
    dispatch({ type: "ADD_CONTRIBUTION", postId, contribution });
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{community.name}</Text>
        <View style={{ width: 36 }} />
      </View>

      <FlatList
        data={status === "joined" ? posts : []}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.hero}>
            <Image source={{ uri: community.image }} style={styles.heroBanner} contentFit="cover" />
            <Text style={styles.heroName}>{community.name}</Text>
            <Text style={styles.heroAffiliation}>{community.affiliation}</Text>
            <Text style={styles.heroDesc}>{community.description}</Text>
            <Text style={styles.heroMembers}>{community.members.toLocaleString()} members</Text>

            {memberFriends.length > 0 && (
              <View style={styles.friendsRow}>
                <AvatarStack
                  items={memberFriends.map((f) => ({ name: f.name, avatar: f.avatar }))}
                  max={4}
                  size={28}
                />
                <Text style={styles.friendsText}>
                  {memberFriends.length} {memberFriends.length === 1 ? "friend" : "friends"} in this group
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.joinBtn,
                status === "joined" && styles.joinedBtn,
                status === "pending" && styles.pendingBtn,
              ]}
              onPress={handleJoinLeave}
            >
              <Text
                style={[
                  styles.joinTxt,
                  status === "joined" && styles.joinedTxt,
                  status === "pending" && styles.pendingTxt,
                ]}
              >
                {status === "joined" ? "✓ Joined" : status === "pending" ? "Pending…" : "Join Group"}
              </Text>
            </TouchableOpacity>

            {status === "pending" && (
              <View style={styles.lockedBlock}>
                <Ionicons name="lock-closed-outline" size={28} color="#94a3b8" />
                <Text style={styles.lockedTitle}>Request pending</Text>
                <Text style={styles.lockedSub}>You'll see posts and discussions once a group admin accepts you.</Text>
              </View>
            )}

            {status === "available" && (
              <View style={styles.lockedBlock}>
                <Ionicons name="lock-closed-outline" size={28} color="#94a3b8" />
                <Text style={styles.lockedTitle}>Members only</Text>
                <Text style={styles.lockedSub}>Join this group to read posts and join the conversation.</Text>
              </View>
            )}

            {status === "joined" && posts.length > 0 && (
              <Text style={styles.postsHeader}>Group Posts</Text>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <CommunityPostCard
            post={item}
            onAddContribution={addContribution}
            liked={state.likedPostIds.includes(item.id)}
            onLike={() => dispatch({ type: "TOGGLE_POST_LIKE", postId: item.id })}
          />
        )}
        ListEmptyComponent={
          status === "joined" ? (
            <EmptyState
              icon="chatbubbles-outline"
              title="No posts yet"
              subtitle="This group hasn't posted anything yet."
            />
          ) : undefined
        }
      />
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
  backBtn: {
    padding: 6,
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    textAlign: "center",
  },
  hero: {
    backgroundColor: "#fff",
    padding: 20,
    marginBottom: 10,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  // Full-width group photo across the top of the hero card.
  heroBanner: {
    alignSelf: "stretch",
    height: 150,
    marginTop: -20,
    marginHorizontal: -20,
    marginBottom: 16,
    backgroundColor: "#eff6ff",
  },
  heroName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0f172a",
    textAlign: "center",
  },
  heroAffiliation: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 2,
    marginBottom: 10,
  },
  heroDesc: {
    fontSize: 14,
    color: "#334155",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 10,
  },
  heroMembers: {
    fontSize: 13,
    color: "#94a3b8",
    marginBottom: 12,
  },
  friendsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  friendsText: {
    fontSize: 13,
    color: "#2563eb",
    fontWeight: "500",
  },
  joinBtn: {
    backgroundColor: "#2563eb",
    borderRadius: 24,
    paddingHorizontal: 32,
    paddingVertical: 12,
    marginBottom: 20,
  },
  joinedBtn: {
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  pendingBtn: {
    backgroundColor: "#fef3c7",
  },
  joinTxt: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
  },
  joinedTxt: {
    color: "#0f172a",
  },
  pendingTxt: {
    color: "#92400e",
  },
  postsHeader: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
    alignSelf: "flex-start",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    paddingTop: 0,
  },
  lockedBlock: {
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 24,
    gap: 8,
  },
  lockedTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
    textAlign: "center",
  },
  lockedSub: {
    fontSize: 13,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 19,
  },
});
