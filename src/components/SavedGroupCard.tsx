import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Event } from "../types";
import SavedGridItem, { GRID_PADDING, GRID_GAP } from "./SavedGridItem";

interface Props {
  groupName: string;
  events: Event[];
  onEventPress: (id: number) => void;
  onEventUnsave: (id: number) => void;
}

export default function SavedGroupCard({ groupName, events, onEventPress, onEventUnsave }: Props) {
  const [expanded, setExpanded] = useState(true);

  return (
    <View style={styles.card}>
      <TouchableOpacity style={styles.header} onPress={() => setExpanded((e) => !e)} activeOpacity={0.8}>
        <View style={styles.headerLeft}>
          <Text style={styles.groupName}>{groupName}</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{events.length}</Text>
          </View>
        </View>
        <Ionicons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={18}
          color="#64748b"
        />
      </TouchableOpacity>
      {expanded && (
        <View style={styles.grid}>
          {events.map((event, i) => (
            <SavedGridItem
              key={event.id}
              event={event}
              onPress={() => onEventPress(event.id)}
              onUnsave={() => onEventUnsave(event.id)}
            />
          ))}
        </View>
      )}
    </View>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  groupName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
  },
  countBadge: {
    backgroundColor: "#eff6ff",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  countText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#2563eb",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: GRID_PADDING,
    columnGap: GRID_GAP,
  },
});
