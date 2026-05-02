// src/components/product/LimitBar.tsx

import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, type LayoutChangeEvent } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { Colors } from "../../constants/colors";
import { Typography } from "../../constants/typography";
import { Layout } from "../../constants/layout";
import { MAX_PRODUCTS } from "../../types";

interface LimitBarProps {
  count: number;
}

function getCountColor(count: number): string {
  if (count >= MAX_PRODUCTS) return Colors.danger;
  if (count >= 4) return Colors.gold;
  return Colors.textPrimary;
}

function getFillColor(count: number): string {
  if (count >= MAX_PRODUCTS) return Colors.danger;
  if (count >= 4) return Colors.gold;
  return Colors.accentPrimary;
}

export function LimitBar({ count }: LimitBarProps) {
  const fillWidth = useSharedValue(0);
  const [trackWidth, setTrackWidth] = useState(0);

  const handleTrackLayout = (e: LayoutChangeEvent) => {
    setTrackWidth(e.nativeEvent.layout.width);
  };

  useEffect(() => {
    if (trackWidth === 0) return;
    const target = (count / MAX_PRODUCTS) * trackWidth;
    fillWidth.value = withSpring(target, { stiffness: 180, damping: 20 });
  }, [count, trackWidth, fillWidth]);

  // Use numeric width in pixels — no template literals on UI thread
  const fillColor = getFillColor(count);
  const fillStyle = useAnimatedStyle(() => ({
    width: fillWidth.value,
    backgroundColor: fillColor,
  }));

  const remaining = MAX_PRODUCTS - count;

  return (
    <View style={styles.card}>
      {/* Top row: label + count */}
      <View style={styles.topRow}>
        <Text style={styles.label}>PRODUCTS</Text>
        <Text style={[styles.count, { color: getCountColor(count) }]}>
          {count} / {MAX_PRODUCTS}
        </Text>
      </View>

      {/* Progress track */}
      <View style={styles.track} onLayout={handleTrackLayout}>
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>

      {/* Bottom status text */}
      {count < MAX_PRODUCTS ? (
        <Text style={styles.statusText}>
          {`Add up to ${remaining} more product${remaining !== 1 ? "s" : ""}`}
        </Text>
      ) : (
        <Text style={[styles.statusText, styles.limitText]}>
          Limit reached — remove a product to add another
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bgSurface,
    borderRadius: Layout.radius16,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    padding: Layout.space16,
    marginHorizontal: Layout.space20,
    marginBottom: Layout.space12,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Layout.space10,
  },
  label: {
    fontFamily: Typography.fontMedium,
    fontSize: Typography.size13,
    color: Colors.textSecondary,
    letterSpacing: 0.8,
  },
  count: {
    fontFamily: Typography.fontBold,
    fontSize: Typography.size20,
  },
  track: {
    height: 6,
    backgroundColor: Colors.bgOverlay,
    borderRadius: Layout.radius4,
    overflow: "hidden",
    marginBottom: Layout.space8,
  },
  fill: {
    height: "100%",
    borderRadius: Layout.radius4,
  },
  statusText: {
    fontFamily: Typography.fontRegular,
    fontSize: Typography.size12,
    color: Colors.textSecondary,
  },
  limitText: {
    color: Colors.danger,
  },
});
