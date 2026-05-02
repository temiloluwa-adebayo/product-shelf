// src/types/index.ts

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUri: string;
  createdAt: number;
}

export interface ProductState {
  products: Product[];
  isLoading: boolean;
}

export type ProductAction =
  | { type: "LOAD_PRODUCTS"; payload: Product[] }
  | { type: "ADD_PRODUCT"; payload: Product }
  | { type: "EDIT_PRODUCT"; payload: Product }
  | { type: "DELETE_PRODUCT"; payload: string }
  | { type: "SET_LOADING"; payload: boolean };

export interface ProductContextValue {
  state: ProductState;
  dispatch: React.Dispatch<ProductAction>;
  addProduct: (data: Omit<Product, "id" | "createdAt">) => Promise<void>;
  editProduct: (
    id: string,
    data: Omit<Product, "id" | "createdAt">,
  ) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  canAddMore: boolean;
  isAtLimit: boolean;
}

export interface FormErrors {
  name?: string;
  price?: string;
  image?: string;
}

export const MAX_PRODUCTS = 5;
