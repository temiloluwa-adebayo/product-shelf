// src/utils/validation.ts

import { FormErrors } from '../types';

export function validateProductForm(data: {
  name: string;
  price: string;
  imageUri: string;
}): { isValid: boolean; errors: FormErrors } {
  const errors: FormErrors = {};

  // Name validation
  const trimmedName = data.name.trim();
  if (!trimmedName) {
    errors.name = 'Product name is required';
  } else if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters';
  } else if (trimmedName.length > 60) {
    errors.name = 'Name must be 60 characters or less';
  }

  // Price validation
  const priceStr = data.price.replace(/,/g, '').trim();
  if (!priceStr) {
    errors.price = 'Price is required';
  } else {
    const priceNum = parseFloat(priceStr);
    if (isNaN(priceNum) || priceNum <= 0) {
      errors.price = 'Please enter a valid price';
    } else if (priceNum > 9999999) {
      errors.price = 'Price cannot exceed \u20a69,999,999';
    }
  }

  // Image validation
  if (!data.imageUri) {
    errors.image = 'Please add a product photo';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
