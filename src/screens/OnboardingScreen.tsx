import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "../context/AppContext";
import {
  INTERESTS,
  NEIGHBORHOODS,
  toLocation,
  neighborhoodOf,
} from "../constants/onboarding";
import type { AccountType, OrgCategory } from "../types";

const INDIVIDUAL_STEPS = ["welcome", "account", "interests", "neighborhood", "notifications"] as const;
const ORG_STEPS = ["welcome", "account", "orgName", "orgCategory", "orgBio", "notifications"] as const;
type Step = (typeof INDIVIDUAL_STEPS)[number] | (typeof ORG_STEPS)[number];

const ORG_CATEGORIES: OrgCategory[] = ["Club", "Business", "Nonprofit", "University", "Government", "Other"];

const BLUE = "#2563eb";

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useApp();

  const [stepIndex, setStepIndex] = useState(0);
  const [accountType, setAccountType] = useState<AccountType>("individual");
  const [interests, setInterests] = useState<string[]>(state.selectedInterests);
  const [neighborhood, setNeighborhood] = useState(neighborhoodOf(state.location));
  const [pushEnabled, setPushEnabled] = useState(state.pushEnabled);
  const [inAppEnabled, setInAppEnabled] = useState(state.inAppEnabled);
  const [orgName, setOrgName] = useState("");
  const [orgCategory, setOrgCategory] = useState<OrgCategory | "">("");
  const [orgBio, setOrgBio] = useState("");

  const STEPS = accountType === "organization" ? ORG_STEPS : INDIVIDUAL_STEPS;
  const step: Step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

  const canContinue =
    step === "interests" ? interests.length > 0 :
    step === "neighborhood" ? NEIGHBORHOODS.includes(neighborhood) :
    step === "orgName" ? orgName.trim().length > 0 :
    step === "orgCategory" ? orgCategory !== "" :
    true;

  function toggleInterest(interest: string) {
    setInterests((cur) =>
      cur.includes(interest) ? cur.filter((i) => i !== interest) : [...cur, interest]
    );
  }

  function next() {
    if (!canContinue) return;
    if (!isLast) {
      setStepIndex((i) => i + 1);
      return;
    }
    dispatch({
      type: "COMPLETE_ONBOARDING",
      accountType,
      interests,
      location: toLocation(neighborhood),
      pushEnabled,
      inAppEnabled,
      orgName,
      orgCategory,
      orgBio,
    });
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Top bar: back + progress (hidden on the welcome step) */}
      {step !== "welcome" && (
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => setStepIndex((i) => i - 1)}
            style={styles.backBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="Back"
          >
            <Ionicons name="chevron-back" size={22} color="#334155" />
          </TouchableOpacity>
          <View style={styles.progress}>
            {(STEPS as readonly string[]).slice(1).map((s, i) => (
              <View
                key={s}
                style={[styles.progressSeg, i < stepIndex && styles.progressSegActive]}
              />
            ))}
          </View>
        </View>
      )}

      <ScrollView
        contentContainerStyle={[styles.content, step === "welcome" && styles.welcomeContent]}
        keyboardShouldPersistTaps="handled"
      >
        {step === "welcome" && (
          <View style={styles.welcome}>
            <View style={styles.logo}>
              <Ionicons name="home" size={36} color="#fff" />
            </View>
            <Text style={styles.welcomeTitle}>Welcome to OurBlock</Text>
            <Text style={styles.welcomeSub}>
              Discover what's happening around you: local events, neighborhood spots,
              and the people and groups on your block.
            </Text>
          </View>
        )}

        {step === "account" && (
          <>
            <Text style={styles.title}>How will you use OurBlock?</Text>
            <Text style={styles.sub}>Choose the account type that fits you.</Text>

            <OptionCard
              icon="person-outline"
              title="Individual"
              description="Find events, save favorites, join groups, and connect with neighbors."
              selected={accountType === "individual"}
              onPress={() => setAccountType("individual")}
            />
            <OptionCard
              icon="business-outline"
              title="Organization"
              description="Host events and promote your business, club, or nonprofit."
              selected={accountType === "organization"}
              onPress={() => setAccountType("organization")}
            />
          </>
        )}

        {step === "interests" && (
          <>
            <Text style={styles.title}>What are you into?</Text>
            <Text style={styles.sub}>Pick at least one. You can change these later on your profile.</Text>
            <View style={styles.chips}>
              {INTERESTS.map((interest) => {
                const active = interests.includes(interest);
                return (
                  <TouchableOpacity
                    key={interest}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => toggleInterest(interest)}
                    accessibilityState={{ selected: active }}
                  >
                    {active && <Ionicons name="checkmark" size={14} color="#fff" />}
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{interest}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        {step === "neighborhood" && (
          <>
            <Text style={styles.title}>Where's your block?</Text>
            <Text style={styles.sub}>We'll show what's happening near your neighborhood.</Text>
            <View style={styles.list}>
              {NEIGHBORHOODS.map((n, i) => {
                const active = neighborhood === n;
                return (
                  <TouchableOpacity
                    key={n}
                    style={[styles.listRow, i > 0 && styles.listRowBorder]}
                    onPress={() => setNeighborhood(n)}
                    accessibilityState={{ selected: active }}
                  >
                    <Ionicons
                      name={active ? "location" : "location-outline"}
                      size={18}
                      color={active ? BLUE : "#94a3b8"}
                    />
                    <Text style={[styles.listText, active && styles.listTextActive]}>{n}</Text>
                    {active && <Ionicons name="checkmark-circle" size={20} color={BLUE} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        {step === "orgName" && (
          <>
            <Text style={styles.title}>What's your organization called?</Text>
            <Text style={styles.sub}>This name will appear on events you create.</Text>
            <TextInput
              style={styles.textField}
              placeholder="Organization name"
              placeholderTextColor="#94a3b8"
              value={orgName}
              onChangeText={setOrgName}
              autoFocus
            />
          </>
        )}

        {step === "orgCategory" && (
          <>
            <Text style={styles.title}>What type of organization?</Text>
            <Text style={styles.sub}>Pick the category that best describes you.</Text>
            <View style={styles.chips}>
              {ORG_CATEGORIES.map((cat) => {
                const active = orgCategory === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setOrgCategory(cat)}
                    accessibilityState={{ selected: active }}
                  >
                    {active && <Ionicons name="checkmark" size={14} color="#fff" />}
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        {step === "orgBio" && (
          <>
            <Text style={styles.title}>Tell neighbors about you</Text>
            <Text style={styles.sub}>A short bio that appears on your profile. Optional.</Text>
            <TextInput
              style={[styles.textField, styles.textArea]}
              placeholder="e.g. We're a neighborhood music collective hosting shows in Oakland…"
              placeholderTextColor="#94a3b8"
              value={orgBio}
              onChangeText={setOrgBio}
              multiline
              numberOfLines={4}
            />
          </>
        )}

        {step === "notifications" && (
          <>
            <Text style={styles.title}>Stay in the loop</Text>
            <Text style={styles.sub}>
              Get reminders for events you save and updates from your groups. You can change
              this anytime in Profile → Notifications.
            </Text>
            <View style={styles.list}>
              <ToggleRow
                icon="notifications-outline"
                title="Push notifications"
                description="Event reminders and friend requests"
                value={pushEnabled}
                onChange={setPushEnabled}
              />
              <ToggleRow
                icon="chatbubble-ellipses-outline"
                title="In-app alerts"
                description="Group posts and replies while you're in the app"
                value={inAppEnabled}
                onChange={setInAppEnabled}
                bordered
              />
            </View>
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.primaryBtn, !canContinue && styles.primaryBtnDisabled]}
          onPress={next}
          disabled={!canContinue}
        >
          <Text style={styles.primaryBtnText}>
            {step === "welcome" ? "Get started" : isLast ? "Finish" : "Continue"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Pieces ──────────────────────────────────────────────────────────────────

function OptionCard({
  icon, title, description, selected, onPress, disabled, badge,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  selected: boolean;
  onPress?: () => void;
  disabled?: boolean;
  badge?: string;
}) {
  return (
    <TouchableOpacity
      style={[styles.option, selected && styles.optionSelected, disabled && styles.optionDisabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
      accessibilityState={{ selected, disabled }}
    >
      <View style={[styles.optionIcon, selected && styles.optionIconSelected]}>
        <Ionicons name={icon} size={22} color={selected ? "#fff" : "#475569"} />
      </View>
      <View style={styles.optionBody}>
        <View style={styles.optionTitleRow}>
          <Text style={styles.optionTitle}>{title}</Text>
          {badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
        </View>
        <Text style={styles.optionDesc}>{description}</Text>
      </View>
      {!disabled && (
        <Ionicons
          name={selected ? "radio-button-on" : "radio-button-off"}
          size={20}
          color={selected ? BLUE : "#cbd5e1"}
        />
      )}
    </TouchableOpacity>
  );
}

function ToggleRow({
  icon, title, description, value, onChange, bordered,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
  bordered?: boolean;
}) {
  return (
    <View style={[styles.listRow, bordered && styles.listRowBorder]}>
      <Ionicons name={icon} size={20} color="#334155" />
      <View style={styles.optionBody}>
        <Text style={styles.toggleTitle}>{title}</Text>
        <Text style={styles.optionDesc}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: BLUE, false: "#cbd5e1" }}
        thumbColor="#fff"
      />
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 12,
  },
  backBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  progress: {
    flex: 1,
    flexDirection: "row",
    gap: 6,
    marginRight: 44, // balance the back button so the bar looks centered
  },
  progressSeg: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#e2e8f0",
  },
  progressSegActive: {
    backgroundColor: BLUE,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
  },
  welcomeContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  welcome: {
    alignItems: "center",
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0f172a",
    textAlign: "center",
  },
  welcomeSub: {
    fontSize: 15,
    lineHeight: 22,
    color: "#64748b",
    textAlign: "center",
    marginTop: 12,
    paddingHorizontal: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0f172a",
  },
  sub: {
    fontSize: 14,
    lineHeight: 20,
    color: "#64748b",
    marginTop: 6,
    marginBottom: 20,
  },
  // Account type cards
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    marginBottom: 12,
  },
  optionSelected: {
    borderColor: BLUE,
    backgroundColor: "#eff6ff",
  },
  optionDisabled: {
    opacity: 0.55,
    backgroundColor: "#f8fafc",
  },
  optionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#f1f5f9",
    alignItems: "center",
    justifyContent: "center",
  },
  optionIconSelected: {
    backgroundColor: BLUE,
  },
  optionBody: {
    flex: 1,
  },
  optionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
  },
  optionDesc: {
    fontSize: 13,
    lineHeight: 18,
    color: "#64748b",
    marginTop: 2,
  },
  badge: {
    backgroundColor: "#fef3c7",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#92400e",
  },
  // Interest chips (same look as Profile)
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 10,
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
    fontSize: 14,
    fontWeight: "500",
    color: "#334155",
  },
  chipTextActive: {
    color: "#fff",
    fontWeight: "600",
  },
  // Neighborhood + notification lists
  list: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    overflow: "hidden",
  },
  listRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
  },
  listRowBorder: {
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  listText: {
    flex: 1,
    fontSize: 15,
    color: "#334155",
  },
  listTextActive: {
    color: "#0f172a",
    fontWeight: "700",
  },
  toggleTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0f172a",
  },
  // Org text inputs
  textField: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#0f172a",
    backgroundColor: "#fff",
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  // Footer button
  footer: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
  },
  primaryBtn: {
    backgroundColor: BLUE,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  primaryBtnDisabled: {
    backgroundColor: "#93c5fd",
  },
  primaryBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
