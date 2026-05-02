// src/components/product/ProductCard.tsx

import React, { useCallback, useRef } from "react";
import { StyleSheet, Text, View, Image } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
  FadeInDown,
} from "react-native-reanimated";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import type { SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Colors } from "../../constants/colors";
import { Typography } from "../../constants/typography";
import { Layout } from "../../constants/layout";
import { type Product } from "../../types";
import { formatPrice, formatRelativeTime } from "../../utils/formatters";

interface ProductCardProps {
  product: Product;
  onDelete: (id: string) => void;
  onEdit: (product: Product) => void;
}

const ACTION_WIDTH = 80;

// Visual indicator shown while swiping right (edit direction)
function EditAction() {
  return (
    <View style={styles.editPanel}>
      <MaterialCommunityIcons
        name="pencil-outline"
        size={26}
        color={Colors.accentBright}
      />
      <Text style={styles.editLabel}>Edit</Text>
    </View>
  );
}

// Visual indicator shown while swiping left (delete direction)
function DeleteAction() {
  return (
    <View style={styles.deletePanel}>
      <MaterialCommunityIcons
        name="trash-can-outline"
        size={26}
        color={Colors.danger}
      />
      <Text style={styles.deleteLabel}>Delete</Text>
    </View>
  );
}

export function ProductCard({ product, onDelete, onEdit }: ProductCardProps) {
  const swipeableRef = useRef<SwipeableMethods>(null);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);

  // Animate card out then call onDelete
  const animateAndDelete = useCallback(() => {
    translateX.value = withTiming(-420, { duration: 260 });
    opacity.value = withTiming(0, { duration: 220 }, (finished) => {
      if (finished) runOnJS(onDelete)(product.id);
    });
  }, [translateX, opacity, onDelete, product.id]);

  // onSwipeableOpen fires AUTOMATICALLY when the user swipes far enough
  // and releases — no tap needed. direction = 'right' means swiped right
  // (revealing left panel = edit). direction = 'left' means swiped left
  // (revealing right panel = delete).
  const handleSwipeOpen = useCallback(
    (direction: "left" | "right") => {
      if (direction === "right") {
        // Swiped right → Edit
        swipeableRef.current?.close();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onEdit(product);
      } else {
        // Swiped left → Delete
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        animateAndDelete();
      }
    },
    [onEdit, product, animateAndDelete],
  );

  const cardAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  const renderLeftActions = useCallback(() => <EditAction />, []);
  const renderRightActions = useCallback(() => <DeleteAction />, []);

  return (
    <Animated.View
      style={cardAnimStyle}
      entering={FadeInDown.springify().stiffness(200).damping(18)}
    >
      <Swipeable
        ref={swipeableRef}
        renderLeftActions={renderLeftActions}
        renderRightActions={renderRightActions}
        onSwipeableOpen={handleSwipeOpen}
        leftThreshold={ACTION_WIDTH * 0.6}
        rightThreshold={ACTION_WIDTH * 0.6}
        overshootLeft={false}
        overshootRight={false}
        friction={2}
      >
        <View style={styles.card}>
          {/* Product image */}
          <View style={styles.imageContainer}>
            {product.imageUri ? (
              <Image
                source={{ uri: product.imageUri }}
                style={styles.image}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.image, styles.imageFallback]}>
                <MaterialCommunityIcons
                  name="image-off"
                  size={28}
                  color={Colors.textDisabled}
                />
              </View>
            )}
          </View>

          {/* Product info */}
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
              {product.name}
            </Text>
            <Text style={styles.date}>
              Added {formatRelativeTime(product.createdAt)}
            </Text>
            {/* Gesture hint */}
            <View style={styles.hintRow}>
              <MaterialCommunityIcons
                name="gesture-swipe-right"
                size={11}
                color={Colors.textDisabled}
              />
              <Text style={styles.hintText}> Edit</Text>
              <Text style={styles.hintSep}> · </Text>
              <MaterialCommunityIcons
                name="gesture-swipe-left"
                size={11}
                color={Colors.textDisabled}
              />
              <Text style={styles.hintText}> Delete</Text>
            </View>
          </View>

          {/* Price */}
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
        </View>
      </Swipeable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.bgSurface,
    borderRadius: Layout.radius20,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    padding: Layout.space16,
    marginHorizontal: Layout.space20,
    marginBottom: Layout.space10,
    minHeight: Layout.cardMinHeight,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
  },
  imageContainer: {
    marginRight: Layout.space12,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: Layout.radius12,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  imageFallback: {
    backgroundColor: Colors.bgOverlay,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    marginRight: Layout.space8,
  },
  name: {
    fontFamily: Typography.fontSemiBold,
    fontSize: Typography.size16,
    color: Colors.textPrimary,
    marginBottom: Layout.space4,
  },
  date: {
    fontFamily: Typography.fontRegular,
    fontSize: Typography.size12,
    color: Colors.textSecondary,
    marginBottom: Layout.space4,
  },
  hintRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  hintText: {
    fontFamily: Typography.fontRegular,
    fontSize: 10,
    color: Colors.textDisabled,
  },
  hintSep: {
    fontFamily: Typography.fontRegular,
    fontSize: 10,
    color: Colors.textDisabled,
  },
  price: {
    fontFamily: Typography.fontBold,
    fontSize: Typography.size18,
    color: Colors.textPrimary,
    textAlign: "right",
  },
  // Edit panel — revealed on swipe RIGHT
  editPanel: {
    width: ACTION_WIDTH,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(124, 58, 237, 0.12)",
    borderRightWidth: 1.5,
    borderRightColor: Colors.accentPrimary,
    borderTopLeftRadius: Layout.radius20,
    borderBottomLeftRadius: Layout.radius20,
    marginLeft: Layout.space20,
    marginBottom: Layout.space10,
  },
  editLabel: {
    fontFamily: Typography.fontMedium,
    fontSize: 11,
    color: Colors.accentBright,
    marginTop: Layout.space4,
  },
  // Delete panel — revealed on swipe LEFT
  deletePanel: {
    width: ACTION_WIDTH,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.dangerDim,
    borderLeftWidth: 1.5,
    borderLeftColor: Colors.danger,
    borderTopRightRadius: Layout.radius20,
    borderBottomRightRadius: Layout.radius20,
    marginRight: Layout.space20,
    marginBottom: Layout.space10,
  },
  deleteLabel: {
    fontFamily: Typography.fontMedium,
    fontSize: 11,
    color: Colors.danger,
    marginTop: Layout.space4,
  },
});
