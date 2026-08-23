"use client";

import { useMemo } from "react";
import { MapPin } from "lucide-react";
import { useAsyncData } from "@/hooks/use-async-data";
import { ProductService } from "@/services/product.service";
import { CategoryService } from "@/services/category.service";
import { BranchService } from "@/services/branch.service";
import { Hero } from "@/components/storefront/hero";
import { SectionHeader } from "@/components/storefront/section-header";
import { CategoryCard } from "@/components/storefront/category-card";
import { FeaturedProduct } from "@/components/storefront/featured-product";
import { ProductCard } from "@/components/storefront/product-card";
import { StaggerGroup, StaggerItem } from "@/components/storefront/motion/animated-section";

export default function HomePage() {
  const { data: branches } = useAsyncData(
    () => BranchService.getBranches().then((all) => all.filter((b) => b.status === "active")),
    [],
    []
  );
  const { data: categories } = useAsyncData(() => CategoryService.getCategories(), [], []);
  const categoryNames = useMemo(() => Array.from(new Set(categories.map((c) => c.name))), [categories]);
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of categories) counts.set(c.name, (counts.get(c.name) ?? 0) + 1);
    return counts;
  }, [categories]);

  const { data: products } = useAsyncData(
    () => ProductService.getProducts().then((all) => all.filter((p) => p.status === "active")),
    [],
    []
  );
  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  const branchById = useMemo(() => new Map(branches.map((b) => [b.id, b.name])), [branches]);

  const spotlight = products[0];
  const featured = useMemo(() => products.slice(1, 9), [products]);

  return (
    <div>
      <Hero productCount={products.length} branchCount={branches.length} />

      <section id="categories" className="mx-auto max-w-6xl px-4 py-20 scroll-mt-24">
        <SectionHeader eyebrow="Browse" title="Shop by category" className="mb-8" />
        <StaggerGroup className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {categoryNames.map((name) => (
            <StaggerItem key={name}>
              <CategoryCard name={name} count={categoryCounts.get(name) ?? 0} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {spotlight && (
        <section className="mx-auto max-w-6xl px-4 py-8">
          <FeaturedProduct
            product={spotlight}
            categoryName={categoryById.get(spotlight.categoryId)}
            branchName={branchById.get(spotlight.branchId)}
          />
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-20">
        <SectionHeader
          eyebrow="Collection"
          title="Featured products"
          href="/shop"
          linkLabel="View all"
          className="mb-8"
        />
        <StaggerGroup className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {featured.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard
                product={product}
                categoryName={categoryById.get(product.categoryId)}
                branchName={branchById.get(product.branchId)}
              />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <SectionHeader eyebrow="Network" title="Our branches" className="mb-8" />
          <StaggerGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {branches.map((branch) => (
              <StaggerItem key={branch.id}>
                <div className="flex h-full items-start gap-3 rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{branch.name}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{branch.address}</div>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>
    </div>
  );
}
