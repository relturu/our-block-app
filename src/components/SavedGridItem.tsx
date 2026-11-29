import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import type { Event } from "../types";
import { MAX_APP_WIDTH } from "../constants/layout";

// On web the app is rendered inside a phone-width frame, so cap the width.
const width = Math.min(Dimensions.get("window").width, MAX_APP_WIDTH);

// Shared grid spacing for the Saved tab. Tiles are sized to fit 2 per row
// inside a group card (the narrowest container), and the All view uses the
// same inset and gap so tiles line up identically in both views.
export const SCREEN_PADDING = 16;
const CARD_BORDER = 1;
export const GRID_PADDING = 12;
export const GRID_GAP = 12;
export const GRID_INSET = CARD_BORDER + GRID_PADDING;
const ITEM_SIZE = Math.floor(
  (width - 2 * SCREEN_PADDING - 2 * GRID_INSET - GRID_GAP) / 2
);

interface Props {
  event: Event;
  onPress: () => void;
  onUnsave: () => void;
}

export default function SavedGridItem({ event, onPress, onUnsave }: Props) {
  return (
    <TouchableOpacity style={[styles.item, { width: ITEM_SIZE }]} onPress={onPress} activeOpacity={0.9}>
      <Image source={{ uri: event.image }} style={styles.image} contentFit="cover" />
      <TouchableOpacity style={styles.unsaveBtn} onPress={onUnsave} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
        <Ionicons name="bookmark" size={16} color="#2563eb" />
      </TouchableOpacity>
      <View style={styles.footer}>
        <Text style={styles.title} numberOfLines={2}>{event.title}</Text>
        <Text style={styles.date}>{event.date}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  item: {
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 12,
  },
  image: {
    width: "100%",
    height: ITEM_SIZE * 0.7,
  },
  unsaveBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 16,
    padding: 4,
  },
  footer: {
    padding: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0f172a",
    lineHeight: 16,
  },
  date: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
  },
});
