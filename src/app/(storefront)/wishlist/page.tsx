"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { CategoryService } from "@/services/category.service";
import { BranchService } from "@/services/branch.service";
import { ProductCard } from "@/components/storefront/product-card";
import { StaggerGroup, StaggerItem } from "@/components/storefront/motion/animated-section";
import { Button } from "@/components/ui/button";
import { useAsyncData } from "@/hooks/use-async-data";

export default function WishlistPage() {
  const { wishlist } = useCart();
  const { data: categories } = useAsyncData(() => CategoryService.getCategories(), [], []);
  const { data: branches } = useAsyncData(() => BranchService.getBranches(), [], []);

  if (wishlist.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <Heart className="mx-auto size-10 text-muted-foreground" />
        <h1 className="mt-4 font-heading text-2xl font-medium">Your wishlist is empty</h1>
        <p className="mt-1 text-sm text-muted-foreground">Tap the heart on any product to save it here.</p>
        <Button className="mt-6" render={<Link href="/shop" />}>
          Browse the shop
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-heading text-3xl font-medium tracking-tight">Wishlist</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {wishlist.length} saved product{wishlist.length === 1 ? "" : "s"}
      </p>

      <StaggerGroup className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {wishlist.map((product) => (
          <StaggerItem key={product.id}>
            <ProductCard
              product={product}
              categoryName={categories.find((c) => c.id === product.categoryId)?.name}
              branchName={branches.find((b) => b.id === product.branchId)?.name}
            />
          </StaggerItem>
        ))}
      </StaggerGroup>
    </div>
  );
}
