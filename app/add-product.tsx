// app/add-product.tsx
// Modal screen for adding a new product.
// Presented as a bottom sheet (slide_from_bottom animation defined in _layout.tsx).

import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Input } from '../src/components/ui/Input';
import { Button } from '../src/components/ui/Button';
import { PhotoPicker } from '../src/components/form/PhotoPicker';
import { PriceInput } from '../src/components/form/PriceInput';
import { useProductContext } from '../src/context/ProductContext';
import { validateProductForm } from '../src/utils/validation';
import { parsePriceInput } from '../src/utils/formatters';
import { Colors } from '../src/constants/colors';
import { Typography } from '../src/constants/typography';
import { Layout } from '../src/constants/layout';
import { type FormErrors } from '../src/types';

export default function AddProductScreen() {
  const router = useRouter();
  const { addProduct, canAddMore } = useProductContext();

  // ─── Form state ───────────────────────────────────────────────────────────
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [imageUri, setImageUri] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ─── Handlers ─────────────────────────────────────────────────────────────
  const handleClose = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, [router]);

  const handleImageSelected = useCallback((uri: string) => {
    setImageUri(uri);
    // Clear image error when a photo is selected
    setErrors(prev => ({ ...prev, image: undefined }));
  }, []);

  const handleNameChange = useCallback((text: string) => {
    setName(text);
    // Clear name error on change (after first submit attempt)
    if (errors.name) {
      setErrors(prev => ({ ...prev, name: undefined }));
    }
  }, [errors.name]);

  const handlePriceChange = useCallback((formatted: string) => {
    setPrice(formatted);
    if (errors.price) {
      setErrors(prev => ({ ...prev, price: undefined }));
    }
  }, [errors.price]);

  const handleSubmit = useCallback(async () => {
    if (isSubmitting || !canAddMore) return;

    // Validate form — validate on submit for better UX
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
      await addProduct({
        name: name.trim(),
        price: parsePriceInput(price),
        imageUri,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (error) {
      console.error('ProductShelf: failed to add product:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsSubmitting(false);
    }
  }, [isSubmitting, canAddMore, name, price, imageUri, addProduct, router]);

  const isFormComplete = name.trim().length >= 2 && price.length > 0 && imageUri.length > 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
      >
        {/* ── Modal header ── */}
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
          <Text style={styles.headerTitle}>Add Product</Text>
          {/* Spacer to balance the close button */}
          <View style={styles.headerSpacer} />
        </View>

        {/* ── Scrollable form body ── */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Photo picker */}
          <PhotoPicker
            imageUri={imageUri}
            onImageSelected={handleImageSelected}
            error={errors.image}
          />

          {/* Product name */}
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
              <Text style={styles.charCounter}>
                {name.length}/60
              </Text>
            }
          />

          {/* Price */}
          <PriceInput
            value={price}
            onChangeValue={handlePriceChange}
            error={errors.price}
          />

          {/* Submit */}
          <View style={styles.submitWrapper}>
            <Button
              label="Save Product"
              variant="primary"
              icon={
                !isSubmitting ? (
                  <MaterialCommunityIcons name="check" size={20} color={Colors.white} />
                ) : undefined
              }
              isLoading={isSubmitting}
              disabled={!isFormComplete}
              onPress={handleSubmit}
              accessibilityLabel="Save product"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.bgRaised,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: Typography.fontBold,
    fontSize: Typography.size20,
    color: Colors.textPrimary,
  },
  headerSpacer: {
    width: 40,  // Matches closeButton width to center the title
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Layout.space20,
    paddingBottom: Layout.space48,
  },
  charCounter: {
    fontFamily: Typography.fontRegular,
    fontSize: Typography.size12,
    color: Colors.textSecondary,
  },
  submitWrapper: {
    marginTop: Layout.space8,
  },
});
