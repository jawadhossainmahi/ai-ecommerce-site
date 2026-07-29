"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Footprints, Cpu, Shirt, ShoppingBasket, MapPin, ArrowRight, type LucideIcon } from "lucide-react";
import { ProductService } from "@/services/product.service";
import { CategoryService } from "@/services/category.service";
import { BranchService } from "@/services/branch.service";
import { ProductCard } from "@/components/storefront/product-card";
import { Button } from "@/components/ui/button";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Footwear: Footprints,
  Electronics: Cpu,
  Apparel: Shirt,
  Groceries: ShoppingBasket,
};

export default function HomePage() {
  const branches = useMemo(() => BranchService.getBranches().filter((b) => b.status === "active"), []);
  const categories = useMemo(() => CategoryService.getCategories(), []);
  const categoryNames = useMemo(() => Array.from(new Set(categories.map((c) => c.name))), [categories]);

  const products = useMemo(() => ProductService.getProducts().filter((p) => p.status === "active"), []);
  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  const branchById = useMemo(() => new Map(branches.map((b) => [b.id, b.name])), [branches]);
  const featured = useMemo(() => products.slice(0, 8), [products]);

  return (
    <div>
      <section className="border-b bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20 text-center">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
            One storefront, every branch.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Shop footwear, electronics, apparel, and groceries from CommerceFlow&apos;s branches
            across Bangladesh — stock and pricing update live from each location.
          </p>
          <Button size="lg" className="mt-6" render={<Link href="/shop" />}>
            Browse the catalog <ArrowRight className="size-4" />
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-xl font-semibold tracking-tight mb-4">Shop by category</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categoryNames.map((name) => {
            const Icon = CATEGORY_ICONS[name] ?? Footprints;
            return (
              <Link
                key={name}
                href={`/shop?category=${encodeURIComponent(name)}`}
                className="flex flex-col items-center gap-2 rounded-lg border bg-card p-6 text-center hover:border-primary/50 hover:bg-muted/50 transition-colors"
              >
                <Icon className="size-6 text-primary" />
                <span className="text-sm font-medium">{name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold tracking-tight">Featured products</h2>
          <Link href="/shop" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={categoryById.get(product.categoryId)}
              branchName={branchById.get(product.branchId)}
            />
          ))}
        </div>
      </section>

      <section className="border-t bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-xl font-semibold tracking-tight mb-4">Our branches</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {branches.map((branch) => (
              <div key={branch.id} className="flex items-start gap-2 rounded-lg border bg-card p-4">
                <MapPin className="size-4 shrink-0 text-primary mt-0.5" />
                <div className="min-w-0">
                  <div className="font-medium text-sm">{branch.name}</div>
                  <div className="text-xs text-muted-foreground">{branch.address}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
