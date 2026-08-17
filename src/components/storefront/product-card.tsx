"use client";

import Link from "next/link";
import { Heart, ShoppingCart } from "lucide-react";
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
    <div className="group relative flex flex-col overflow-hidden rounded-lg border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10">
      <button
        type="button"
        onClick={() => toggleWishlist(product)}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute right-2 top-2 z-10 flex size-8 items-center justify-center rounded-full bg-background/80 backdrop-blur hover:bg-background"
      >
        <Heart className={cn("size-4 transition-transform", wishlisted && "fill-destructive text-destructive scale-110")} />
      </button>

      <Link href={`/product/${product.id}`} className="block overflow-hidden">
        <ProductImage
          categoryName={categoryName}
          className="aspect-square w-full rounded-none transition-transform duration-500 group-hover:scale-110"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3">
        {branchName && (
          <Badge variant="outline" className="w-fit text-[0.65rem]">
            {branchName}
          </Badge>
        )}
        <Link href={`/product/${product.id}`} className="font-medium text-sm leading-snug hover:underline">
          {product.name}
        </Link>
        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="font-semibold">৳{product.price.toLocaleString()}</span>
          {product.stock <= 0 ? (
            <span className="text-xs text-destructive">Out of stock</span>
          ) : (
            <Button
              size="icon-sm"
              variant="outline"
              onClick={() => addToCart(product)}
              aria-label="Add to cart"
              className="transition-transform hover:scale-110"
            >
              <ShoppingCart className="size-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
