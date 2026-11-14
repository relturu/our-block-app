import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import type { Business } from "../types";

interface Props {
  business: Business;
  saved: boolean;
  onPress: () => void;
  onSave: () => void;
}

export default function BusinessCard({ business, saved, onPress, onSave }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.95}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: business.image }} style={styles.image} contentFit="cover" />
        <TouchableOpacity style={styles.bookmarkBtn} onPress={onSave} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons
            name={saved ? "bookmark" : "bookmark-outline"}
            size={20}
            color={saved ? "#2563eb" : "#fff"}
          />
        </TouchableOpacity>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{business.category}</Text>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.name}>{business.name}</Text>
        <Text style={styles.postTitle} numberOfLines={2}>{business.postTitle}</Text>
        <View style={styles.meta}>
          <Ionicons name="calendar-outline" size={13} color="#64748b" />
          <Text style={styles.metaText}>{business.postDate}</Text>
        </View>
        <View style={styles.row}>
          <View style={styles.meta}>
            <Ionicons name="location-outline" size={13} color="#64748b" />
            <Text style={styles.metaText}>{business.distance} mi away</Text>
          </View>
          {business.registrationRequired && (
            <View style={styles.regBadge}>
              <Text style={styles.regText}>Registration required</Text>
            </View>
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
    height: 150,
  },
  bookmarkBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 20,
    padding: 6,
  },
  categoryBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  categoryText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },
  body: {
    padding: 14,
  },
  name: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
    marginBottom: 2,
  },
  postTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 6,
    lineHeight: 20,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 3,
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: "#64748b",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  regBadge: {
    backgroundColor: "#fef3c7",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  regText: {
    fontSize: 11,
    color: "#92400e",
    fontWeight: "500",
  },
});
