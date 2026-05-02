// src/context/ProductContext.tsx

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { Product, ProductAction, ProductContextValue, ProductState, MAX_PRODUCTS } from '../types';
import { loadProducts, saveProducts } from '../utils/storage';

const initialState: ProductState = {
  products: [],
  isLoading: true,
};

function productReducer(state: ProductState, action: ProductAction): ProductState {
  switch (action.type) {
    case 'LOAD_PRODUCTS':
      return { ...state, products: action.payload, isLoading: false };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'ADD_PRODUCT':
      // Guard clause: enforce the product limit at the reducer level
      if (state.products.length >= MAX_PRODUCTS) return state;
      return { ...state, products: [action.payload, ...state.products] };
    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter(p => p.id !== action.payload),
      };
    default:
      return state;
  }
}

const ProductContext = createContext<ProductContextValue | null>(null);

export function ProductProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(productReducer, initialState);

  // Load from AsyncStorage on mount — single effect, runs once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const stored = await loadProducts();
      if (!cancelled) {
        dispatch({ type: 'LOAD_PRODUCTS', payload: stored });
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Persist to AsyncStorage on every products change (after initial load completes)
  // Persistence lives here — NOT in action creators — so it is always in sync with
  // the actual committed state, regardless of how the dispatch originated.
  useEffect(() => {
    if (!state.isLoading) {
      saveProducts(state.products);
    }
  }, [state.products, state.isLoading]);

  const addProduct = useCallback(async (data: Omit<Product, 'id' | 'createdAt'>) => {
    if (state.products.length >= MAX_PRODUCTS) return;
    const product: Product = {
      ...data,
      id: Math.random().toString(36).substring(2) + Date.now().toString(36),
      createdAt: Date.now(),
    };
    dispatch({ type: 'ADD_PRODUCT', payload: product });
  }, [state.products.length]);

  const deleteProduct = useCallback(async (id: string) => {
    dispatch({ type: 'DELETE_PRODUCT', payload: id });
  }, []);

  const value: ProductContextValue = {
    state,
    dispatch,
    addProduct,
    deleteProduct,
    canAddMore: state.products.length < MAX_PRODUCTS,
    isAtLimit: state.products.length >= MAX_PRODUCTS,
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProductContext(): ProductContextValue {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProductContext must be used within ProductProvider');
  }
  return context;
}
