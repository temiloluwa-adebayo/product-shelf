// app/add-product.tsx
// Modal screen for adding OR editing a product.
// When opened with ?id=xxx, it loads that product and saves changes via editProduct.

import React, { useState, useCallback, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { Input } from "../src/components/ui/Input";
import { Button } from "../src/components/ui/Button";
import { PhotoPicker } from "../src/components/form/PhotoPicker";
import { PriceInput } from "../src/components/form/PriceInput";
import { useProductContext } from "../src/context/ProductContext";
import { validateProductForm } from "../src/utils/validation";
import { parsePriceInput, formatPriceInput } from "../src/utils/formatters";
import { Colors } from "../src/constants/colors";
import { Typography } from "../src/constants/typography";
import { Layout } from "../src/constants/layout";
import { type FormErrors } from "../src/types";

export default function AddProductScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { addProduct, editProduct, canAddMore, state } = useProductContext();

  // Determine if we are in edit mode
  const editId = params.id ?? null;
  const isEditMode = editId !== null;
  const existingProduct = isEditMode
    ? (state.products.find((p) => p.id === editId) ?? null)
    : null;

  // Form state
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [imageUri, setImageUri] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pre-populate form when editing
  useEffect(() => {
    if (existingProduct) {
      setName(existingProduct.name);
      setPrice(formatPriceInput(String(existingProduct.price)));
      setImageUri(existingProduct.imageUri);
    }
  }, [existingProduct]);

  const handleClose = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, [router]);

  const handleImageSelected = useCallback((uri: string) => {
    setImageUri(uri);
    setErrors((prev) => ({ ...prev, image: undefined }));
  }, []);

  const handleNameChange = useCallback(
    (text: string) => {
      setName(text);
      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
    },
    [errors.name],
  );

  const handlePriceChange = useCallback(
    (formatted: string) => {
      setPrice(formatted);
      if (errors.price) setErrors((prev) => ({ ...prev, price: undefined }));
    },
    [errors.price],
  );

  const handleSubmit = useCallback(async () => {
    if (isSubmitting) return;
    if (!isEditMode && !canAddMore) return;

    const { isValid, errors: validationErrors } = validateProductForm({
      name,
      price,
      imageUri,
    });

    if (!isValid) {
      setErrors(validationErrors);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setIsSubmitting(true);
    try {
      const productData = {
        name: name.trim(),
        price: parsePriceInput(price),
        imageUri,
      };

      if (isEditMode && editId) {
        await editProduct(editId, productData);
      } else {
        await addProduct(productData);
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (error) {
      console.error("ProductShelf: failed to save product:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isSubmitting,
    isEditMode,
    canAddMore,
    name,
    price,
    imageUri,
    editId,
    addProduct,
    editProduct,
    router,
  ]);

  const isFormComplete =
    name.trim().length >= 2 && price.length > 0 && imageUri.length > 0;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 24}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={handleClose}
            style={styles.closeButton}
            accessibilityLabel="Close"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name="close"
              size={22}
              color={Colors.textPrimary}
            />
          </Pressable>

          <Text style={styles.headerTitle}>
            {isEditMode ? "Edit Product" : "Add Product"}
          </Text>

          <View style={styles.headerSpacer} />
        </View>

        {/* Form body */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <PhotoPicker
            imageUri={imageUri}
            onImageSelected={handleImageSelected}
            error={errors.image}
          />

          <Input
            label="Product Name"
            value={name}
            onChangeText={handleNameChange}
            error={errors.name}
            placeholder="e.g. Premium Wireless Headphones"
            maxLength={60}
            returnKeyType="next"
            autoCapitalize="words"
            rightElement={
              <Text style={styles.charCounter}>{name.length}/60</Text>
            }
          />

          <PriceInput
            value={price}
            onChangeValue={handlePriceChange}
            error={errors.price}
          />

          <View style={styles.submitWrapper}>
            <Button
              label={isEditMode ? "Save Changes" : "Save Product"}
              variant="primary"
              icon={
                !isSubmitting ? (
                  <MaterialCommunityIcons
                    name={isEditMode ? "content-save-outline" : "check"}
                    size={20}
                    color={Colors.white}
                  />
                ) : undefined
              }
              isLoading={isSubmitting}
              disabled={!isFormComplete}
              onPress={handleSubmit}
              accessibilityLabel={isEditMode ? "Save changes" : "Save product"}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgRaised },
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Layout.space20,
    paddingVertical: Layout.space16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderSubtle,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: Layout.radiusFull,
    backgroundColor: Colors.bgOverlay,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: Typography.fontBold,
    fontSize: Typography.size20,
    color: Colors.textPrimary,
  },
  headerSpacer: { width: 40 },
  scrollView: { flex: 1 },
  scrollContent: {
    padding: Layout.space20,
    paddingBottom: Layout.space48,
  },
  charCounter: {
    fontFamily: Typography.fontRegular,
    fontSize: Typography.size12,
    color: Colors.textSecondary,
  },
  submitWrapper: { marginTop: Layout.space8 },
});
