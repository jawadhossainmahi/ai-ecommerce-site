"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Clock, Search, TrendingUp } from "lucide-react";
import { ProductService } from "@/services/product.service";
import { CategoryService } from "@/services/category.service";
import { ProductImage } from "@/components/storefront/product-image";
import { useAsyncData } from "@/hooks/use-async-data";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

const RECENT_KEY = "commerceflow_recent_searches_v1";

export function SearchOverlay() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(RECENT_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const router = useRouter();

  const { data: products } = useAsyncData(
    () => ProductService.getProducts().then((all) => all.filter((p) => p.status === "active")),
    [],
    []
  );
  const { data: categories } = useAsyncData(() => CategoryService.getCategories(), [], []);
  const categoryNames = useMemo(() => Array.from(new Set(categories.map((c) => c.name))), [categories]);
  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
      .slice(0, 6);
  }, [products, query]);

  function saveRecent(term: string) {
    const trimmed = term.trim();
    if (!trimmed) return;
    const next = [trimmed, ...recent.filter((r) => r !== trimmed)].slice(0, 5);
    setRecent(next);
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore write failures (private browsing, quota, etc.)
    }
  }

  function goToSearch(term: string) {
    saveRecent(term);
    close();
    router.push(`/shop?q=${encodeURIComponent(term.trim())}`);
  }

  function goToCategory(name: string) {
    close();
    router.push(`/shop?category=${encodeURIComponent(name)}`);
  }

  function goToProduct(id: number) {
    close();
    router.push(`/product/${id}`);
  }

  function close() {
    setOpen(false);
    setQuery("");
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger render={<Button variant="ghost" size="icon" aria-label="Search" />}>
        <Search className="size-4" />
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <DialogPrimitive.Popup className="fixed inset-x-0 top-0 z-50 mx-auto w-full max-w-2xl p-4 pt-[10vh] outline-none transition-all duration-200 data-ending-style:-translate-y-2 data-ending-style:opacity-0 data-starting-style:-translate-y-2 data-starting-style:opacity-0">
          <DialogPrimitive.Title className="sr-only">Search products</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Search across products and categories.
          </DialogPrimitive.Description>
          <Command
            shouldFilter={false}
            className="rounded-2xl border border-border bg-popover shadow-2xl shadow-black/20 ring-1 ring-foreground/5"
          >
            <CommandInput
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="Search products, categories…"
              onKeyDown={(e) => {
                if (e.key === "Enter" && query.trim()) goToSearch(query);
              }}
            />
            <CommandList className="max-h-[60vh] p-2">
              {query.trim() === "" ? (
                <>
                  {recent.length > 0 && (
                    <CommandGroup heading="Recent searches">
                      {recent.map((term) => (
                        <CommandItem key={term} value={`recent-${term}`} onSelect={() => goToSearch(term)}>
                          <Clock className="size-4 text-muted-foreground" /> {term}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}
                  <CommandGroup heading="Popular categories">
                    {categoryNames.map((name) => (
                      <CommandItem key={name} value={`category-${name}`} onSelect={() => goToCategory(name)}>
                        <TrendingUp className="size-4 text-muted-foreground" /> {name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              ) : (
                <>
                  <CommandEmpty>No products found.</CommandEmpty>
                  {matches.length > 0 && (
                    <CommandGroup heading="Products">
                      {matches.map((p) => (
                        <CommandItem key={p.id} value={`product-${p.id}`} onSelect={() => goToProduct(p.id)} className="gap-3">
                          <ProductImage
                            categoryName={categoryById.get(p.categoryId)}
                            imageUrl={p.imageUrl}
                            alt={p.name}
                            className="size-9 shrink-0 rounded-lg"
                            iconClassName="size-4"
                          />
                          <span className="flex-1 truncate">{p.name}</span>
                          <span className="text-xs text-muted-foreground">৳{p.price.toLocaleString()}</span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}
                </>
              )}
            </CommandList>
          </Command>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
