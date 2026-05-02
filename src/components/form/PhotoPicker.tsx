// src/components/form/PhotoPicker.tsx

import React, { useCallback, useEffect } from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Layout } from '../../constants/layout';

interface PhotoPickerProps {
  imageUri: string;
  onImageSelected: (uri: string) => void;
  error?: string;
}

const PICKER_HEIGHT = 200;

const IMAGE_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.8,
};

async function requestAndLaunchCamera(): Promise<string | null> {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert(
      'Camera Access Required',
      'ProductShelf needs camera access to capture product photos. Please enable it in Settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ]
    );
    return null;
  }
  const result = await ImagePicker.launchCameraAsync(IMAGE_OPTIONS);
  if (result.canceled || result.assets.length === 0) return null;
  return result.assets[0].uri;
}

async function requestAndLaunchGallery(): Promise<string | null> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert(
      'Photo Library Access Required',
      'ProductShelf needs access to your photo library. Please enable it in Settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ]
    );
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync(IMAGE_OPTIONS);
  if (result.canceled || result.assets.length === 0) return null;
  return result.assets[0].uri;
}

export function PhotoPicker({ imageUri, onImageSelected, error }: PhotoPickerProps) {
  const previewScale = useSharedValue(imageUri ? 1 : 0.9);

  useEffect(() => {
    if (imageUri) {
      previewScale.value = withSpring(1, { stiffness: 200, damping: 18 });
    }
  }, [imageUri, previewScale]);

  const previewStyle = useAnimatedStyle(() => ({
    transform: [{ scale: previewScale.value }],
  }));

  const handlePickerPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      'Add Product Photo',
      'Choose how to add your product image',
      [
        {
          text: 'Take Photo',
          onPress: async () => {
            const uri = await requestAndLaunchCamera();
            if (uri) {
              previewScale.value = 0.9;
              onImageSelected(uri);
            }
          },
        },
        {
          text: 'Choose from Gallery',
          onPress: async () => {
            const uri = await requestAndLaunchGallery();
            if (uri) {
              previewScale.value = 0.9;
              onImageSelected(uri);
            }
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  }, [onImageSelected, previewScale]);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Product Photo</Text>
      <Animated.View style={previewStyle}>
        <Pressable
          onPress={handlePickerPress}
          style={[
            styles.pickerContainer,
            error && styles.pickerContainerError,
            imageUri && styles.pickerContainerFilled,
          ]}
          accessibilityLabel="Add product photo"
          accessibilityRole="button"
        >
          {imageUri ? (
            <>
              <Image
                source={{ uri: imageUri }}
                style={styles.previewImage}
                resizeMode="cover"
              />
              <View style={styles.editBadge}>
                <MaterialCommunityIcons name="pencil" size={16} color={Colors.white} />
              </View>
            </>
          ) : (
            <View style={styles.placeholder}>
              <MaterialCommunityIcons
                name="image-plus"
                size={40}
                color={Colors.accentBright}
              />
              <Text style={styles.placeholderTitle}>Tap to add photo</Text>
              <Text style={styles.placeholderSub}>Camera or Gallery</Text>
            </View>
          )}
        </Pressable>
      </Animated.View>
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Layout.space16,
  },
  label: {
    fontFamily: Typography.fontMedium,
    fontSize: Typography.size13,
    color: Colors.textSecondary,
    marginBottom: Layout.space8,
  },
  pickerContainer: {
    width: '100%',
    height: PICKER_HEIGHT,
    borderRadius: Layout.radius20,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.borderActive,
    backgroundColor: Colors.accentDim,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerContainerError: {
    borderColor: Colors.danger,
    backgroundColor: Colors.dangerDim,
  },
  pickerContainerFilled: {
    borderStyle: 'solid',
    borderColor: Colors.borderActive,
    backgroundColor: Colors.transparent,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  editBadge: {
    position: 'absolute',
    bottom: Layout.space10,
    right: Layout.space10,
    width: 36,
    height: 36,
    borderRadius: Layout.radiusFull,
    backgroundColor: Colors.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  placeholder: {
    alignItems: 'center',
  },
  placeholderTitle: {
    fontFamily: Typography.fontSemiBold,
    fontSize: Typography.size15,
    color: Colors.accentBright,
    marginTop: Layout.space8,
  },
  placeholderSub: {
    fontFamily: Typography.fontRegular,
    fontSize: Typography.size12,
    color: Colors.textSecondary,
    marginTop: Layout.space4,
  },
  errorText: {
    fontFamily: Typography.fontRegular,
    fontSize: Typography.size12,
    color: Colors.danger,
    marginTop: Layout.space4,
  },
});
