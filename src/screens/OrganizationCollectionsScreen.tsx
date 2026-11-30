import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import BottomSheet from "../components/BottomSheet";
import EmptyState from "../components/EmptyState";
import { useApp } from "../context/AppContext";
import { EVENTS } from "../data/seed";
import { getOrganizationId } from "../utils/organizations";
import type { EventCollection } from "../types";
import type { RootStackParamList } from "../../App";

type Props = NativeStackScreenProps<RootStackParamList, "OrganizationCollections">;
type EditorState = { id: string | null; title: string; description: string };

export default function OrganizationCollectionsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventCollection | null>(null);

  const organizationId = getOrganizationId(state.orgName);
  const collections = state.orgCollections.filter(
    (collection) => collection.organizationId === organizationId
  );
  const availableEventIds = new Set([...EVENTS, ...state.orgEvents].map((event) => event.id));

  function saveCollection() {
    if (!editor || !editor.title.trim()) return;

    if (editor.id) {
      const current = collections.find((collection) => collection.id === editor.id);
      if (!current) return;
      dispatch({
        type: "UPDATE_EVENT_COLLECTION",
        collection: {
          ...current,
          title: editor.title.trim(),
          description: editor.description.trim(),
        },
      });
    } else {
      dispatch({
        type: "CREATE_EVENT_COLLECTION",
        collection: {
          id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
          organizationId,
          title: editor.title.trim(),
          description: editor.description.trim(),
          eventIds: [],
        },
      });
    }

    setEditor(null);
  }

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
          <Text style={styles.title}>Collections</Text>
          <Text style={styles.subtitle}>Public event recommendations</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setEditor({ id: null, title: "", description: "" })}
          accessibilityRole="button"
          accessibilityLabel="Create collection"
        >
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
        {collections.length > 0 ? collections.map((collection) => {
          const eventCount = collection.eventIds.filter((id) => availableEventIds.has(id)).length;
          return (
            <View key={collection.id} style={styles.collectionCard}>
              <TouchableOpacity
                style={styles.collectionMain}
                onPress={() => navigation.navigate("CollectionDetail", { collectionId: collection.id })}
                accessibilityRole="button"
                accessibilityLabel={`Open collection ${collection.title}`}
              >
                <View style={styles.collectionIcon}>
                  <Ionicons name="albums-outline" size={20} color="#2563eb" />
                </View>
                <View style={styles.collectionInfo}>
                  <Text style={styles.collectionTitle} numberOfLines={1}>{collection.title}</Text>
                  <Text style={styles.collectionDescription} numberOfLines={2}>
                    {collection.description || "No description"}
                  </Text>
                  <Text style={styles.eventCount}>{eventCount} events</Text>
                </View>
                <Ionicons name="chevron-forward" size={17} color="#94a3b8" />
              </TouchableOpacity>
              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.cardAction}
                  onPress={() => setEditor({
                    id: collection.id,
                    title: collection.title,
                    description: collection.description,
                  })}
                  accessibilityRole="button"
                  accessibilityLabel={`Rename ${collection.title}`}
                >
                  <Ionicons name="pencil-outline" size={16} color="#475569" />
                  <Text style={styles.cardActionText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.cardAction}
                  onPress={() => setDeleteTarget(collection)}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${collection.title}`}
                >
                  <Ionicons name="trash-outline" size={16} color="#dc2626" />
                  <Text style={styles.deleteActionText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }) : (
          <EmptyState
            icon="albums-outline"
            title="No collections yet"
            subtitle="Create a public list of events you recommend."
          />
        )}
      </ScrollView>

      <BottomSheet
        visible={editor !== null}
        onClose={() => setEditor(null)}
        title={editor?.id ? "Edit Collection" : "New Collection"}
      >
        <Text style={styles.fieldLabel}>Title *</Text>
        <TextInput
          style={styles.input}
          value={editor?.title ?? ""}
          onChangeText={(title) => setEditor((current) => current ? { ...current, title } : current)}
          placeholder="e.g. Weekend Highlights"
          placeholderTextColor="#94a3b8"
          accessibilityLabel="Collection title"
          maxLength={60}
        />
        <Text style={styles.fieldLabel}>Description (optional)</Text>
        <TextInput
          style={[styles.input, styles.descriptionInput]}
          value={editor?.description ?? ""}
          onChangeText={(description) =>
            setEditor((current) => current ? { ...current, description } : current)
          }
          placeholder="What makes these events worth checking out?"
          placeholderTextColor="#94a3b8"
          accessibilityLabel="Collection description"
          multiline
          maxLength={240}
        />
        <TouchableOpacity
          style={[styles.primaryButton, !editor?.title.trim() && styles.primaryButtonDisabled]}
          onPress={saveCollection}
          disabled={!editor?.title.trim()}
          accessibilityRole="button"
        >
          <Text style={styles.primaryButtonText}>{editor?.id ? "Save Changes" : "Create Collection"}</Text>
        </TouchableOpacity>
      </BottomSheet>

      <BottomSheet
        visible={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Delete collection?"
      >
        <Text style={styles.confirmText}>
          Delete “{deleteTarget?.title}”? Its events will remain published.
        </Text>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => {
            if (deleteTarget) {
              dispatch({ type: "DELETE_EVENT_COLLECTION", collectionId: deleteTarget.id });
            }
            setDeleteTarget(null);
          }}
          accessibilityRole="button"
        >
          <Text style={styles.deleteButtonText}>Delete Collection</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelButton} onPress={() => setDeleteTarget(null)}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </BottomSheet>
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
    fontSize: 20,
    fontWeight: "800",
  },
  subtitle: {
    color: "#64748b",
    fontSize: 12,
    marginTop: 2,
  },
  addButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: 16,
  },
  collectionCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 12,
    overflow: "hidden",
  },
  collectionMain: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  collectionIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: "#eff6ff",
    alignItems: "center",
    justifyContent: "center",
  },
  collectionInfo: {
    flex: 1,
  },
  collectionTitle: {
    color: "#0f172a",
    fontSize: 15,
    fontWeight: "700",
  },
  collectionDescription: {
    color: "#64748b",
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  eventCount: {
    color: "#2563eb",
    fontSize: 11,
    fontWeight: "700",
    marginTop: 5,
  },
  cardActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  cardAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    padding: 3,
  },
  cardActionText: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "600",
  },
  deleteActionText: {
    color: "#dc2626",
    fontSize: 12,
    fontWeight: "600",
  },
  fieldLabel: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: "#fafafa",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    color: "#0f172a",
    fontSize: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  descriptionInput: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  primaryButton: {
    backgroundColor: "#2563eb",
    borderRadius: 12,
    alignItems: "center",
    paddingVertical: 14,
    marginTop: 18,
  },
  primaryButtonDisabled: {
    backgroundColor: "#93c5fd",
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  confirmText: {
    color: "#475569",
    fontSize: 14,
    lineHeight: 20,
    paddingVertical: 12,
  },
  deleteButton: {
    backgroundColor: "#dc2626",
    borderRadius: 12,
    alignItems: "center",
    paddingVertical: 14,
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  cancelButton: {
    alignItems: "center",
    paddingVertical: 14,
  },
  cancelButtonText: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "600",
  },
});
