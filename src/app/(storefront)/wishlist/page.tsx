"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Heart } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { CategoryService } from "@/services/category.service";
import { BranchService } from "@/services/branch.service";
import { ProductCard } from "@/components/storefront/product-card";
import { Button } from "@/components/ui/button";

export default function WishlistPage() {
  const { wishlist } = useCart();
  const categories = useMemo(() => CategoryService.getCategories(), []);
  const branches = useMemo(() => BranchService.getBranches(), []);

  if (wishlist.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Heart className="mx-auto size-10 text-muted-foreground" />
        <h1 className="mt-4 text-xl font-semibold">Your wishlist is empty</h1>
        <p className="mt-1 text-sm text-muted-foreground">Tap the heart on any product to save it here.</p>
        <Button className="mt-6" render={<Link href="/shop" />}>
          Browse the shop
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Wishlist</h1>
      <p className="text-sm text-muted-foreground mt-1">
        {wishlist.length} saved product{wishlist.length === 1 ? "" : "s"}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {wishlist.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            categoryName={categories.find((c) => c.id === product.categoryId)?.name}
            branchName={branches.find((b) => b.id === product.branchId)?.name}
          />
        ))}
      </div>
    </div>
  );
}
