// src/components/ui/LimitBanner.tsx

import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "../../constants/colors";
import { Typography } from "../../constants/typography";
import { Layout } from "../../constants/layout";

interface LimitBannerProps {
  visible: boolean;
  onDismiss: () => void;
}

const BANNER_HEIGHT = 100;

export function LimitBanner({ visible, onDismiss }: LimitBannerProps) {
  const translateY = useSharedValue(-BANNER_HEIGHT);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, { stiffness: 200, damping: 22 });
    } else {
      translateY.value = withTiming(
        -BANNER_HEIGHT,
        { duration: 300 },
        (finished: boolean | undefined) => {
          if (finished) {
            runOnJS(onDismiss)();
          }
        },
      );
    }
  }, [visible, translateY, onDismiss]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.banner, animatedStyle]} pointerEvents="none">
      <View style={styles.content}>
        <MaterialCommunityIcons
          name="bell-ring-outline"
          size={22}
          color={Colors.bgBase}
          style={styles.icon}
        />
        <View style={styles.textContainer}>
          <Text style={styles.title}>Product limit reached!</Text>
          <Text style={styles.subtitle}>{"You've added all 5 products."}</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 999,
    backgroundColor: Colors.gold,
    paddingTop: Layout.space48,
    paddingBottom: Layout.space16,
    paddingHorizontal: Layout.space16,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    marginRight: Layout.space12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontFamily: Typography.fontBold,
    fontSize: Typography.size15,
    color: Colors.bgBase,
  },
  subtitle: {
    fontFamily: Typography.fontRegular,
    fontSize: Typography.size13,
    color: Colors.bgBase,
    opacity: 0.8,
    marginTop: Layout.space2,
  },
});
