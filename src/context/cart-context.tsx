"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Product } from "@/lib/types";

const CART_KEY = "commerceflow_cart_v1";
const WISHLIST_KEY = "commerceflow_wishlist_v1";

export interface CartLine {
  product: Product;
  qty: number;
}

interface CartContextValue {
  lines: CartLine[];
  wishlist: Product[];
  addToCart: (product: Product, qty?: number) => void;
  removeFromCart: (productId: number) => void;
  setQty: (productId: number, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  isWishlisted: (productId: number) => boolean;
  cartTotal: number;
  cartCount: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const cartRaw = window.localStorage.getItem(CART_KEY);
      if (cartRaw) setLines(JSON.parse(cartRaw));
      const wishRaw = window.localStorage.getItem(WISHLIST_KEY);
      if (wishRaw) setWishlist(JSON.parse(wishRaw));
    } catch {
      // ignore corrupt local storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(CART_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  function addToCart(product: Product, qty = 1) {
    setLines((prev) => {
      const existing = prev.find((l) => l.product.id === product.id);
      if (existing) {
        return prev.map((l) => (l.product.id === product.id ? { ...l, qty: l.qty + qty } : l));
      }
      return [...prev, { product, qty }];
    });
  }

  function removeFromCart(productId: number) {
    setLines((prev) => prev.filter((l) => l.product.id !== productId));
  }

  function setQty(productId: number, qty: number) {
    if (qty <= 0) return removeFromCart(productId);
    setLines((prev) => prev.map((l) => (l.product.id === productId ? { ...l, qty } : l)));
  }

  function clearCart() {
    setLines([]);
  }

  function toggleWishlist(product: Product) {
    setWishlist((prev) =>
      prev.some((p) => p.id === product.id) ? prev.filter((p) => p.id !== product.id) : [...prev, product]
    );
  }

  function isWishlisted(productId: number) {
    return wishlist.some((p) => p.id === productId);
  }

  const cartTotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const cartCount = lines.reduce((sum, l) => sum + l.qty, 0);

  return (
    <CartContext.Provider
      value={{
        lines,
        wishlist,
        addToCart,
        removeFromCart,
        setQty,
        clearCart,
        toggleWishlist,
        isWishlisted,
        cartTotal,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
