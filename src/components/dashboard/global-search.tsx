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

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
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

  if (!user) return null;
  const branchId = effectiveBranchId(user, selectedBranchId);

  const q = query.trim().toLowerCase();
  const products = q ? ProductService.getProducts(branchId).filter((p) => p.name.toLowerCase().includes(q)).slice(0, 5) : [];
  const orders = q ? OrderService.getOrders(branchId).filter((o) => String(o.id).includes(q)).slice(0, 5) : [];
  const customers = q ? CustomerService.getCustomers(branchId).filter((c) => c.name.toLowerCase().includes(q)).slice(0, 5) : [];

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
