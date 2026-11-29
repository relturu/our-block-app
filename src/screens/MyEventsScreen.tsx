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

import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useApp } from "../context/AppContext";
import EventCard from "../components/EventCard";
import EmptyState from "../components/EmptyState";
import type { Event } from "../types";
import type { RootStackParamList } from "../../App";

type Nav = NativeStackNavigationProp<RootStackParamList>;
interface Props { navigation: Nav; }

export default function MyEventsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();

  function handleDelete(eventId: number) {
    dispatch({ type: "DELETE_EVENT", eventId });
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>My Events</Text>
        <Text style={styles.sub}>{state.orgEvents.length} published</Text>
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
              onSave={() => {}}
              onInterested={() => {}}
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
