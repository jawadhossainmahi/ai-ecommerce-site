"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import { ProductService } from "@/services/product.service";
import { OrderService } from "@/services/order.service";
import { CustomerService } from "@/services/customer.service";
import type { Customer, Order, Product } from "@/lib/types";

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const { user } = useAuth();
  const { selectedBranchId } = useBranch();
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;
  const q = query.trim().toLowerCase();

  useEffect(() => {
    if (!user || !q) {
      setProducts([]);
      setOrders([]);
      setCustomers([]);
      return;
    }
    let cancelled = false;
    Promise.all([
      ProductService.getProducts(branchId),
      OrderService.getOrders(branchId),
      CustomerService.getCustomers(branchId),
    ]).then(([allProducts, allOrders, allCustomers]) => {
      if (cancelled) return;
      setProducts(allProducts.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 5));
      setOrders(allOrders.filter((o) => String(o.id).includes(q)).slice(0, 5));
      setCustomers(allCustomers.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 5));
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, branchId, q]);

  if (!user) return null;

  function go(href: string) {
    setOpen(false);
    setQuery("");
    router.push(href);
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="gap-2 text-muted-foreground"
        onClick={() => setOpen(true)}
      >
        <Search className="size-4" />
        <span className="hidden sm:inline">Search…</span>
        <kbd className="hidden sm:inline text-[10px] border rounded px-1">⌘K</kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search products, orders, customers…" value={query} onValueChange={setQuery} />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          {products.length > 0 && (
            <CommandGroup heading="Products">
              {products.map((p) => (
                <CommandItem key={`p-${p.id}`} onSelect={() => go("/dashboard/products")}>
                  {p.name} — SKU {p.sku}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {orders.length > 0 && (
            <CommandGroup heading="Orders">
              {orders.map((o) => (
                <CommandItem key={`o-${o.id}`} onSelect={() => go("/dashboard/orders")}>
                  Order #{o.id} — {o.status} — ${o.total}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {customers.length > 0 && (
            <CommandGroup heading="Customers">
              {customers.map((c) => (
                <CommandItem key={`c-${c.id}`} onSelect={() => go("/dashboard/customers")}>
                  {c.name} — {c.email}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
