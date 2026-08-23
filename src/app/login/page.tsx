"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Store } from "lucide-react";

const DEMO_ACCOUNTS = [
  { label: "Super Admin", email: "super@demo.com" },
  { label: "Dhaka Branch Admin", email: "dhk@demo.com" },
  { label: "Dhaka Manager", email: "manager.dhk@demo.com" },
  { label: "Dhaka Cashier", email: "cashier.dhk@demo.com" },
  { label: "Dhaka Inventory Manager", email: "inventorymanager.dhk@demo.com" },
  { label: "Dhaka Customer", email: "customer1.dhk@demo.com" },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("demo123");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = await login(email, password);
    if (!result.ok) setError(result.error);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-4xl grid gap-6 md:grid-cols-2 items-center">
        <div className="hidden md:flex flex-col gap-4 px-4">
          <div className="flex items-center gap-2 text-primary">
            <Store className="size-7" />
            <span className="text-xl font-semibold">CommerceFlow</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            Multi-Branch Commerce Management System
          </h1>
          <p className="text-muted-foreground">
            One platform for every branch — POS, inventory, orders, staff, and analytics,
            scoped by role and location.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>Use a demo account below or enter credentials manually.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@demo.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full">
                Sign in
              </Button>
            </form>

            <div className="space-y-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Demo accounts (password: demo123)</p>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword("demo123");
                      setError(null);
                    }}
                    className="rounded-md border px-2 py-1.5 text-left text-xs hover:bg-muted transition-colors"
                  >
                    <div className="font-medium">{acc.label}</div>
                    <div className="text-muted-foreground">{acc.email}</div>
                  </button>
                ))}
              </div>
            </div>

            <p className="text-center text-sm text-muted-foreground">
              Browsing as a guest?{" "}
              <Link href="/shop" className="underline">
                Visit the storefront
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
