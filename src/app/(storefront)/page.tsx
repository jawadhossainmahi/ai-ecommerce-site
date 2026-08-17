"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Footprints, Cpu, Shirt, ShoppingBasket, MapPin, ArrowRight, Sparkles, type LucideIcon } from "lucide-react";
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
      <section className="relative overflow-hidden border-b bg-muted/30">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/4 size-72 animate-pulse rounded-full bg-blue-500/15 blur-3xl animation-duration-[7s] dark:bg-blue-400/10" />
          <div className="absolute right-1/4 bottom-0 size-72 animate-pulse rounded-full bg-fuchsia-500/15 blur-3xl animation-duration-[9s] dark:bg-fuchsia-400/10" />
        </div>
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:py-24">
          <div className="animate-in fade-in-0 slide-in-from-bottom-4 duration-700">
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-background/80 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
              <Sparkles className="size-3 text-primary" /> Now with an AI shopping assistant
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
              One storefront, every branch.
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Shop footwear, electronics, apparel, and groceries from CommerceFlow&apos;s branches
              across Bangladesh — stock and pricing update live from each location.
            </p>
            <Button
              size="lg"
              className="mt-6 shadow-lg shadow-primary/20 transition-transform hover:scale-105"
              render={<Link href="/shop" />}
            >
              Browse the catalog <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-xl font-semibold tracking-tight mb-4">Shop by category</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categoryNames.map((name, i) => {
            const Icon = CATEGORY_ICONS[name] ?? Footprints;
            return (
              <Link
                key={name}
                href={`/shop?category=${encodeURIComponent(name)}`}
                style={{ animationDelay: `${i * 75}ms` }}
                className="group flex animate-in flex-col items-center gap-2 rounded-lg border bg-card p-6 text-center fade-in-0 slide-in-from-bottom-2 duration-500 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-muted/50 hover:shadow-md"
              >
                <Icon className="size-6 text-primary transition-transform duration-300 group-hover:scale-125" />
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
