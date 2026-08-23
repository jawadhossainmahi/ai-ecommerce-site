"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";
import { BranchService } from "@/services/branch.service";
import { CustomerService } from "@/services/customer.service";
import { OrderService } from "@/services/order.service";
import { useAsyncData } from "@/hooks/use-async-data";
import type { Customer, Order, PaymentMethod, Session } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string }[] = [
  { value: "online", label: "Online payment" },
  { value: "card", label: "Card on delivery" },
  { value: "mobile_banking", label: "Mobile banking" },
  { value: "cash", label: "Cash on delivery" },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { lines, cartTotal, clearCart } = useCart();
  const { data: branches } = useAsyncData(() => BranchService.getBranches(), [], []);
  const branchId = lines[0]?.product.branchId;
  const branchName = branches.find((b) => b.id === branchId)?.name;

  const { data: existingCustomer } = useAsyncData<Customer | undefined>(
    () => (user && user.role === "customer" ? CustomerService.getCustomer(user.id) : Promise.resolve(undefined)),
    [user],
    undefined
  );

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("online");
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (lines.length === 0 && !placedOrder) {
      router.replace("/cart");
    }
  }, [lines.length, placedOrder, router]);

  useEffect(() => {
    if (!existingCustomer) return;
    setName(existingCustomer.name);
    setEmail(existingCustomer.email);
    setPhone(existingCustomer.phone);
    setAddress(existingCustomer.addresses[0] ?? "");
  }, [existingCustomer]);

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <CheckCircle2 className="mx-auto size-12 text-primary" />
        <h1 className="mt-4 font-heading text-2xl font-medium">Order placed!</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Order #{placedOrder.id} · ৳{placedOrder.total.toLocaleString()} · {branchName}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="outline" render={<Link href="/shop" />}>
            Continue shopping
          </Button>
          <Button render={<Link href="/account/orders" />}>View order history</Button>
        </div>
      </div>
    );
  }

  if (lines.length === 0 || !branchId) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !address.trim()) {
      toast.error("Please fill in every field.");
      return;
    }

    let customerId: number;
    let actor: Session;

    if (user && user.role === "customer") {
      if (existingCustomer) {
        await CustomerService.updateCustomer(existingCustomer.id, { name, email, phone, addresses: [address] });
        customerId = existingCustomer.id;
      } else {
        const created = await CustomerService.createCustomer({ branchId: branchId!, name, email, phone, addresses: [address] });
        customerId = created.id;
      }
      actor = user;
    } else {
      const customer = await CustomerService.createCustomer({
        branchId: branchId!,
        name,
        email,
        phone,
        addresses: [address],
      });
      customerId = customer.id;
      actor = { id: customer.id, name: customer.name, email: customer.email, role: "customer", branchId: customer.branchId };
    }

    const order = await OrderService.createOrder(
      {
        branchId: branchId!,
        customerId,
        items: lines.map((l) => ({ productId: l.product.id, name: l.product.name, price: l.product.price, qty: l.qty })),
        paymentMethod,
        channel: "online",
      },
      actor
    );

    setPlacedOrder(order);
    clearCart();
    toast.success("Order placed!");
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-heading text-3xl font-medium tracking-tight">Checkout</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {lines.length} item{lines.length === 1 ? "" : "s"} shipping from {branchName}
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <Card className="rounded-2xl">
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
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
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="address">Delivery address</Label>
              <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} required />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between rounded-2xl border border-border bg-card p-5">
          <div>
            <div className="text-sm text-muted-foreground">Total</div>
            <div className="text-2xl font-semibold">৳{cartTotal.toLocaleString()}</div>
          </div>
          <Button type="submit" size="lg" className="shadow-lg shadow-primary/20">
            Place order
          </Button>
        </div>
      </form>
    </div>
  );
}
