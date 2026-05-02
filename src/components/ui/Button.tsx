// src/components/ui/Button.tsx

import React, { useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Pressable,
  type PressableProps,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Layout } from '../../constants/layout';

type ButtonVariant = 'primary' | 'ghost' | 'danger';

interface ButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: ButtonVariant;
  icon?: React.ReactNode;
  isLoading?: boolean;
  disabled?: boolean;
  height?: number;
  accessibilityLabel?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  label,
  variant = 'primary',
  icon,
  isLoading = false,
  disabled = false,
  height = Layout.buttonHeight,
  onPress,
  accessibilityLabel,
  ...rest
}: ButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    if (disabled || isLoading) return;
    scale.value = withSpring(0.96, { stiffness: 300, damping: 20 });
  }, [disabled, isLoading, scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { stiffness: 300, damping: 20 });
  }, [scale]);

  const handlePress = useCallback(
    (event: Parameters<NonNullable<PressableProps['onPress']>>[0]) => {
      if (disabled || isLoading) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress?.(event);
    },
    [disabled, isLoading, onPress]
  );

  const containerStyle = [
    styles.base,
    { height },
    variant === 'primary' && styles.primary,
    variant === 'ghost' && styles.ghost,
    variant === 'danger' && styles.danger,
    (disabled || isLoading) && styles.disabledOverlay,
  ];

  const labelStyle = [
    styles.label,
    variant === 'primary' && styles.labelPrimary,
    variant === 'ghost' && styles.labelGhost,
    variant === 'danger' && styles.labelDanger,
  ];

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      disabled={disabled || isLoading}
      style={animatedStyle}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || isLoading }}
      {...rest}
    >
      <View style={containerStyle}>
        {isLoading ? (
          <ActivityIndicator
            size="small"
            color={variant === 'primary' ? Colors.white : Colors.accentBright}
            style={styles.spinner}
          />
        ) : (
          icon && <View style={styles.iconWrapper}>{icon}</View>
        )}
        <Text style={labelStyle}>{label}</Text>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Layout.radius16,
    paddingHorizontal: Layout.space20,
  },
  primary: {
    backgroundColor: Colors.accentPrimary,
    shadowColor: Colors.accentPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  ghost: {
    backgroundColor: Colors.transparent,
    borderWidth: 1.5,
    borderColor: Colors.borderActive,
  },
  danger: {
    backgroundColor: Colors.dangerDim,
    borderWidth: 1,
    borderColor: Colors.danger,
    height: 48,
  },
  disabledOverlay: {
    opacity: 0.5,
  },
  iconWrapper: {
    marginRight: Layout.space8,
  },
  spinner: {
    marginRight: Layout.space8,
  },
  label: {
    fontSize: Typography.size15,
    fontFamily: Typography.fontSemiBold,
  },
  labelPrimary: {
    color: Colors.white,
  },
  labelGhost: {
    color: Colors.accentBright,
  },
  labelDanger: {
    color: Colors.danger,
    fontSize: Typography.size14,
  },
});
