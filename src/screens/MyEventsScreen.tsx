import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useApp } from "../context/AppContext";
import EventCard from "../components/EventCard";
import EmptyState from "../components/EmptyState";
import AddToCollectionSheet from "../components/AddToCollectionSheet";
import type { Event } from "../types";
import type { RootStackParamList } from "../../App";

type Nav = NativeStackNavigationProp<RootStackParamList>;
interface Props { navigation: Nav; }

export default function MyEventsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);

  function handleDelete(eventId: number) {
    dispatch({ type: "DELETE_EVENT", eventId });
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>My Events</Text>
          <Text style={styles.sub}>{state.orgEvents.length} published</Text>
        </View>
        <TouchableOpacity
          style={styles.collectionsButton}
          onPress={() => navigation.navigate("OrganizationCollections")}
          accessibilityRole="button"
          accessibilityLabel="Manage collections"
        >
          <Ionicons name="albums-outline" size={16} color="#2563eb" />
          <Text style={styles.collectionsButtonText}>Collections</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={state.orgEvents}
        keyExtractor={(e: Event) => String(e.id)}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 100 }]}
        renderItem={({ item }) => (
          <EventCard
              event={item}
              saved={false}
              interested={false}
              activeFriends={[]}
              onPress={() => navigation.navigate("EventDetail", { eventId: item.id })}
              onAddToCollection={() => setSelectedEventId(item.id)}
              onEdit={() => navigation.navigate("CreateEditEvent", { eventId: item.id })}
              onDelete={() => handleDelete(item.id)}
            />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="calendar-outline"
            title="No events yet"
            subtitle="Tap + to create your first event."
          />
        }
      />

      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 20 }]}
        onPress={() => navigation.navigate("CreateEditEvent", {})}
        accessibilityLabel="Create new event"
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      <AddToCollectionSheet
        visible={selectedEventId !== null}
        eventId={selectedEventId}
        onClose={() => setSelectedEventId(null)}
        onManageCollections={() => navigation.navigate("OrganizationCollections")}
      />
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
  collectionsButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: "#eff6ff",
  },
  collectionsButtonText: {
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "700",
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
  listContent: {
    padding: 16,
  },
  fab: {
    position: "absolute",
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
});
