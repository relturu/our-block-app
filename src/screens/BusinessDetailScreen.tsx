import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useApp } from "../context/AppContext";
import { BUSINESSES } from "../data/seed";
import DetailActionBar from "../components/DetailActionBar";
import Toast from "../components/Toast";
import type { RootStackParamList } from "../../App";

type Props = NativeStackScreenProps<RootStackParamList, "BusinessDetail">;

export default function BusinessDetailScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();
  const [toast, setToast] = useState({ visible: false, message: "" });

  const business = BUSINESSES.find((b) => b.id === route.params.businessId);
  if (!business) {
    return <View style={styles.notFound}><Text>Not found.</Text></View>;
  }

  const saved = state.businessSavedIds.includes(business.id);
  const registered = state.registeredBusinessIds.includes(business.id);

  function showToast(msg: string) {
    setToast({ visible: true, message: msg });
    setTimeout(() => setToast({ visible: false, message: "" }), 2500);
  }

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.imageWrapper}>
          <Image source={{ uri: business.image }} style={styles.image} contentFit="cover" />
          <TouchableOpacity
            style={[styles.backBtn, { top: insets.top + 8 }]}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{business.category}</Text>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.venueName}>{business.name}</Text>
          <Text style={styles.postTitle}>{business.postTitle}</Text>

          <View style={styles.metaBlock}>
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={16} color="#2563eb" />
              <Text style={styles.metaText}>{business.postDate}</Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={16} color="#2563eb" />
              <Text style={styles.metaText}>{business.address} · {business.distance} mi</Text>
            </View>
          </View>

          <Text style={styles.descTitle}>About this event</Text>
          <Text style={styles.desc}>{business.description}</Text>

          {business.registrationRequired && (
            <View style={styles.regNotice}>
              <Ionicons name="information-circle-outline" size={16} color="#92400e" />
              <Text style={styles.regText}>Advance registration required to attend.</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <DetailActionBar
        actions={[
          {
            icon: saved ? "bookmark" : "bookmark-outline",
            label: "Save",
            active: saved,
            onPress: () => {
              dispatch({ type: "TOGGLE_BUSINESS_SAVED", id: business.id });
              showToast(saved ? "Removed from saved" : "Saved!");
            },
          },
          ...(business.registrationRequired
            ? [{
                icon: (registered ? "checkmark-circle" : "ticket-outline") as any,
                label: registered ? "Registered" : "Register",
                active: registered,
                onPress: () => {
                  dispatch({ type: "TOGGLE_BUSINESS_REGISTERED", id: business.id });
                  showToast(registered ? "Registration cancelled" : "Registered!");
                },
              }]
            : []),
          {
            icon: "share-outline" as any,
            label: "Share",
            onPress: () => showToast("Copied link!"),
          },
        ]}
      />

      <Toast message={toast.message} visible={toast.visible} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: { paddingBottom: 16 },
  imageWrapper: { position: "relative" },
  image: { width: "100%", height: 220 },
  backBtn: {
    position: "absolute",
    left: 16,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 20,
    padding: 8,
  },
  categoryBadge: {
    position: "absolute",
    bottom: 12,
    left: 16,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  categoryText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  body: { padding: 20 },
  venueName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#64748b",
    marginBottom: 2,
  },
  postTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
    lineHeight: 28,
    marginBottom: 16,
  },
  metaBlock: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 14,
    gap: 8,
    marginBottom: 20,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaText: {
    fontSize: 14,
    color: "#334155",
    fontWeight: "500",
  },
  descTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  desc: {
    fontSize: 14,
    color: "#334155",
    lineHeight: 22,
    marginBottom: 16,
  },
  regNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#fef3c7",
    borderRadius: 10,
    padding: 12,
  },
  regText: {
    flex: 1,
    fontSize: 13,
    color: "#92400e",
    lineHeight: 18,
  },
});
