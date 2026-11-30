import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Share } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import type { Event } from "../types";
import AvatarStack from "./AvatarStack";

interface Props {
  event: Event;
  saved: boolean;
  interested: boolean;
  onPress: () => void;
  onSave?: () => void;
  onInterested?: () => void;
  activeFriends: { name: string; avatar?: string }[];
  onEdit?: () => void;
  onDelete?: () => void;
  onAddToCollection?: () => void;
  onRemoveFromCollection?: () => void;
}

export default function EventCard({
  event,
  saved,
  interested,
  onPress,
  onSave,
  onInterested,
  activeFriends,
  onEdit,
  onDelete,
  onAddToCollection,
  onRemoveFromCollection,
}: Props) {
  function handleShare() {
    Share.share({ message: `Check out "${event.title}" on OurBlock!` });
  }

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.95}>
      {/* Image with date badge + share button (or edit/delete for org events) */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: event.image }} style={styles.image} contentFit="cover" />
        <View style={styles.dateBadge}>
          <Text style={styles.dateBadgeText}>{event.date} · {event.time}</Text>
        </View>
        {(onEdit || onDelete) ? (
          <View style={styles.topRightActions}>
            {onEdit && (
              <TouchableOpacity style={styles.iconBtn} onPress={onEdit} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="pencil-outline" size={16} color="#334155" />
              </TouchableOpacity>
            )}
            {onDelete && (
              <TouchableOpacity style={styles.iconBtn} onPress={onDelete} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="trash-outline" size={16} color="#334155" />
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <TouchableOpacity style={styles.shareBtn} onPress={handleShare} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="share-outline" size={18} color="#334155" />
          </TouchableOpacity>
        )}
      </View>

      {/* Body */}
      <View style={styles.body}>
        {/* Title row */}
        <Text style={styles.title} numberOfLines={2}>{event.title}</Text>

        {/* Location + friends interested */}
        <View style={styles.locationRow}>
          <View style={styles.locationLeft}>
            <Ionicons name="location-outline" size={13} color="#64748b" />
            <Text style={styles.metaText} numberOfLines={1}>{event.location} · {event.distance} mi</Text>
          </View>
          {activeFriends.length > 0 && (
            <View style={styles.friendsRight}>
              <Text style={styles.interestedCount}>{activeFriends.length} interested</Text>
              <AvatarStack items={activeFriends} max={2} size={22} />
            </View>
          )}
        </View>

        {/* Category chips */}
        <View style={styles.tagsRow}>
          {event.tags.slice(0, 2).map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        {/* Organizer */}
        <Text style={styles.organizer}>{event.organizer}</Text>

        {/* Bottom action row */}
        <View style={styles.actions}>
          {onAddToCollection ? (
            <TouchableOpacity
              style={styles.collectionAction}
              onPress={onAddToCollection}
              accessibilityRole="button"
              accessibilityLabel={`Add ${event.title} to a collection`}
            >
              <Ionicons name="albums-outline" size={16} color="#2563eb" />
              <Text style={styles.collectionActionText}>Add to Collection</Text>
            </TouchableOpacity>
          ) : onRemoveFromCollection ? (
            <TouchableOpacity
              style={styles.collectionAction}
              onPress={onRemoveFromCollection}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${event.title} from this collection`}
            >
              <Ionicons name="remove-circle-outline" size={16} color="#dc2626" />
              <Text style={styles.removeCollectionActionText}>Remove from Collection</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity style={[styles.interestedPill, interested && styles.interestedPillActive]} onPress={onInterested}>
                <Ionicons name={interested ? "heart" : "heart-outline"} size={15} color={interested ? "#e11d48" : "#64748b"} />
                <Text style={[styles.interestedTxt, interested && styles.interestedTxtActive]}>
                  Interested
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.saveCircle, saved && styles.saveCircleActive]} onPress={onSave}>
                <Ionicons name={saved ? "bookmark" : "bookmark-outline"} size={18} color={saved ? "#fff" : "#64748b"} />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    marginBottom: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  imageContainer: {
    position: "relative",
  },
  image: {
    width: "100%",
    height: 180,
  },
  dateBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  dateBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
  },
  shareBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 20,
    padding: 8,
  },
  topRightActions: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    gap: 6,
  },
  iconBtn: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 20,
    padding: 8,
  },
  body: {
    padding: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 8,
    lineHeight: 22,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  locationLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  metaText: {
    fontSize: 12,
    color: "#64748b",
    flexShrink: 1,
  },
  friendsRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginLeft: 8,
  },
  interestedCount: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  tagsRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 6,
  },
  tag: {
    backgroundColor: "#f1f5f9",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "500",
  },
  organizer: {
    fontSize: 13,
    color: "#64748b",
    marginBottom: 12,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  collectionAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: "#eff6ff",
  },
  collectionActionText: {
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "700",
  },
  removeCollectionActionText: {
    color: "#dc2626",
    fontSize: 13,
    fontWeight: "700",
  },
  interestedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#f1f5f9",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  interestedPillActive: {
    backgroundColor: "#fff0f3",
  },
  interestedTxt: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "600",
  },
  interestedTxtActive: {
    color: "#e11d48",
  },
  saveCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#f1f5f9",
    alignItems: "center",
    justifyContent: "center",
  },
  saveCircleActive: {
    backgroundColor: "#2563eb",
  },
});
