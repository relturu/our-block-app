import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import BottomSheet from "./BottomSheet";
import { useApp } from "../context/AppContext";
import { getOrganizationId } from "../utils/organizations";

interface Props {
  visible: boolean;
  eventId: number | null;
  onClose: () => void;
  onManageCollections: () => void;
}

export default function AddToCollectionSheet({
  visible,
  eventId,
  onClose,
  onManageCollections,
}: Props) {
  const { state, dispatch } = useApp();
  const collections = state.orgCollections.filter(
    (collection) => collection.organizationId === getOrganizationId(state.orgName)
  );

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Add to Collection">
      {collections.length > 0 ? collections.map((collection) => {
        const alreadyAdded = eventId !== null && collection.eventIds.includes(eventId);
        return (
          <TouchableOpacity
            key={collection.id}
            style={[styles.collectionOption, alreadyAdded && styles.collectionOptionDisabled]}
            disabled={alreadyAdded}
            onPress={() => {
              if (eventId === null) return;
              dispatch({
                type: "ADD_EVENT_TO_COLLECTION",
                collectionId: collection.id,
                eventId,
              });
              onClose();
            }}
            accessibilityRole="button"
            accessibilityState={{ disabled: alreadyAdded }}
          >
            <View style={styles.collectionOptionInfo}>
              <Text style={styles.collectionOptionTitle}>{collection.title}</Text>
              <Text style={styles.collectionOptionCount}>
                {collection.eventIds.length} events
              </Text>
            </View>
            <Text style={styles.collectionOptionAction}>
              {alreadyAdded ? "Added" : "Add"}
            </Text>
          </TouchableOpacity>
        );
      }) : (
        <Text style={styles.noCollections}>
          Create a collection first, then add events to it here.
        </Text>
      )}
      <TouchableOpacity
        style={styles.manageCollectionsLink}
        onPress={() => {
          onClose();
          onManageCollections();
        }}
        accessibilityRole="button"
      >
        <Text style={styles.manageCollectionsLinkText}>Manage collections</Text>
      </TouchableOpacity>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  collectionOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  collectionOptionDisabled: {
    opacity: 0.55,
  },
  collectionOptionInfo: {
    flex: 1,
  },
  collectionOptionTitle: {
    color: "#0f172a",
    fontSize: 14,
    fontWeight: "700",
  },
  collectionOptionCount: {
    color: "#64748b",
    fontSize: 12,
    marginTop: 3,
  },
  collectionOptionAction: {
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "700",
  },
  noCollections: {
    color: "#64748b",
    fontSize: 13,
    lineHeight: 19,
    paddingVertical: 14,
  },
  manageCollectionsLink: {
    paddingVertical: 14,
  },
  manageCollectionsLinkText: {
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "700",
  },
});
