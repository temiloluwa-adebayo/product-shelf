// src/components/ui/Input.tsx

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  type TextInputProps,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Layout } from '../../constants/layout';

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  hint?: string;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
}

const AnimatedView = Animated.createAnimatedComponent(View);

export function Input({
  label,
  error,
  hint,
  leftElement,
  rightElement,
  onFocus,
  onBlur,
  style,
  ...rest
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const borderOpacity = useSharedValue(0);
  const glowOpacity = useSharedValue(0);

  const handleFocus = useCallback(
    (e: Parameters<NonNullable<TextInputProps['onFocus']>>[0]) => {
      setIsFocused(true);
      borderOpacity.value = withTiming(1, { duration: 200 });
      glowOpacity.value = withTiming(1, { duration: 200 });
      onFocus?.(e);
    },
    [borderOpacity, glowOpacity, onFocus]
  );

  const handleBlur = useCallback(
    (e: Parameters<NonNullable<TextInputProps['onBlur']>>[0]) => {
      setIsFocused(false);
      borderOpacity.value = withTiming(0, { duration: 200 });
      glowOpacity.value = withTiming(0, { duration: 200 });
      onBlur?.(e);
    },
    [borderOpacity, glowOpacity, onBlur]
  );

  const containerAnimStyle = useAnimatedStyle(() => ({
    borderColor: error
      ? Colors.danger
      : isFocused
        ? Colors.borderActive
        : Colors.borderSubtle,
    shadowOpacity: glowOpacity.value * (error ? 0 : 0.25),
  }));

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <AnimatedView
        style={[
          styles.container,
          containerAnimStyle,
          error && styles.containerError,
          style,
        ]}
      >
        {leftElement && (
          <View style={styles.leftElement}>{leftElement}</View>
        )}
        <TextInput
          style={styles.input}
          placeholderTextColor={Colors.textDisabled}
          onFocus={handleFocus}
          onBlur={handleBlur}
          selectionColor={Colors.accentPrimary}
          cursorColor={Colors.accentPrimary}
          {...rest}
        />
        {rightElement && (
          <View style={styles.rightElement}>{rightElement}</View>
        )}
      </AnimatedView>
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hintText}>{hint}</Text>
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
  container: {
    height: Layout.inputHeight,
    backgroundColor: Colors.bgRaised,
    borderRadius: Layout.radius12,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Layout.space16,
    // Focus glow
    shadowColor: Colors.accentPrimary,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 8,
    elevation: 0,
  },
  containerError: {
    borderColor: Colors.danger,
  },
  input: {
    flex: 1,
    fontFamily: Typography.fontRegular,
    fontSize: Typography.size15,
    color: Colors.textPrimary,
    height: '100%',
  },
  leftElement: {
    marginRight: Layout.space8,
  },
  rightElement: {
    marginLeft: Layout.space8,
  },
  errorText: {
    fontFamily: Typography.fontRegular,
    fontSize: Typography.size12,
    color: Colors.danger,
    marginTop: Layout.space4,
  },
  hintText: {
    fontFamily: Typography.fontRegular,
    fontSize: Typography.size12,
    color: Colors.textSecondary,
    marginTop: Layout.space4,
  },
});
