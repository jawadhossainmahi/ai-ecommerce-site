"use client";

import { toast } from "sonner";
import { useCart } from "@/context/cart-context";
import type { Product } from "@/lib/types";

/**
 * Orders are branch-scoped (see OrderService.createOrder), so a single cart can
 * only ever check out against one branch. Guard the entry point here instead of
 * in CartContext so the context itself stays a plain data store.
 */
export function useAddToCart() {
  const { lines, addToCart } = useCart();

  return function addToCartGuarded(product: Product, qty = 1) {
    if (product.stock <= 0) {
      toast.error("Out of stock.");
      return;
    }
    const cartBranchId = lines[0]?.product.branchId;
    if (cartBranchId != null && cartBranchId !== product.branchId) {
      toast.error("Your cart has items from another branch.", {
        description: "Clear your cart to shop from a different branch.",
      });
      return;
    }
    addToCart(product, qty);
    toast.success(`${product.name} added to cart.`);
  };
}
