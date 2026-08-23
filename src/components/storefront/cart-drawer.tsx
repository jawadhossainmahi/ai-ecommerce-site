"use client";

import { useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCart } from "@/context/cart-context";
import { BranchService } from "@/services/branch.service";
import { CategoryService } from "@/services/category.service";
import { ProductImage } from "@/components/storefront/product-image";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAsyncData } from "@/hooks/use-async-data";

export function CartDrawer() {
  const [open, setOpen] = useState(false);
  const { lines, setQty, removeFromCart, cartTotal, cartCount } = useCart();
  const { data: branches } = useAsyncData(() => BranchService.getBranches(), [], []);
  const { data: categories } = useAsyncData(() => CategoryService.getCategories(), [], []);
  const branchName = branches.find((b) => b.id === lines[0]?.product.branchId)?.name;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="relative" aria-label="Cart" />}>
        <ShoppingCart className="size-4" />
        {cartCount > 0 && (
          <motion.span
            key={cartCount}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[0.6rem] text-primary-foreground"
          >
            {cartCount}
          </motion.span>
        )}
      </SheetTrigger>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle>Your cart{cartCount > 0 && ` (${cartCount})`}</SheetTitle>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingCart className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Your cart is empty.</p>
            <Button render={<Link href="/shop" onClick={() => setOpen(false)} />}>Browse the shop</Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-4">
              <AnimatePresence initial={false}>
                {lines.map((line) => (
                  <motion.div
                    key={line.product.id}
                    layout
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-3 border-b border-border py-4 last:border-0"
                  >
                    <ProductImage
                      categoryName={categories.find((c) => c.id === line.product.categoryId)?.name}
                      imageUrl={line.product.imageUrl}
                      alt={line.product.name}
                      className="size-16 shrink-0"
                      iconClassName="size-6"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/product/${line.product.id}`}
                        onClick={() => setOpen(false)}
                        className="line-clamp-1 text-sm font-medium hover:text-primary"
                      >
                        {line.product.name}
                      </Link>
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        ৳{line.product.price.toLocaleString()} each
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex items-center rounded-lg border border-border">
                          <Button variant="ghost" size="icon-xs" onClick={() => setQty(line.product.id, line.qty - 1)}>
                            <Minus className="size-3" />
                          </Button>
                          <span className="w-6 text-center text-xs">{line.qty}</span>
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => setQty(line.product.id, line.qty + 1)}
                            disabled={line.qty >= line.product.stock}
                          >
                            <Plus className="size-3" />
                          </Button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => removeFromCart(line.product.id)}
                          aria-label="Remove"
                        >
                          <Trash2 className="size-3 text-destructive" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-sm font-medium">৳{(line.product.price * line.qty).toLocaleString()}</div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <SheetFooter className="gap-3 border-t border-border bg-muted/40">
              {branchName && <p className="text-xs text-muted-foreground">Shipping from {branchName}</p>}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <span className="text-xl font-semibold">৳{cartTotal.toLocaleString()}</span>
              </div>
              <Button size="lg" className="w-full" render={<Link href="/checkout" onClick={() => setOpen(false)} />}>
                Checkout
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
