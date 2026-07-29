"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { BranchService } from "@/services/branch.service";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/storefront/product-image";
import { CategoryService } from "@/services/category.service";

export default function CartPage() {
  const { lines, setQty, removeFromCart, cartTotal, cartCount } = useCart();
  const branches = useMemo(() => BranchService.getBranches(), []);
  const categories = useMemo(() => CategoryService.getCategories(), []);

  const branchId = lines[0]?.product.branchId;
  const branchName = branches.find((b) => b.id === branchId)?.name;

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <ShoppingCart className="mx-auto size-10 text-muted-foreground" />
        <h1 className="mt-4 text-xl font-semibold">Your cart is empty</h1>
        <p className="mt-1 text-sm text-muted-foreground">Add some products to get started.</p>
        <Button className="mt-6" render={<Link href="/shop" />}>
          Browse the shop
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Your cart</h1>
      <p className="text-sm text-muted-foreground mt-1">
        {cartCount} item{cartCount === 1 ? "" : "s"}
        {branchName && <> · shipping from {branchName}</>}
      </p>

      <div className="mt-6 divide-y rounded-lg border">
        {lines.map((line) => (
          <div key={line.product.id} className="flex items-center gap-4 p-4">
            <ProductImage
              categoryName={categories.find((c) => c.id === line.product.categoryId)?.name}
              className="size-16 shrink-0"
              iconClassName="size-6"
            />
            <div className="min-w-0 flex-1">
              <Link href={`/product/${line.product.id}`} className="font-medium text-sm hover:underline">
                {line.product.name}
              </Link>
              <div className="text-xs text-muted-foreground mt-0.5">৳{line.product.price.toLocaleString()} each</div>
            </div>
            <div className="flex items-center rounded-lg border">
              <Button variant="ghost" size="icon-sm" onClick={() => setQty(line.product.id, line.qty - 1)}>
                <Minus className="size-3.5" />
              </Button>
              <span className="w-8 text-center text-sm">{line.qty}</span>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setQty(line.product.id, line.qty + 1)}
                disabled={line.qty >= line.product.stock}
              >
                <Plus className="size-3.5" />
              </Button>
            </div>
            <div className="w-20 text-right text-sm font-medium">
              ৳{(line.product.price * line.qty).toLocaleString()}
            </div>
            <Button variant="ghost" size="icon-sm" onClick={() => removeFromCart(line.product.id)} aria-label="Remove">
              <Trash2 className="size-3.5 text-destructive" />
            </Button>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between rounded-lg border bg-card p-4">
        <div>
          <div className="text-sm text-muted-foreground">Subtotal</div>
          <div className="text-2xl font-bold">৳{cartTotal.toLocaleString()}</div>
        </div>
        <Button size="lg" render={<Link href="/checkout" />}>
          Proceed to checkout
        </Button>
      </div>
    </div>
  );
}
