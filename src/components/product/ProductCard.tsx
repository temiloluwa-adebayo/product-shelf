// src/components/product/ProductCard.tsx

import React, { useCallback, useRef } from "react";
import { StyleSheet, Text, View, Image, Pressable } from "react-native";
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

function DeleteAction({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      style={styles.deletePanel}
      onPress={onPress}
      accessibilityLabel="Delete product"
    >
      <MaterialCommunityIcons
        name="trash-can-outline"
        size={24}
        color={Colors.danger}
      />
      <Text style={styles.deleteLabel}>Delete</Text>
    </Pressable>
  );
}

function EditAction({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      style={styles.editPanel}
      onPress={onPress}
      accessibilityLabel="Edit product"
    >
      <MaterialCommunityIcons
        name="pencil-outline"
        size={24}
        color={Colors.accentBright}
      />
      <Text style={styles.editLabel}>Edit</Text>
    </Pressable>
  );
}

export function ProductCard({ product, onDelete, onEdit }: ProductCardProps) {
  const swipeableRef = useRef<SwipeableMethods>(null);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);

  const handleDelete = useCallback(() => {
    swipeableRef.current?.close();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    translateX.value = withTiming(-400, { duration: 250 });
    opacity.value = withTiming(0, { duration: 200 }, (finished) => {
      if (finished) runOnJS(onDelete)(product.id);
    });
  }, [translateX, opacity, onDelete, product.id]);

  const handleEdit = useCallback(() => {
    swipeableRef.current?.close();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onEdit(product);
  }, [onEdit, product]);

  const cardAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  const renderRightActions = useCallback(
    () => <DeleteAction onPress={handleDelete} />,
    [handleDelete],
  );

  const renderLeftActions = useCallback(
    () => <EditAction onPress={handleEdit} />,
    [handleEdit],
  );

  return (
    <Animated.View
      style={cardAnimStyle}
      entering={FadeInDown.springify().stiffness(200).damping(18)}
    >
      <Swipeable
        ref={swipeableRef}
        renderRightActions={renderRightActions}
        renderLeftActions={renderLeftActions}
        rightThreshold={ACTION_WIDTH}
        leftThreshold={ACTION_WIDTH}
        overshootRight={false}
        overshootLeft={false}
        friction={2}
      >
        <View style={styles.card}>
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

          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
              {product.name}
            </Text>
            <Text style={styles.date}>
              Added {formatRelativeTime(product.createdAt)}
            </Text>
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
  imageContainer: { marginRight: Layout.space12 },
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
  info: { flex: 1, marginRight: Layout.space8 },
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
  hintRow: { flexDirection: "row", alignItems: "center" },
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
  deletePanel: {
    width: ACTION_WIDTH,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.dangerDim,
    borderLeftWidth: 1,
    borderLeftColor: Colors.danger,
    borderTopRightRadius: Layout.radius20,
    borderBottomRightRadius: Layout.radius20,
    marginRight: Layout.space20,
    marginBottom: Layout.space10,
  },
  deleteLabel: {
    fontFamily: Typography.fontRegular,
    fontSize: 11,
    color: Colors.danger,
    marginTop: Layout.space4,
  },
  editPanel: {
    width: ACTION_WIDTH,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(124, 58, 237, 0.08)",
    borderRightWidth: 1,
    borderRightColor: Colors.accentPrimary,
    borderTopLeftRadius: Layout.radius20,
    borderBottomLeftRadius: Layout.radius20,
    marginLeft: Layout.space20,
    marginBottom: Layout.space10,
  },
  editLabel: {
    fontFamily: Typography.fontRegular,
    fontSize: 11,
    color: Colors.accentBright,
    marginTop: Layout.space4,
  },
});
