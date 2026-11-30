import React from "react";
import { View, StyleSheet, Platform, useWindowDimensions } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  SafeAreaProvider,
  SafeAreaInsetsContext,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";

import { AppProvider, useApp } from "./src/context/AppContext";
import { OverlayHostProvider } from "./src/components/OverlayHost";
import {
  MAX_APP_WIDTH,
  MAX_APP_HEIGHT,
  WEB_FRAME_INSETS,
  WEB_FRAME_MARGIN,
  WEB_FRAME_MIN_WINDOW_WIDTH,
} from "./src/constants/layout";

// Screens
import DiscoverScreen from "./src/screens/DiscoverScreen";
import SavedScreen from "./src/screens/SavedScreen";
import CommunitiesScreen from "./src/screens/CommunitiesScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import EventDetailScreen from "./src/screens/EventDetailScreen";
import BusinessDetailScreen from "./src/screens/BusinessDetailScreen";
import CommunityDetailScreen from "./src/screens/CommunityDetailScreen";
import FriendProfileScreen from "./src/screens/FriendProfileScreen";
import OnboardingScreen from "./src/screens/OnboardingScreen";
import MyEventsScreen from "./src/screens/MyEventsScreen";
import CreateEditEventScreen from "./src/screens/CreateEditEventScreen";
import OrganizationCollectionsScreen from "./src/screens/OrganizationCollectionsScreen";
import CollectionDetailScreen from "./src/screens/CollectionDetailScreen";

// ─── Navigation types ────────────────────────────────────────────────────────

export type RootStackParamList = {
  Onboarding: undefined;
  // Tab screens
  Discover: undefined;
  Saved: undefined;
  MyEvents: undefined;
  Communities: undefined;
  Profile: undefined;
  // Detail screens
  EventDetail: { eventId: number; pastEvent?: boolean };
  BusinessDetail: { businessId: number };
  CommunityDetail: { communityId: number };
  FriendProfile: { friendId: string };
  CreateEditEvent: { eventId?: number };
  OrganizationCollections: undefined;
  CollectionDetail: { collectionId: string };
};

// ─── Navigators ──────────────────────────────────────────────────────────────

const Tab = createBottomTabNavigator<RootStackParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function TabNavigator() {
  // A fixed height would squash the home-indicator inset, so add it on top.
  const insets = useSafeAreaInsets();
  const { state } = useApp();
  const isOrg = state.accountType === "organization";
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#2563eb",
        tabBarInactiveTintColor: "#94a3b8",
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopColor: "#e2e8f0",
          borderTopWidth: 1,
          height: 60 + insets.bottom,
          paddingBottom: 8 + insets.bottom,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
        tabBarIcon: ({ color, size, focused }) => {
          const icons: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
            Discover: { active: "compass", inactive: "compass-outline" },
            Saved: { active: "bookmark", inactive: "bookmark-outline" },
            MyEvents: { active: "create", inactive: "create-outline" },
            Communities: { active: "people", inactive: "people-outline" },
            Profile: { active: "person", inactive: "person-outline" },
          };
          const iconSet = icons[route.name];
          if (!iconSet) return null;
          return <Ionicons name={focused ? iconSet.active : iconSet.inactive} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      {isOrg ? (
        <Tab.Screen name="MyEvents" component={MyEventsScreen} options={{ title: "My Events" }} />
      ) : (
        <Tab.Screen name="Saved" component={SavedScreen} />
      )}
      <Tab.Screen name="Communities" component={CommunitiesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// ─── Root Stack ──────────────────────────────────────────────────────────────

function RootNavigator() {
  const { state, isHydrated } = useApp();

  // Wait for saved state so returning users don't see onboarding flash by.
  if (!isHydrated) return <View style={{ flex: 1, backgroundColor: "#fff" }} />;

  // Until onboarding is completed (first launch, or after "Restart
  // Onboarding" on Profile) only the onboarding flow is available.
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!state.onboarded ? (
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      ) : (
        <>
          <Stack.Screen name="Discover" component={TabNavigator} />
          <Stack.Screen name="EventDetail" component={EventDetailScreen} />
          <Stack.Screen name="BusinessDetail" component={BusinessDetailScreen} />
          <Stack.Screen name="CommunityDetail" component={CommunityDetailScreen} />
          <Stack.Screen name="FriendProfile" component={FriendProfileScreen} />
          <Stack.Screen name="CreateEditEvent" component={CreateEditEventScreen} />
          <Stack.Screen name="OrganizationCollections" component={OrganizationCollectionsScreen} />
          <Stack.Screen name="CollectionDetail" component={CollectionDetailScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

// ─── App root ────────────────────────────────────────────────────────────────

function AppContent() {
  return (
    <AppProvider>
      {/* Web: pop-ups render into this layer so they stay inside the app screen. */}
      <OverlayHostProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <RootNavigator />
        </NavigationContainer>
      </OverlayHostProvider>
    </AppProvider>
  );
}

export default function App() {
  const window = useWindowDimensions();
  const framed = Platform.OS === "web" && window.width >= WEB_FRAME_MIN_WINDOW_WIDTH;

  // Native, or a phone-sized browser: render full screen with real insets.
  if (!framed) {
    return (
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    );
  }

  // Desktop web: render an iPhone 17-sized screen, scaled down to fit the
  // window, with simulated status-bar / home-indicator insets.
  const scale = Math.min(
    1,
    (window.height - WEB_FRAME_MARGIN * 2) / MAX_APP_HEIGHT,
    (window.width - WEB_FRAME_MARGIN * 2) / MAX_APP_WIDTH
  );

  return (
    <View style={webStyles.backdrop}>
      <View style={{ width: MAX_APP_WIDTH * scale, height: MAX_APP_HEIGHT * scale }}>
        <View style={[webStyles.phone, { transform: [{ scale }] }]}>
          <SafeAreaProvider>
            <SafeAreaInsetsContext.Provider value={WEB_FRAME_INSETS}>
              <AppContent />
            </SafeAreaInsetsContext.Provider>
          </SafeAreaProvider>
        </View>
      </View>
    </View>
  );
}

const webStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  phone: {
    width: MAX_APP_WIDTH,
    height: MAX_APP_HEIGHT,
    transformOrigin: "top left",
    backgroundColor: "#fff",
    borderRadius: 44,
    overflow: "hidden",
    boxShadow: "0 8px 32px rgba(15, 23, 42, 0.18)",
  },
});
