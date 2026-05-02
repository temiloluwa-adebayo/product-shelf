// src/utils/storage.ts

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../types';

const PRODUCTS_KEY = '@productshelf:products';

export async function loadProducts(): Promise<Product[]> {
  try {
    const json = await AsyncStorage.getItem(PRODUCTS_KEY);
    if (!json) return [];
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed as Product[];
  } catch (error) {
    console.error('Failed to load products:', error);
    return [];
  }
}

export async function saveProducts(products: Product[]): Promise<void> {
  try {
    await AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  } catch (error) {
    console.error('Failed to save products:', error);
  }
}

export async function clearProducts(): Promise<void> {
  try {
    await AsyncStorage.removeItem(PRODUCTS_KEY);
  } catch (error) {
    console.error('Failed to clear products:', error);
  }
}
