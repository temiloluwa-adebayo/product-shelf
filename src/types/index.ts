// src/types/index.ts

export interface Product {
  id: string;           // Unique ID — generated with Math.random + Date.now
  name: string;         // Product name — required, max 60 chars
  price: number;        // Price in Naira — stored as number
  imageUri: string;     // Local file URI from expo-image-picker
  createdAt: number;    // Unix timestamp (Date.now())
}

export interface ProductState {
  products: Product[];
  isLoading: boolean;   // True while loading from AsyncStorage on app start
}

export type ProductAction =
  | { type: 'LOAD_PRODUCTS'; payload: Product[] }
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'DELETE_PRODUCT'; payload: string }  // payload = product id
  | { type: 'SET_LOADING'; payload: boolean };

export interface ProductContextValue {
  state: ProductState;
  dispatch: React.Dispatch<ProductAction>;
  addProduct: (data: Omit<Product, 'id' | 'createdAt'>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  canAddMore: boolean;   // true when products.length < MAX_PRODUCTS
  isAtLimit: boolean;    // true when products.length === MAX_PRODUCTS
}

export interface FormErrors {
  name?: string;
  price?: string;
  image?: string;
}

export const MAX_PRODUCTS = 5;
