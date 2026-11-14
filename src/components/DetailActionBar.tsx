import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Action {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  active?: boolean;
  onPress: () => void;
}

interface Props {
  actions: Action[];
}

export default function DetailActionBar({ actions }: Props) {
  return (
    <View style={styles.bar}>
      {actions.map((action) => (
        <TouchableOpacity key={action.label} style={styles.action} onPress={action.onPress}>
          <Ionicons
            name={action.icon}
            size={22}
            color={action.active ? "#2563eb" : "#64748b"}
          />
          <Text style={[styles.label, action.active && styles.activeLabel]}>{action.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 14,
    paddingHorizontal: 8,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  action: {
    alignItems: "center",
    gap: 4,
    minWidth: 60,
  },
  label: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "500",
  },
  activeLabel: {
    color: "#2563eb",
  },
});
