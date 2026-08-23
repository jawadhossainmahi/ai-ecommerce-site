"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { toast } from "sonner";
import { PackageOpen, RotateCcw } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { OrderService } from "@/services/order.service";
import { BranchService } from "@/services/branch.service";
import { ProductService } from "@/services/product.service";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { useAsyncData } from "@/hooks/use-async-data";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Order } from "@/lib/types";

export default function OrderHistoryPage() {
  const { user } = useAuth();
  const router = useRouter();
  const addToCart = useAddToCart();
  const { data: orders } = useAsyncData(
    () =>
      user
        ? OrderService.getOrdersForCustomer(user.id).then((all) =>
            all.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          )
        : Promise.resolve([]),
    [user],
    []
  );
  const { data: branches } = useAsyncData(() => BranchService.getBranches(), [], []);

  if (!user) return null;

  async function handleReorder(order: Order) {
    const added: typeof order.items = [];
    for (const item of order.items) {
      const product = await ProductService.getProduct(item.productId);
      if (!product || product.stock <= 0) continue;
      addToCart(product, item.qty);
      added.push(item);
    }
    if (added.length < order.items.length) {
      toast.error("Some items from this order are no longer available and were skipped.");
    }
    if (added.length > 0) router.push("/cart");
  }

  if (orders.length === 0) {
    return (
      <div className="py-16 text-center">
        <PackageOpen className="mx-auto size-10 text-muted-foreground" />
        <p className="mt-4 text-sm text-muted-foreground">You haven&apos;t placed any orders yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <Card key={order.id}>
          <CardContent>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-medium text-sm">Order #{order.id}</div>
                <div className="text-xs text-muted-foreground">
                  {format(new Date(order.createdAt), "PPP")} · {branches.find((b) => b.id === order.branchId)?.name}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={order.status} />
                <Button variant="outline" size="sm" onClick={() => handleReorder(order)}>
                  <RotateCcw className="size-3.5" />
                  Reorder
                </Button>
              </div>
            </div>
            <div className="mt-3 divide-y">
              {order.items.map((item) => (
                <div key={item.productId} className="flex justify-between py-1.5 text-sm">
                  <span>
                    {item.name} <span className="text-muted-foreground">× {item.qty}</span>
                  </span>
                  <span>৳{(item.price * item.qty).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between border-t pt-3 text-sm font-semibold">
              <span>Total</span>
              <span>৳{order.total.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
