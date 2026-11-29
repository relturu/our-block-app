import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useApp } from "../context/AppContext";
import { COMMUNITIES, FRIEND_PROFILES } from "../data/seed";
import CommunityRow from "../components/CommunityRow";
import FriendRow from "../components/FriendRow";
import EmptyState from "../components/EmptyState";
import type { CommunityStatus, FriendStatus } from "../types";
import type { RootStackParamList } from "../../App";

type Nav = NativeStackNavigationProp<RootStackParamList>;
interface Props { navigation: Nav; }
type SubTab = "groups" | "friends";

export default function CommunitiesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();
  const isOrg = state.accountType === "organization";
  const [subTab, setSubTab] = useState<SubTab>("groups");
  const [query, setQuery] = useState("");

  const filteredCommunities = useMemo(() => {
    if (!query) return COMMUNITIES;
    return COMMUNITIES.filter((c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.affiliation.toLowerCase().includes(query.toLowerCase())
    );
  }, [query]);

  const filteredFriends = useMemo(() => {
    const all = FRIEND_PROFILES.map((p) => ({
      ...p,
      status: (state.friendStates[p.id] || p.defaultStatus) as FriendStatus,
    }));
    if (!query) return all;
    return all.filter((p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.handle.toLowerCase().includes(query.toLowerCase())
    );
  }, [query, state.friendStates]);

  // Sort: incoming first, then friend, then pending, then suggested
  const sortedFriends = useMemo(() => {
    const order: FriendStatus[] = ["incoming", "friend", "pending", "suggested"];
    return [...filteredFriends].sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
  }, [filteredFriends]);

  function setCommunityStatus(id: number, status: CommunityStatus) {
    dispatch({ type: "SET_COMMUNITY_STATUS", id, status });
  }

  function setFriendStatus(id: string, status: FriendStatus) {
    dispatch({ type: "SET_FRIEND_STATUS", id, status });
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Communities</Text>
      </View>

      {!isOrg && (
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tabBtn, subTab === "groups" && styles.activeTabBtn]}
            onPress={() => setSubTab("groups")}
          >
            <Text style={[styles.tabTxt, subTab === "groups" && styles.activeTabTxt]}>Groups</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, subTab === "friends" && styles.activeTabBtn]}
            onPress={() => setSubTab("friends")}
          >
            <Text style={[styles.tabTxt, subTab === "friends" && styles.activeTabTxt]}>Friends</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={16} color="#94a3b8" />
        <TextInput
          style={styles.searchInput}
          placeholder={subTab === "groups" || isOrg ? "Search groups…" : "Search friends…"}
          placeholderTextColor="#94a3b8"
          value={query}
          onChangeText={setQuery}
        />
      </View>

      {subTab === "groups" || isOrg ? (
        <FlatList
          data={filteredCommunities}
          keyExtractor={(c) => String(c.id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const status = (state.communityStates[item.id] || "available") as CommunityStatus;
            return (
              <CommunityRow
                community={item}
                status={status}
                onPress={() => navigation.navigate("CommunityDetail", { communityId: item.id })}
                onJoin={() => setCommunityStatus(item.id, "pending")}
                onLeave={() => setCommunityStatus(item.id, "available")}
              />
            );
          }}
          ListEmptyComponent={<EmptyState icon="people-outline" title="No groups found" />}
          style={styles.list}
        />
      ) : (
        <FlatList
          data={sortedFriends}
          keyExtractor={(p) => p.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <FriendRow
              profile={item}
              status={item.status}
              onPress={() => navigation.navigate("FriendProfile", { friendId: item.id })}
              onAdd={() => setFriendStatus(item.id, "pending")}
              onAccept={() => setFriendStatus(item.id, "friend")}
              onDecline={() => setFriendStatus(item.id, "suggested")}
              onRemove={() => setFriendStatus(item.id, "suggested")}
            />
          )}
          ListEmptyComponent={<EmptyState icon="person-outline" title="No friends found" />}
          style={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f8fa",
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
  },
  tabs: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 10,
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    padding: 3,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: "center",
  },
  activeTabBtn: {
    backgroundColor: "#fff",
  },
  tabTxt: {
    fontSize: 14,
    fontWeight: "500",
    color: "#64748b",
  },
  activeTabTxt: {
    color: "#0f172a",
    fontWeight: "700",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0f172a",
  },
  list: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  listContent: {
    paddingBottom: 24,
  },
});
