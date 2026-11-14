import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import BottomSheet from "./BottomSheet";
import type { SortOption } from "../types";

interface FilterState {
  sort: SortOption;
  maxDistance: number;
  category: string | null;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  value: FilterState;
  onChange: (v: FilterState) => void;
}

const SORT_OPTIONS: { label: string; value: SortOption }[] = [
  { label: "Recommended", value: "default" },
  { label: "Nearest first", value: "distance" },
  { label: "A → Z", value: "az" },
  { label: "Z → A", value: "za" },
];

const DISTANCE_OPTIONS = [1, 2, 3, 5, 10];

const CATEGORIES = ["Music", "Food", "Arts", "Outdoors", "Sports", "Volunteering", "Technology"];

export default function FilterSheet({ visible, onClose, value, onChange }: Props) {
  const [local, setLocal] = useState<FilterState>(value);

  function apply() {
    onChange(local);
    onClose();
  }

  function reset() {
    const def: FilterState = { sort: "default", maxDistance: 10, category: null };
    setLocal(def);
    onChange(def);
    onClose();
  }

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Filter & Sort">
      <Text style={styles.section}>Sort by</Text>
      <View style={styles.row}>
        {SORT_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[styles.chip, local.sort === opt.value && styles.activeChip]}
            onPress={() => setLocal((s) => ({ ...s, sort: opt.value }))}
          >
            <Text style={[styles.chipText, local.sort === opt.value && styles.activeText]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.section}>Max distance</Text>
      <View style={styles.row}>
        {DISTANCE_OPTIONS.map((d) => (
          <TouchableOpacity
            key={d}
            style={[styles.chip, local.maxDistance === d && styles.activeChip]}
            onPress={() => setLocal((s) => ({ ...s, maxDistance: d }))}
          >
            <Text style={[styles.chipText, local.maxDistance === d && styles.activeText]}>
              {d} mi
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.section}>Category</Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.chip, local.category === null && styles.activeChip]}
          onPress={() => setLocal((s) => ({ ...s, category: null }))}
        >
          <Text style={[styles.chipText, local.category === null && styles.activeText]}>All</Text>
        </TouchableOpacity>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, local.category === cat && styles.activeChip]}
            onPress={() => setLocal((s) => ({ ...s, category: cat }))}
          >
            <Text style={[styles.chipText, local.category === cat && styles.activeText]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.resetBtn} onPress={reset}>
          <Text style={styles.resetTxt}>Reset</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.applyBtn} onPress={apply}>
          <Text style={styles.applyTxt}>Apply</Text>
        </TouchableOpacity>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  section: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748b",
    marginTop: 16,
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  activeChip: {
    backgroundColor: "#2563eb",
    borderColor: "#2563eb",
  },
  chipText: {
    fontSize: 13,
    color: "#475569",
    fontWeight: "500",
  },
  activeText: {
    color: "#fff",
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
    marginBottom: 8,
  },
  resetBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
  },
  resetTxt: {
    fontSize: 15,
    fontWeight: "600",
    color: "#334155",
  },
  applyBtn: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#2563eb",
    alignItems: "center",
  },
  applyTxt: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
  },
});
