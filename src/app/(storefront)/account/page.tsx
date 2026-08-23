"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/auth-context";
import { CustomerService } from "@/services/customer.service";
import { BranchService } from "@/services/branch.service";
import { useAsyncData } from "@/hooks/use-async-data";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { Customer } from "@/lib/types";

export default function ProfilePage() {
  const { user } = useAuth();
  const { data: customer } = useAsyncData<Customer | undefined>(
    () => (user ? CustomerService.getCustomer(user.id) : Promise.resolve(undefined)),
    [user],
    undefined
  );
  const { data: branchName } = useAsyncData<string | undefined>(
    () => (customer ? BranchService.getBranch(customer.branchId).then((b) => b?.name) : Promise.resolve(undefined)),
    [customer],
    undefined
  );

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  useEffect(() => {
    if (!customer) return;
    setName(customer.name);
    setEmail(customer.email);
    setPhone(customer.phone);
    setAddress(customer.addresses[0] ?? "");
  }, [customer]);

  if (!user) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Name and email are required.");
      return;
    }
    if (customer) {
      await CustomerService.updateCustomer(customer.id, { name, email, phone, addresses: [address] });
    } else {
      await CustomerService.createCustomer({ branchId: user!.branchId ?? 1, name, email, phone, addresses: [address] });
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
