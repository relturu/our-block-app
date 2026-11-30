import React from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import EventCard from "../components/EventCard";
import EmptyState from "../components/EmptyState";
import { useApp } from "../context/AppContext";
import { EVENTS } from "../data/seed";
import { getOrganizationId } from "../utils/organizations";
import type { Event } from "../types";
import type { RootStackParamList } from "../../App";

type Props = NativeStackScreenProps<RootStackParamList, "CollectionDetail">;

export default function CollectionDetailScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();
  const collection = state.orgCollections.find(
    (item) => item.id === route.params.collectionId
  );
  const isOwner = Boolean(
    collection &&
    state.accountType === "organization" &&
    collection.organizationId === getOrganizationId(state.orgName)
  );

  const eventsById = new Map<number, Event>(
    [...EVENTS, ...state.orgEvents].map((event) => [event.id, event])
  );
  const events = collection
    ? collection.eventIds.flatMap((id) => {
        const event = eventsById.get(id);
        return event ? [event] : [];
      })
    : [];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={21} color="#334155" />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>
            {collection?.title ?? "Collection"}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {state.orgName || "Organization"}
          </Text>
        </View>
        {isOwner && (
          <TouchableOpacity
            style={styles.manageButton}
            onPress={() => navigation.navigate("OrganizationCollections")}
            accessibilityRole="button"
            accessibilityLabel="Manage collection"
          >
            <Ionicons name="settings-outline" size={19} color="#2563eb" />
          </TouchableOpacity>
        )}
      </View>

      {collection ? (
        <FlatList
          data={events}
          keyExtractor={(event) => String(event.id)}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 24 }]}
          ListHeaderComponent={
            <View style={styles.descriptionBlock}>
              {collection.description ? (
                <Text style={styles.description}>{collection.description}</Text>
              ) : null}
              <Text style={styles.count}>{events.length} recommended events</Text>
            </View>
          }
          renderItem={({ item }) => (
            <EventCard
              event={item}
              saved={state.savedEventIds.includes(item.id)}
              interested={state.interestedEventIds.includes(item.id)}
              activeFriends={[]}
              onPress={() => navigation.navigate("EventDetail", { eventId: item.id })}
              onSave={() => dispatch({ type: "TOGGLE_SAVED_EVENT", id: item.id })}
              onInterested={() => dispatch({ type: "TOGGLE_INTERESTED", id: item.id })}
              onRemoveFromCollection={isOwner ? () => {
                dispatch({
                  type: "REMOVE_EVENT_FROM_COLLECTION",
                  collectionId: collection.id,
                  eventId: item.id,
                });
              } : undefined}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="calendar-outline"
              title="No events in this collection"
              subtitle="Events that are no longer available are hidden."
            />
          }
        />
      ) : (
        <EmptyState
          icon="albums-outline"
          title="Collection unavailable"
          subtitle="This collection may have been deleted."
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
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  backButton: {
    padding: 4,
  },
  headerText: {
    flex: 1,
  },
  title: {
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "800",
  },
  subtitle: {
    color: "#64748b",
    fontSize: 12,
    marginTop: 2,
  },
  manageButton: {
    padding: 7,
  },
  listContent: {
    padding: 16,
  },
  descriptionBlock: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  description: {
    color: "#334155",
    fontSize: 14,
    lineHeight: 20,
  },
  count: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
  },
});
