import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useApp } from "../context/AppContext";
import type { Category } from "../types";
import type { RootStackParamList } from "../../App";

type Props = NativeStackScreenProps<RootStackParamList, "CreateEditEvent">;

const PRESET_IMAGES = [
  { label: "Workshop",     uri: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=85" },
  { label: "Presentation", uri: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=85" },
  { label: "Community",    uri: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=85" },
  { label: "Design",       uri: "https://images.unsplash.com/photo-1515169273894-7e876dcdc721?auto=format&fit=crop&w=900&q=85" },
  { label: "Volunteering", uri: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=900&q=85" },
  { label: "Social",       uri: "https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=900&q=85" },
  { label: "Outdoors",     uri: "https://images.unsplash.com/photo-1448906654166-444d494666b3?auto=format&fit=crop&w=900&q=85" },
  { label: "Technology",   uri: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=85" },
];

const CATEGORY_OPTIONS: Category[] = [
  "Music", "Food", "Arts", "Outdoors", "Sports", "Volunteering", "Technology",
];

const BLUE = "#2563eb";

export default function CreateEditEventScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();

  const eventId = route.params?.eventId;
  const existing = eventId !== undefined
    ? state.orgEvents.find((e) => e.id === eventId)
    : undefined;

  const [title, setTitle] = useState(existing?.title ?? "");
  const [date, setDate] = useState(existing?.date ?? "");
  const [time, setTime] = useState(existing?.time ?? "");
  const [location, setLocation] = useState(existing?.location ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [tags, setTags] = useState<Category[]>(existing?.tags ?? []);
  const [image, setImage] = useState(existing?.image ?? "");

  const isEdit = existing !== undefined;
  const canSubmit = title.trim().length > 0 && date.trim().length > 0 &&
    time.trim().length > 0 && location.trim().length > 0;

  function toggleTag(tag: Category) {
    setTags((cur) =>
      cur.includes(tag) ? cur.filter((t) => t !== tag) : [...cur, tag]
    );
  }

  function submit() {
    if (!canSubmit) return;
    const event = {
      id: isEdit ? existing!.id : Date.now(),
      title: title.trim(),
      date: date.trim(),
      time: time.trim(),
      location: location.trim(),
      description: description.trim(),
      tags,
      image: image.trim(),
      organizer: state.orgName || "My Organization",
      friends: [] as string[],
      distance: 0,
    };
    if (isEdit) {
      dispatch({ type: "UPDATE_EVENT", event });
    } else {
      dispatch({ type: "CREATE_EVENT", event });
    }
    navigation.goBack();
  }

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#334155" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEdit ? "Edit Event" : "New Event"}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <FormField label="Event title *">
          <TextInput
            style={styles.input}
            placeholder="e.g. Jazz Night at Kelly Strayhorn"
            placeholderTextColor="#94a3b8"
            value={title}
            onChangeText={setTitle}
          />
        </FormField>

        <View style={styles.row}>
          <View style={styles.flex1}>
            <FormField label="Date *">
              <TextInput
                style={styles.input}
                placeholder="e.g. May 16"
                placeholderTextColor="#94a3b8"
                value={date}
                onChangeText={setDate}
              />
            </FormField>
          </View>
          <View style={styles.flex1}>
            <FormField label="Time *">
              <TextInput
                style={styles.input}
                placeholder="e.g. 6:30 PM"
                placeholderTextColor="#94a3b8"
                value={time}
                onChangeText={setTime}
              />
            </FormField>
          </View>
        </View>

        <FormField label="Location *">
          <TextInput
            style={styles.input}
            placeholder="e.g. 5941 Penn Ave, Pittsburgh"
            placeholderTextColor="#94a3b8"
            value={location}
            onChangeText={setLocation}
          />
        </FormField>

        <FormField label="Description">
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Tell people what to expect…"
            placeholderTextColor="#94a3b8"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
          />
        </FormField>

        <FormField label="Category tags">
          <View style={styles.chips}>
            {CATEGORY_OPTIONS.map((cat) => {
              const active = tags.includes(cat);
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => toggleTag(cat)}
                  accessibilityState={{ selected: active }}
                >
                  {active && <Ionicons name="checkmark" size={13} color="#fff" />}
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </FormField>

        <FormField label="Cover photo">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.imagePickerRow}
          >
            {PRESET_IMAGES.map((item) => {
              const selected = image === item.uri;
              return (
                <TouchableOpacity
                  key={item.uri}
                  style={styles.imageThumbWrap}
                  onPress={() => setImage(selected ? "" : item.uri)}
                  activeOpacity={0.8}
                >
                  <Image
                    source={{ uri: item.uri }}
                    style={[styles.imageThumb, selected && styles.imageThumbSelected]}
                    contentFit="cover"
                  />
                  {selected && (
                    <View style={styles.imageCheckmark}>
                      <Ionicons name="checkmark" size={12} color="#fff" />
                    </View>
                  )}
                  <Text style={styles.imageThumbLabel}>{item.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </FormField>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
          onPress={submit}
          disabled={!canSubmit}
        >
          <Text style={styles.submitBtnText}>{isEdit ? "Save Changes" : "Publish Event"}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    backgroundColor: "#fff",
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0f172a",
  },
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 24,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  flex1: {
    flex: 1,
  },
  field: {
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: "#0f172a",
    backgroundColor: "#fafafa",
  },
  textArea: {
    minHeight: 96,
    textAlignVertical: "top",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#fff",
  },
  chipActive: {
    backgroundColor: BLUE,
    borderColor: BLUE,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#334155",
  },
  chipTextActive: {
    color: "#fff",
    fontWeight: "600",
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    backgroundColor: "#fff",
  },
  submitBtn: {
    backgroundColor: BLUE,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  submitBtnDisabled: {
    backgroundColor: "#93c5fd",
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  imagePickerRow: {
    paddingVertical: 4,
  },
  imageThumbWrap: {
    marginRight: 10,
    alignItems: "center",
  },
  imageThumb: {
    width: 100,
    height: 70,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#e2e8f0",
  },
  imageThumbSelected: {
    borderColor: "#2563eb",
  },
  imageThumbLabel: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 4,
  },
  imageCheckmark: {
    position: "absolute",
    bottom: 20,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
  },
});
