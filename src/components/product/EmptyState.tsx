// src/components/product/EmptyState.tsx

import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Colors } from "../../constants/colors";
import { Typography } from "../../constants/typography";
import { Layout } from "../../constants/layout";
import { Button } from "../ui/Button";

export function EmptyState() {
  const router = useRouter();
  const floatY = useSharedValue(0);

  useEffect(() => {
    floatY.value = withRepeat(
      withTiming(-8, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [floatY]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.iconContainer, floatStyle]}>
        <View style={styles.iconBg}>
          <MaterialCommunityIcons
            name="package-variant-closed"
            size={64}
            color={Colors.borderActive}
          />
        </View>
      </Animated.View>

      <Text style={styles.headline}>No Products Yet</Text>
      <Text style={styles.subtext}>
        {
          "Start building your product catalogue.\nTap the button below to add your first product."
        }
      </Text>

      <View style={styles.ctaContainer}>
        <Button
          label="Add Your First Product"
          variant="primary"
          height={48}
          icon={
            <MaterialCommunityIcons
              name="plus-circle-outline"
              size={18}
              color={Colors.white}
            />
          }
          onPress={() => router.push("/add-product")}
          accessibilityLabel="Add your first product"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Layout.space40,
  },
  iconContainer: {
    marginBottom: Layout.space8,
  },
  iconBg: {
    width: 120,
    height: 120,
    borderRadius: Layout.radius24,
    backgroundColor: Colors.bgSurface,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  headline: {
    fontFamily: Typography.fontBold,
    fontSize: Typography.size24,
    color: Colors.textPrimary,
    marginTop: Layout.space24,
    textAlign: "center",
  },
  subtext: {
    fontFamily: Typography.fontRegular,
    fontSize: Typography.size15,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: Layout.space8,
    lineHeight: 22,
  },
  ctaContainer: {
    marginTop: Layout.space32,
    width: "100%",
  },
});
