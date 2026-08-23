"use client";

import Link from "next/link";
import { Heart, ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import { useCart } from "@/context/cart-context";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { ProductImage } from "@/components/storefront/product-image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function ProductCard({
  product,
  categoryName,
  branchName,
}: {
  product: Product;
  categoryName?: string;
  branchName?: string;
}) {
  const { toggleWishlist, isWishlisted } = useCart();
  const addToCart = useAddToCart();
  const wishlisted = isWishlisted(product.id);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10">
      <motion.button
        type="button"
        onClick={() => toggleWishlist(product)}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        whileTap={{ scale: 0.85 }}
        className="absolute right-2.5 top-2.5 z-10 flex size-8 items-center justify-center rounded-full bg-background/80 backdrop-blur-sm transition-colors hover:bg-background"
      >
        <motion.span
          animate={wishlisted ? { scale: [1, 1.3, 1] } : { scale: 1 }}
          transition={{ duration: 0.35 }}
        >
          <Heart className={cn("size-4 transition-colors", wishlisted && "fill-destructive text-destructive")} />
        </motion.span>
      </motion.button>

      <Link href={`/product/${product.id}`} className="block overflow-hidden">
        <ProductImage
          categoryName={categoryName}
          imageUrl={product.imageUrl}
          alt={product.name}
          className="aspect-square w-full rounded-none transition-transform duration-700 ease-out group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {branchName && (
          <Badge variant="outline" className="w-fit text-[0.65rem] text-muted-foreground">
            {branchName}
          </Badge>
        )}
        <Link href={`/product/${product.id}`} className="font-heading text-sm leading-snug font-medium hover:text-primary">
          {product.name}
        </Link>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-semibold">৳{product.price.toLocaleString()}</span>
          {product.stock <= 0 ? (
            <span className="text-xs text-destructive">Out of stock</span>
          ) : (
            <Button
              size="icon-sm"
              variant="outline"
              onClick={() => addToCart(product)}
              aria-label="Add to cart"
              className="translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-hover:border-primary/50 group-hover:text-primary"
            >
              <ShoppingCart className="size-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
