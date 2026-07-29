"use client";

import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/auth-context";
import { CustomerService } from "@/services/customer.service";
import { BranchService } from "@/services/branch.service";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
  const { user } = useAuth();
  const customer = useMemo(() => (user ? CustomerService.getCustomer(user.id) : undefined), [user]);
  const branchName = useMemo(
    () => (customer ? BranchService.getBranch(customer.branchId)?.name : undefined),
    [customer]
  );

  const [name, setName] = useState(customer?.name ?? user?.name ?? "");
  const [email, setEmail] = useState(customer?.email ?? user?.email ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [address, setAddress] = useState(customer?.addresses[0] ?? "");

  if (!user) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Name and email are required.");
      return;
    }
    if (customer) {
      CustomerService.updateCustomer(customer.id, { name, email, phone, addresses: [address] });
    } else {
      CustomerService.createCustomer({ branchId: user!.branchId ?? 1, name, email, phone, addresses: [address] });
    }
    toast.success("Profile updated.");
  }

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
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
            <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="address">Address</Label>
            <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          {branchName && <p className="text-xs text-muted-foreground">Home branch: {branchName}</p>}
          <Button type="submit">Save changes</Button>
        </form>
      </CardContent>
    </Card>
  );
}
