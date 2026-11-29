import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TouchableWithoutFeedback,
  Animated,
  Easing,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useOverlayHost } from "./OverlayHost";
import { createPortal } from "./portal";

interface Props {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  snapHeight?: number; // optional fixed height
}

export default function BottomSheet({ visible, onClose, title, children, snapHeight }: Props) {
  const insets = useSafeAreaInsets();
  const host = useOverlayHost();

  const sheet = (
    <>
      <View style={styles.handle} />
      {title ? (
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={styles.close}>✕</Text>
          </TouchableOpacity>
        </View>
      ) : null}
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={styles.content}
      >
        {children}
      </ScrollView>
    </>
  );
  const sheetStyle = [
    styles.sheet,
    snapHeight ? { height: snapHeight } : { maxHeight: "80%" as const },
    { paddingBottom: insets.bottom + 16 },
  ];

  // Web: render inside the phone screen instead of over the whole browser.
  if (Platform.OS === "web" && host && createPortal) {
    return (
      <WebSheet visible={visible} onClose={onClose} host={host} sheetStyle={sheetStyle}>
        {sheet}
      </WebSheet>
    );
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>
      <View style={sheetStyle}>{sheet}</View>
    </Modal>
  );
}

// ─── Web: portal into the phone frame's overlay host ─────────────────────────

function WebSheet({
  visible,
  onClose,
  host,
  sheetStyle,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  host: Element;
  sheetStyle: React.ComponentProps<typeof View>["style"];
  children: React.ReactNode;
}) {
  // Stay mounted until the close animation finishes.
  const [mounted, setMounted] = useState(visible);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(progress, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: false,
      }).start(({ finished }) => finished && setMounted(false));
    }
  }, [visible, progress]);

  // Escape closes the sheet, like Modal's onRequestClose.
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, onClose]);

  if (!mounted) return null;

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [900, 0] });

  return createPortal!(
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdropColor, { opacity: progress }]}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={StyleSheet.absoluteFill} />
        </TouchableWithoutFeedback>
      </Animated.View>
      <Animated.View style={[sheetStyle, styles.webSheetPosition, { transform: [{ translateY }] }]}>
        {children}
      </Animated.View>
    </View>,
    host
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  backdropColor: {
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 8,
  },
  webSheetPosition: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#e2e8f0",
    alignSelf: "center",
    marginBottom: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
  },
  close: {
    fontSize: 16,
    color: "#64748b",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
});
