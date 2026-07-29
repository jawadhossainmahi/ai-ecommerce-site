"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { ProductService } from "@/services/product.service";
import { CategoryService } from "@/services/category.service";
import { BranchService } from "@/services/branch.service";
import { ProductCard } from "@/components/storefront/product-card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const ALL = "all";

function ShopContent() {
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? ALL);
  const [branchId, setBranchId] = useState(ALL);

  const branches = useMemo(() => BranchService.getBranches().filter((b) => b.status === "active"), []);
  const categories = useMemo(() => CategoryService.getCategories(), []);
  const categoryNames = useMemo(() => Array.from(new Set(categories.map((c) => c.name))), [categories]);
  const products = useMemo(() => ProductService.getProducts().filter((p) => p.status === "active"), []);

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  const branchById = useMemo(() => new Map(branches.map((b) => [b.id, b.name])), [branches]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) return false;
      if (category !== ALL && categoryById.get(p.categoryId) !== category) return false;
      if (branchId !== ALL && p.branchId !== Number(branchId)) return false;
      return true;
    });
  }, [products, search, category, branchId, categoryById]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight mb-1">Shop</h1>
      <p className="text-sm text-muted-foreground mb-6">
        {filtered.length} product{filtered.length === 1 ? "" : "s"} across all branches.
      </p>

      <div className="grid gap-3 mb-6 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="pl-8"
          />
        </div>

        <div className="space-y-1.5 sm:w-44">
          <Label className="sr-only">Category</Label>
          <Select
            value={category}
            onValueChange={(v) => setCategory(v ?? ALL)}
            items={[{ value: ALL, label: "All categories" }, ...categoryNames.map((c) => ({ value: c, label: c }))]}
          >
            <SelectTrigger className="w-full">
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
            <SelectTrigger className="w-full">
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
        <p className="text-sm text-muted-foreground py-12 text-center">No products match your filters.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={categoryById.get(product.categoryId)}
              branchName={branchById.get(product.branchId)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted-foreground">Loading…</div>}>
      <ShopContent />
    </Suspense>
  );
}
