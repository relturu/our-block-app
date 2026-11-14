import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Image } from "expo-image";

interface AvatarItem {
  name: string;
  avatar?: string;
}

interface Props {
  items: AvatarItem[];
  max?: number;
  size?: number;
}

export default function AvatarStack({ items, max = 3, size = 28 }: Props) {
  const visible = items.slice(0, max);
  const extra = items.length - visible.length;

  return (
    <View style={styles.row}>
      {visible.map((item, i) => (
        <View
          key={i}
          style={[
            styles.circle,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              marginLeft: i === 0 ? 0 : -(size * 0.3),
            },
          ]}
        >
          {item.avatar ? (
            <Image
              source={{ uri: item.avatar }}
              style={{ width: size, height: size, borderRadius: size / 2 }}
              contentFit="cover"
            />
          ) : (
            <Text style={[styles.initials, { fontSize: size * 0.36 }]}>
              {item.name.charAt(0)}
            </Text>
          )}
        </View>
      ))}
      {extra > 0 && (
        <View
          style={[
            styles.circle,
            styles.extra,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              marginLeft: -(size * 0.3),
            },
          ]}
        >
          <Text style={[styles.initials, { fontSize: size * 0.33 }]}>+{extra}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  circle: {
    backgroundColor: "#dbeafe",
    borderWidth: 1.5,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  extra: {
    backgroundColor: "#e2e8f0",
  },
  initials: {
    color: "#2563eb",
    fontWeight: "700",
  },
});
