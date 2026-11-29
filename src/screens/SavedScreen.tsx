import React, { useState, useMemo } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useApp } from "../context/AppContext";
import { EVENTS } from "../data/seed";
import SavedGroupCard from "../components/SavedGroupCard";
import SavedGridItem, { GRID_INSET, GRID_GAP, SCREEN_PADDING } from "../components/SavedGridItem";
import EmptyState from "../components/EmptyState";
import type { Event, SavedGroup } from "../types";
import type { RootStackParamList } from "../../App";

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface Props {
  navigation: Nav;
}

type ViewMode = "grouped" | "grid";

const CATEGORY_TO_GROUP: Record<string, SavedGroup> = {
  Music: "Music",
  Food: "Food",
  Arts: "Arts",
  Technology: "Technology",
  Volunteering: "Volunteering",
  Outdoors: "Exercise",
  Sports: "Exercise",
};

function getGroup(event: Event): SavedGroup {
  for (const tag of event.tags) {
    if (CATEGORY_TO_GROUP[tag]) return CATEGORY_TO_GROUP[tag];
  }
  return "Other";
}

export default function SavedScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();
  const [viewMode, setViewMode] = useState<ViewMode>("grouped");

  const savedEvents = useMemo(
    () => EVENTS.filter((e) => state.savedEventIds.includes(e.id)),
    [state.savedEventIds]
  );

  const grouped = useMemo(() => {
    const groups: Partial<Record<SavedGroup, Event[]>> = {};
    for (const event of savedEvents) {
      const g = getGroup(event);
      if (!groups[g]) groups[g] = [];
      groups[g]!.push(event);
    }
    return groups;
  }, [savedEvents]);

  const totalSaved = state.savedEventIds.length + state.businessSavedIds.length;

  function goToEvent(id: number) {
    navigation.navigate("EventDetail", { eventId: id });
  }

  function unsave(id: number) {
    dispatch({ type: "TOGGLE_SAVED_EVENT", id });
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Saved</Text>
          <Text style={styles.sub}>{totalSaved} items saved</Text>
        </View>
        <View style={styles.toggle}>
          <TouchableOpacity
            style={[styles.toggleBtn, viewMode === "grouped" && styles.activeToggle]}
            onPress={() => setViewMode("grouped")}
          >
            <Text style={[styles.toggleTxt, viewMode === "grouped" && styles.activeToggleTxt]}>Groups</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, viewMode === "grid" && styles.activeToggle]}
            onPress={() => setViewMode("grid")}
          >
            <Text style={[styles.toggleTxt, viewMode === "grid" && styles.activeToggleTxt]}>All</Text>
          </TouchableOpacity>
        </View>
      </View>

      {savedEvents.length === 0 ? (
        <EmptyState
          icon="bookmark-outline"
          title="Nothing saved yet"
          subtitle="Bookmark events from the Discover tab to build your collection."
        />
      ) : viewMode === "grouped" ? (
        // Distinct keys force a fresh FlatList on toggle; FlatList throws if
        // numColumns changes on a mounted instance (1 → 2), blanking the app.
        <FlatList
          key="grouped"
          data={Object.entries(grouped) as [SavedGroup, Event[]][]}
          keyExtractor={([group]) => group}
          contentContainerStyle={styles.listContent}
          renderItem={({ item: [group, events] }) => (
            <SavedGroupCard
              groupName={group}
              events={events}
              onEventPress={goToEvent}
              onEventUnsave={unsave}
            />
          )}
        />
      ) : (
        <FlatList
          key="grid"
          data={savedEvents}
          keyExtractor={(e) => String(e.id)}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <SavedGridItem
              event={item}
              onPress={() => goToEvent(item.id)}
              onUnsave={() => unsave(item.id)}
            />
          )}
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
  sub: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 2,
  },
  toggle: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
    borderRadius: 10,
    padding: 2,
  },
  toggleBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  activeToggle: {
    backgroundColor: "#fff",
  },
  toggleTxt: {
    fontSize: 13,
    fontWeight: "500",
    color: "#64748b",
  },
  activeToggleTxt: {
    color: "#0f172a",
    fontWeight: "700",
  },
  listContent: {
    padding: SCREEN_PADDING,
  },
  // Same inset and gap as SavedGroupCard's grid so tiles line up in both views.
  gridRow: {
    paddingHorizontal: GRID_INSET,
    columnGap: GRID_GAP,
  },
});
