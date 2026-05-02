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
}

const DELETE_PANEL_WIDTH = 80;

function DeleteAction() {
  return (
    <View style={styles.deletePanel}>
      <MaterialCommunityIcons
        name="trash-can-outline"
        size={24}
        color={Colors.danger}
      />
      <Text style={styles.deleteLabel}>Delete</Text>
    </View>
  );
}

export function ProductCard({ product, onDelete }: ProductCardProps) {
  const swipeableRef = useRef<SwipeableMethods>(null);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const cardHeight = useSharedValue<number | undefined>(undefined);

  const animateOutAndDelete = useCallback(() => {
    translateX.value = withTiming(-400, { duration: 250 });
    opacity.value = withTiming(
      0,
      { duration: 200 },
      (finished: boolean | undefined) => {
        if (finished) {
          runOnJS(onDelete)(product.id);
        }
      },
    );
    if (cardHeight.value !== undefined) {
      cardHeight.value = withTiming(0, { duration: 280 });
    }
  }, [translateX, opacity, cardHeight, onDelete, product.id]);

  const handleSwipeableWillOpen = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    swipeableRef.current?.close();
    animateOutAndDelete();
  }, [animateOutAndDelete]);

  const cardAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
    height: cardHeight.value,
    overflow: "hidden",
  }));

  const renderRightActions = useCallback(() => <DeleteAction />, []);

  return (
    <Animated.View
      style={cardAnimStyle}
      entering={FadeInDown.springify().stiffness(200).damping(18)}
    >
      <Swipeable
        ref={swipeableRef}
        renderRightActions={renderRightActions}
        rightThreshold={DELETE_PANEL_WIDTH}
        onSwipeableWillOpen={handleSwipeableWillOpen}
        overshootRight={false}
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
  },
  price: {
    fontFamily: Typography.fontBold,
    fontSize: Typography.size18,
    color: Colors.textPrimary,
    textAlign: "right",
  },
  deletePanel: {
    width: DELETE_PANEL_WIDTH,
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
});
