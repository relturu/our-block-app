import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";

import { AppProvider } from "./src/context/AppContext";
import { MAX_APP_WIDTH, MAX_APP_HEIGHT } from "./src/constants/layout";

// Screens
import DiscoverScreen from "./src/screens/DiscoverScreen";
import SavedScreen from "./src/screens/SavedScreen";
import CommunitiesScreen from "./src/screens/CommunitiesScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import EventDetailScreen from "./src/screens/EventDetailScreen";
import BusinessDetailScreen from "./src/screens/BusinessDetailScreen";
import CommunityDetailScreen from "./src/screens/CommunityDetailScreen";
import FriendProfileScreen from "./src/screens/FriendProfileScreen";

// ─── Navigation types ────────────────────────────────────────────────────────

export type RootStackParamList = {
  // Tab screens
  Discover: undefined;
  Saved: undefined;
  Communities: undefined;
  Profile: undefined;
  // Detail screens
  EventDetail: { eventId: number };
  BusinessDetail: { businessId: number };
  CommunityDetail: { communityId: number };
  FriendProfile: { friendId: string };
};

// ─── Navigators ──────────────────────────────────────────────────────────────

const Tab = createBottomTabNavigator<RootStackParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function TabNavigator() {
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
          height: 60,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
        tabBarIcon: ({ color, size, focused }) => {
          const icons: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
            Discover: { active: "compass", inactive: "compass-outline" },
            Saved: { active: "bookmark", inactive: "bookmark-outline" },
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
      <Tab.Screen name="Saved" component={SavedScreen} />
      <Tab.Screen name="Communities" component={CommunitiesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// ─── Root Stack ──────────────────────────────────────────────────────────────

function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Discover" component={TabNavigator} />
      <Stack.Screen name="EventDetail" component={EventDetailScreen} />
      <Stack.Screen name="BusinessDetail" component={BusinessDetailScreen} />
      <Stack.Screen name="CommunityDetail" component={CommunityDetailScreen} />
      <Stack.Screen name="FriendProfile" component={FriendProfileScreen} />
    </Stack.Navigator>
  );
}

// ─── App root ────────────────────────────────────────────────────────────────

export default function App() {
  const app = (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <RootNavigator />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );

  // On web, center the app in a phone-width frame instead of stretching it.
  if (Platform.OS !== "web") return app;
  return (
    <View style={webStyles.backdrop}>
      <View style={webStyles.phone}>{app}</View>
    </View>
  );
}

const webStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  phone: {
    width: "100%",
    height: "100%",
    maxWidth: MAX_APP_WIDTH,
    maxHeight: MAX_APP_HEIGHT,
    backgroundColor: "#fff",
    borderRadius: 24,
    overflow: "hidden",
    boxShadow: "0 0 24px rgba(15, 23, 42, 0.15)",
  },
});
