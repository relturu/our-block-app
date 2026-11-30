import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useApp } from "../context/AppContext";
import { neighborhoodOf } from "../constants/onboarding";
import { EVENTS, BUSINESSES, FRIEND_PROFILES } from "../data/seed";
import AddToCollectionSheet from "../components/AddToCollectionSheet";
import EventCard from "../components/EventCard";
import BusinessCard from "../components/BusinessCard";
import FilterSheet from "../components/FilterSheet";
import Toast from "../components/Toast";
import EmptyState from "../components/EmptyState";
import type { SortOption } from "../types";
import type { RootStackParamList } from "../../App";

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface Props {
  navigation: Nav;
}

type TabType = "events" | "local";


interface FilterState {
  sort: SortOption;
  maxDistance: number;
  category: string | null;
}

export default function DiscoverScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();
  const [tab, setTab] = useState<TabType>("events");
  const [query, setQuery] = useState("");
  const [filterVisible, setFilterVisible] = useState(false);
  const [filters, setFilters] = useState<FilterState>({ sort: "default", maxDistance: 10, category: null });
  const [toast, setToast] = useState({ visible: false, message: "" });
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);

  const isOrg = state.accountType === "organization";

  function showToast(msg: string) {
    setToast({ visible: true, message: msg });
    setTimeout(() => setToast({ visible: false, message: "" }), 2500);
  }

  const allEvents = useMemo(() => [...EVENTS, ...state.orgEvents], [state.orgEvents]);

  const activeFriendsMap = useMemo(() => {
    if (isOrg) return {} as Record<number, { name: string; avatar: string }[]>;
    const friendIds = Object.entries(state.friendStates)
      .filter(([, s]) => s === "friend")
      .map(([id]) => id);
    const friendProfiles = FRIEND_PROFILES.filter((p) => friendIds.includes(p.id));
    const map: Record<number, { name: string; avatar: string }[]> = {};
    for (const event of EVENTS) {
      map[event.id] = friendProfiles
        .filter((p) => event.friends.includes(p.name.split(" ")[0]))
        .map((p) => ({ name: p.name, avatar: p.avatar }));
    }
    return map;
  }, [state.friendStates, isOrg]);

  const filteredEvents = useMemo(() => {
    let list = allEvents.filter((e) => !e.past);
    if (filters.category) list = list.filter((e) => e.tags.includes(filters.category as any));
    if (query) list = list.filter((e) => e.title.toLowerCase().includes(query.toLowerCase()) || e.location.toLowerCase().includes(query.toLowerCase()));
    list = list.filter((e) => e.distance <= filters.maxDistance);
    if (filters.sort === "distance") list = [...list].sort((a, b) => a.distance - b.distance);
    if (filters.sort === "az") list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (filters.sort === "za") list = [...list].sort((a, b) => b.title.localeCompare(a.title));
    return list;
  }, [query, filters, allEvents]);

  const filteredBusinesses = useMemo(() => {
    let list = BUSINESSES;
    if (query) list = list.filter((b) => b.name.toLowerCase().includes(query.toLowerCase()) || b.postTitle.toLowerCase().includes(query.toLowerCase()));
    return list;
  }, [query]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>OurBlock</Text>
          <Text style={styles.headerSub}>
            <Ionicons name="location-outline" size={12} color="#64748b" /> {neighborhoodOf(state.location)}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.filterBtn}
          onPress={() => setFilterVisible(true)}
        >
          <Ionicons name="options-outline" size={20} color="#334155" />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color="#94a3b8" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search events & places…"
          placeholderTextColor="#94a3b8"
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery("")}>
            <Ionicons name="close-circle" size={18} color="#94a3b8" />
          </TouchableOpacity>
        )}
      </View>

      {/* Tab toggle */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tabBtn, tab === "events" && styles.activeTabBtn]}
          onPress={() => setTab("events")}
        >
          <Text style={[styles.tabTxt, tab === "events" && styles.activeTabTxt]}>Events</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, tab === "local" && styles.activeTabBtn]}
          onPress={() => setTab("local")}
        >
          <Text style={[styles.tabTxt, tab === "local" && styles.activeTabTxt]}>Food & Local</Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      {tab === "events" ? (
        <FlatList
          data={filteredEvents}
          keyExtractor={(e) => String(e.id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <EventCard
              event={item}
              saved={state.savedEventIds.includes(item.id)}
              interested={state.interestedEventIds.includes(item.id)}
              activeFriends={isOrg ? [] : (activeFriendsMap[item.id] || [])}
              onPress={() => navigation.navigate("EventDetail", { eventId: item.id })}
              onAddToCollection={isOrg ? () => setSelectedEventId(item.id) : undefined}
              onSave={() => {
                dispatch({ type: "TOGGLE_SAVED_EVENT", id: item.id });
                showToast(state.savedEventIds.includes(item.id) ? "Removed from saved" : "Saved!");
              }}
              onInterested={() => {
                dispatch({ type: "TOGGLE_INTERESTED", id: item.id });
                showToast(state.interestedEventIds.includes(item.id) ? "Removed" : "Marked as interested!");
              }}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="calendar-outline"
              title="No events found"
              subtitle="Try adjusting your filters or search term."
            />
          }
        />
      ) : (
        <FlatList
          data={filteredBusinesses}
          keyExtractor={(b) => String(b.id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <BusinessCard
              business={item}
              saved={state.businessSavedIds.includes(item.id)}
              onPress={() => navigation.navigate("BusinessDetail", { businessId: item.id })}
              onSave={() => {
                dispatch({ type: "TOGGLE_BUSINESS_SAVED", id: item.id });
                showToast(state.businessSavedIds.includes(item.id) ? "Removed from saved" : "Saved!");
              }}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="storefront-outline"
              title="No places found"
              subtitle="Try a different search term."
            />
          }
        />
      )}

      <FilterSheet
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        value={filters}
        onChange={setFilters}
      />

      {isOrg && (
        <AddToCollectionSheet
          visible={selectedEventId !== null}
          eventId={selectedEventId}
          onClose={() => setSelectedEventId(null)}
          onManageCollections={() => navigation.navigate("OrganizationCollections")}
        />
      )}

      <Toast message={toast.message} visible={toast.visible} />
    </View>
  );
}

const styles = StyleSheet.create({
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
    paddingBottom: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0f172a",
  },
  headerSub: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  filterBtn: {
    padding: 8,
    backgroundColor: "#f1f5f9",
    borderRadius: 10,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginVertical: 10,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 8,
  },
  searchIcon: {},
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0f172a",
  },
  tabs: {
    flexDirection: "row",
    marginHorizontal: 16,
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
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
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
});
