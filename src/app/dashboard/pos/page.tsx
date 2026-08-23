"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { useCart } from "@/context/cart-context";
import { effectiveBranchId } from "@/lib/permissions";
import { useAsyncData } from "@/hooks/use-async-data";
import { ProductService } from "@/services/product.service";
import { CustomerService } from "@/services/customer.service";
import { OrderService } from "@/services/order.service";
import type { PaymentMethod } from "@/lib/types";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string }[] = [
  { value: "cash", label: "Cash" },
  { value: "card", label: "Card" },
  { value: "mobile_banking", label: "Mobile banking" },
  { value: "online", label: "Online" },
];

export default function PosPage() {
  const { user } = useAuth();
  const { selectedBranchId } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;
  const { lines, addToCart, removeFromCart, setQty, clearCart, cartTotal, cartCount } = useCart();

  const [search, setSearch] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");

  const { data: products } = useAsyncData(() => ProductService.getProducts(branchId), [branchId], []);
  const { data: customers } = useAsyncData(() => CustomerService.getCustomers(branchId), [branchId], []);
  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          p.status === "active" &&
          (p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()))
      ),
    [products, search]
  );

  if (!user) return null;

  if (!branchId) {
    return (
      <div>
        <PageHeader title="Point of Sale" description="Ring up in-store orders." />
        <p className="text-sm text-muted-foreground">
          Select a specific branch from the switcher in the top bar to start a sale.
        </p>
      </div>
    );
  }

  async function handleCheckout() {
    if (!user || !branchId) return;
    if (lines.length === 0) {
      toast.error("Cart is empty.");
      return;
    }
    if (!customerId) {
      toast.error("Please select a customer.");
      return;
    }
    await OrderService.createOrder(
      {
        branchId,
        customerId: Number(customerId),
        items: lines.map((l) => ({ productId: l.product.id, name: l.product.name, price: l.product.price, qty: l.qty })),
        paymentMethod,
        channel: "pos",
      },
      user
    );
    toast.success("Order completed.");
    clearCart();
  }

  return (
    <div>
      <PageHeader title="Point of Sale" description="Ring up in-store orders." />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          <Input placeholder="Search products or scan SKU…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p) => (
              <Card key={p.id} className="cursor-pointer hover:border-primary/50" onClick={() => p.stock > 0 && addToCart(p)}>
                <CardContent className="space-y-1">
                  <div className="font-medium text-sm">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.sku}</div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-semibold">৳{p.price.toLocaleString()}</span>
                    <span className={p.stock === 0 ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
                      {p.stock === 0 ? "Out of stock" : `${p.stock} in stock`}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
            {filtered.length === 0 && <p className="text-sm text-muted-foreground col-span-full">No products found.</p>}
          </div>
        </div>

        <Card className="h-fit">
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2 font-medium">
              <ShoppingCart className="size-4" /> Cart ({cartCount})
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {lines.length === 0 && <p className="text-sm text-muted-foreground">No items yet.</p>}
              {lines.map((line) => (
                <div key={line.product.id} className="flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{line.product.name}</div>
                    <div className="text-xs text-muted-foreground">৳{line.product.price.toLocaleString()}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="icon-xs" onClick={() => setQty(line.product.id, line.qty - 1)}>
                      <Minus className="size-3" />
                    </Button>
                    <span className="w-5 text-center">{line.qty}</span>
                    <Button variant="outline" size="icon-xs" onClick={() => setQty(line.product.id, line.qty + 1)}>
                      <Plus className="size-3" />
                    </Button>
                    <Button variant="ghost" size="icon-xs" onClick={() => removeFromCart(line.product.id)}>
                      <Trash2 className="size-3 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <Separator />

            <div className="space-y-1.5">
              <Label>Customer</Label>
              <Select
                value={customerId}
                onValueChange={(v) => setCustomerId(v ?? "")}
                items={customers.map((c) => ({ value: String(c.id), label: c.name }))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Payment method</Label>
              <Select
                value={paymentMethod}
                onValueChange={(v) => v && setPaymentMethod(v as PaymentMethod)}
                items={PAYMENT_OPTIONS}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between text-lg font-semibold">
              <span>Total</span>
              <span>৳{cartTotal.toLocaleString()}</span>
            </div>

            <Button className="w-full" onClick={handleCheckout} disabled={lines.length === 0}>
              Checkout
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
