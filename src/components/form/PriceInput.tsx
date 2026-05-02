// src/components/form/PriceInput.tsx

import React, { useCallback } from 'react';
import { Text } from 'react-native';
import { Input } from '../ui/Input';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { formatPriceInput } from '../../utils/formatters';

interface PriceInputProps {
  value: string;           // The formatted display value (e.g. "50,000")
  onChangeValue: (formatted: string) => void;
  error?: string;
}

export function PriceInput({ value, onChangeValue, error }: PriceInputProps) {
  const handleChange = useCallback(
    (text: string) => {
      const formatted = formatPriceInput(text);
      onChangeValue(formatted);
    },
    [onChangeValue]
  );

  return (
    <Input
      label="Price (\u20a6)"
      value={value}
      onChangeText={handleChange}
      error={error}
      keyboardType="numeric"
      placeholder="0"
      returnKeyType="done"
      maxLength={12} // "9,999,999" is 9 chars — allow a little headroom
      leftElement={
        <Text
          style={{
            fontFamily: Typography.fontSemiBold,
            fontSize: Typography.size16,
            color: Colors.textSecondary,
          }}
        >
          {'\u20a6'}
        </Text>
      }
    />
  );
}
