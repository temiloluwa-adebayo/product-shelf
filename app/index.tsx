// app/index.tsx
// Home screen — the primary view of ProductShelf.

import React, { useRef, useState, useEffect, useCallback } from "react";
import { StyleSheet, Text, View, Pressable } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSpring,
  Easing,
} from "react-native-reanimated";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { SafeScreen } from "../src/components/ui/SafeScreen";
import { LimitBanner } from "../src/components/ui/LimitBanner";
import { ProductList } from "../src/components/product/ProductList";
import { LimitBar } from "../src/components/product/LimitBar";
import { useProductContext } from "../src/context/ProductContext";
import { scheduleProductLimitNotification } from "../src/hooks/useNotifications";
import { Colors } from "../src/constants/colors";
import { Typography } from "../src/constants/typography";
import { Layout } from "../src/constants/layout";
import { MAX_PRODUCTS } from "../src/types";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function HomeScreen() {
  const router = useRouter();
  const { state, deleteProduct, canAddMore, isAtLimit } = useProductContext();
  const count = state.products.length;

  const [showLimitBanner, setShowLimitBanner] = useState(false);

  // Tracks previous count to fire notification only on transition to 5
  const prevCountRef = useRef(count);

  useEffect(() => {
    const prev = prevCountRef.current;
    const current = count;

    if (prev < MAX_PRODUCTS && current === MAX_PRODUCTS) {
      scheduleProductLimitNotification();
      setShowLimitBanner(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    prevCountRef.current = current;
  }, [count]);

  // Auto-dismiss banner after 3.5s, cleaned up on unmount
  useEffect(() => {
    if (!showLimitBanner) return;
    const timer = setTimeout(() => setShowLimitBanner(false), 3500);
    return () => clearTimeout(timer);
  }, [showLimitBanner]);

  // Pulse animation on add button when no products exist
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (count === 0) {
      pulseScale.value = withRepeat(
        withTiming(1.03, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      );
    } else {
      pulseScale.value = withSpring(1);
    }
  }, [count, pulseScale]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const handleAddPress = useCallback(() => {
    if (isAtLimit) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/add-product");
  }, [isAtLimit, router]);

  const handleDelete = useCallback(
    (id: string) => {
      deleteProduct(id);
    },
    [deleteProduct],
  );

  return (
    <SafeScreen>
      {/* In-app limit banner — slides in from top */}
      <LimitBanner
        visible={showLimitBanner}
        onDismiss={() => setShowLimitBanner(false)}
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.appTitle}>ProductShelf</Text>
          <Text style={styles.appSubtitle}>Manage your product catalogue</Text>
        </View>
        <View style={styles.headerIconBtn} accessibilityLabel="Store">
          <MaterialCommunityIcons
            name="store-outline"
            size={20}
            color={Colors.accentBright}
          />
        </View>
      </View>

      {/* Limit bar */}
      <LimitBar count={count} />

      {/* Product list */}
      <ProductList products={state.products} onDelete={handleDelete} />

      {/* Fixed bottom add button */}
      <View style={styles.bottomBar}>
        {canAddMore ? (
          <Animated.View style={[styles.addButtonWrapper, pulseStyle]}>
            <AnimatedPressable
              onPress={handleAddPress}
              style={styles.addButton}
              accessibilityLabel="Add product"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons
                name="plus"
                size={20}
                color={Colors.white}
                style={styles.addIcon}
              />
              <Text style={styles.addButtonLabel}>Add Product</Text>
            </AnimatedPressable>
          </Animated.View>
        ) : (
          <View style={[styles.addButton, styles.disabledButton]}>
            <MaterialCommunityIcons
              name="lock-outline"
              size={20}
              color={Colors.textDisabled}
              style={styles.addIcon}
            />
            <Text style={styles.disabledButtonLabel}>
              Product Limit Reached
            </Text>
          </View>
        )}
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Layout.space20,
    paddingTop: Layout.space16,
    paddingBottom: Layout.space16,
    minHeight: Layout.headerHeight,
  },
  headerLeft: {
    flex: 1,
  },
  appTitle: {
    fontFamily: Typography.fontBold,
    fontSize: Typography.size24,
    color: Colors.textPrimary,
  },
  appSubtitle: {
    fontFamily: Typography.fontRegular,
    fontSize: Typography.size13,
    color: Colors.textSecondary,
    marginTop: Layout.space2,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: Layout.radiusFull,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    backgroundColor: Colors.bgSurface,
    alignItems: "center",
    justifyContent: "center",
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Layout.space20,
    paddingBottom: Layout.space32,
    paddingTop: Layout.space12,
    backgroundColor: Colors.bgBase,
    borderTopWidth: 1,
    borderTopColor: Colors.borderSubtle,
  },
  addButtonWrapper: {
    width: "100%",
  },
  addButton: {
    height: Layout.buttonHeight,
    backgroundColor: Colors.accentPrimary,
    borderRadius: Layout.radius16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.accentPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  disabledButton: {
    backgroundColor: Colors.bgSurface,
    borderWidth: 1.5,
    borderColor: Colors.borderSubtle,
    opacity: 0.6,
    shadowOpacity: 0,
    elevation: 0,
  },
  addIcon: {
    marginRight: Layout.space8,
  },
  addButtonLabel: {
    fontFamily: Typography.fontSemiBold,
    fontSize: Typography.size15,
    color: Colors.white,
  },
  disabledButtonLabel: {
    fontFamily: Typography.fontSemiBold,
    fontSize: Typography.size15,
    color: Colors.textDisabled,
  },
});
