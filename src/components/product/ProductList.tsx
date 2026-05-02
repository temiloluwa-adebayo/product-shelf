// src/components/product/ProductList.tsx

import React, { useCallback } from "react";
import { FlatList, StyleSheet, type ListRenderItem } from "react-native";
import { ProductCard } from "./ProductCard";
import { EmptyState } from "./EmptyState";
import { type Product } from "../../types";
import { Layout } from "../../constants/layout";

interface ProductListProps {
  products: Product[];
  onDelete: (id: string) => void;
  onEdit: (product: Product) => void;
}

export function ProductList({ products, onDelete, onEdit }: ProductListProps) {
  const renderItem: ListRenderItem<Product> = useCallback(
    ({ item }) => (
      <ProductCard
        key={item.id}
        product={item}
        onDelete={onDelete}
        onEdit={onEdit}
      />
    ),
    [onDelete, onEdit],
  );

  const keyExtractor = useCallback((item: Product) => item.id, []);

  if (products.length === 0) {
    return <EmptyState />;
  }

  return (
    <FlatList
      data={products}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingTop: Layout.space8,
    paddingBottom: 120,
  },
});
