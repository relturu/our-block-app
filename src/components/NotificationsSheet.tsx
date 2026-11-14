import React from "react";
import { View, Text, Switch, StyleSheet } from "react-native";
import BottomSheet from "./BottomSheet";

interface Props {
  visible: boolean;
  onClose: () => void;
  pushEnabled: boolean;
  inAppEnabled: boolean;
  onTogglePush: () => void;
  onToggleInApp: () => void;
}

export default function NotificationsSheet({
  visible,
  onClose,
  pushEnabled,
  inAppEnabled,
  onTogglePush,
  onToggleInApp,
}: Props) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title="Notifications">
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={styles.label}>Push notifications</Text>
          <Text style={styles.sub}>Reminders, friend activity, event updates</Text>
        </View>
        <Switch
          value={pushEnabled}
          onValueChange={onTogglePush}
          trackColor={{ true: "#2563eb", false: "#e2e8f0" }}
        />
      </View>
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={styles.label}>In-app alerts</Text>
          <Text style={styles.sub}>Banners shown while using the app</Text>
        </View>
        <Switch
          value={inAppEnabled}
          onValueChange={onToggleInApp}
          trackColor={{ true: "#2563eb", false: "#e2e8f0" }}
        />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  info: { flex: 1, marginRight: 16 },
  label: { fontSize: 15, fontWeight: "600", color: "#0f172a" },
  sub: { fontSize: 12, color: "#64748b", marginTop: 2 },
});
