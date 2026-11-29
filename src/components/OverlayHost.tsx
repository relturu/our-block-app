import React, { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { View, StyleSheet, Platform } from "react-native";

// On web, React Native's <Modal> renders into document.body and covers the
// whole browser. This host is a layer on top of the app screen that pop-ups
// portal into instead, so they stay inside the phone frame (like on a phone).
const OverlayHostContext = createContext<Element | null>(null);

export function OverlayHostProvider({ children }: { children: ReactNode }) {
  const [host, setHost] = useState<Element | null>(null);
  // Stable ref callback; on react-native-web a View ref is its DOM element.
  const hostRef = useCallback((node: unknown) => {
    setHost(node as Element | null);
  }, []);

  if (Platform.OS !== "web") return <>{children}</>;

  return (
    <OverlayHostContext.Provider value={host}>
      <View style={styles.root}>
        {children}
        <View
          ref={hostRef}
          style={styles.host}
          pointerEvents="box-none"
        />
      </View>
    </OverlayHostContext.Provider>
  );
}

export function useOverlayHost(): Element | null {
  return useContext(OverlayHostContext);
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  host: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
});
