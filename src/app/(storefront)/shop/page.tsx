"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useAsyncData } from "@/hooks/use-async-data";
import { ProductService } from "@/services/product.service";
import { CategoryService } from "@/services/category.service";
import { BranchService } from "@/services/branch.service";
import { ProductCard } from "@/components/storefront/product-card";
import { StaggerGroup, StaggerItem } from "@/components/storefront/motion/animated-section";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const ALL = "all";

function ShopContent() {
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? ALL);
  const [branchId, setBranchId] = useState(ALL);
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  const { data: branches } = useAsyncData(
    () => BranchService.getBranches().then((all) => all.filter((b) => b.status === "active")),
    [],
    []
  );
  const { data: categories } = useAsyncData(() => CategoryService.getCategories(), [], []);
  const categoryNames = useMemo(() => Array.from(new Set(categories.map((c) => c.name))), [categories]);
  const { data: products } = useAsyncData(
    () => ProductService.getProducts().then((all) => all.filter((p) => p.status === "active")),
    [],
    []
  );

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  const branchById = useMemo(() => new Map(branches.map((b) => [b.id, b.name])), [branches]);

  const min = minPrice.trim() === "" ? undefined : Number(minPrice);
  const max = maxPrice.trim() === "" ? undefined : Number(maxPrice);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) return false;
      if (category !== ALL && categoryById.get(p.categoryId) !== category) return false;
      if (branchId !== ALL && p.branchId !== Number(branchId)) return false;
      if (min != null && !Number.isNaN(min) && p.price < min) return false;
      if (max != null && !Number.isNaN(max) && p.price > max) return false;
      return true;
    });
  }, [products, search, category, branchId, categoryById, min, max]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-heading text-3xl font-medium tracking-tight sm:text-4xl">Shop</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {filtered.length} product{filtered.length === 1 ? "" : "s"} across all branches
        {(min != null && !Number.isNaN(min)) || (max != null && !Number.isNaN(max)) ? (
          <>
            {" "}
            within ৳{min != null && !Number.isNaN(min) ? min.toLocaleString() : "0"}–
            {max != null && !Number.isNaN(max) ? max.toLocaleString() : "∞"}
          </>
        ) : null}
        .
      </p>

      <div className="mt-8 grid gap-3 rounded-2xl border border-border bg-card p-3 sm:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="border-transparent bg-muted/50 pl-8"
          />
        </div>

        <div className="space-y-1.5 sm:w-36">
          <Label className="sr-only">Budget</Label>
          <div className="flex items-center gap-1 rounded-lg bg-muted/50 px-1.5">
            <span className="text-xs text-muted-foreground">৳</span>
            <Input
              type="number"
              min={0}
              inputMode="numeric"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min"
              className="border-transparent bg-transparent px-1"
            />
            <span className="text-xs text-muted-foreground">–</span>
            <Input
              type="number"
              min={0}
              inputMode="numeric"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max"
              className="border-transparent bg-transparent px-1"
            />
          </div>
        </div>

        <div className="space-y-1.5 sm:w-44">
          <Label className="sr-only">Category</Label>
          <Select
            value={category}
            onValueChange={(v) => setCategory(v ?? ALL)}
            items={[{ value: ALL, label: "All categories" }, ...categoryNames.map((c) => ({ value: c, label: c }))]}
          >
            <SelectTrigger className="w-full border-transparent bg-muted/50">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All categories</SelectItem>
              {categoryNames.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5 sm:w-44">
          <Label className="sr-only">Branch</Label>
          <Select
            value={branchId}
            onValueChange={(v) => setBranchId(v ?? ALL)}
            items={[{ value: ALL, label: "All branches" }, ...branches.map((b) => ({ value: String(b.id), label: b.name }))]}
          >
            <SelectTrigger className="w-full border-transparent bg-muted/50">
              <SelectValue placeholder="Branch" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All branches</SelectItem>
              {branches.map((b) => (
                <SelectItem key={b.id} value={String(b.id)}>
                  {b.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-20 text-center text-sm text-muted-foreground">No products match your filters.</p>
      ) : (
        <StaggerGroup className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" amount={0.05}>
          {filtered.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard
                product={product}
                categoryName={categoryById.get(product.categoryId)}
                branchName={branchById.get(product.branchId)}
              />
            </StaggerItem>
          ))}
        </StaggerGroup>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-12 text-sm text-muted-foreground">Loading…</div>}>
      <ShopContent />
    </Suspense>
  );
}
