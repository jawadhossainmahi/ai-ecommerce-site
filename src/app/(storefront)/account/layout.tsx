"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "Profile", href: "/account" },
  { label: "Order history", href: "/account/orders" },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  if (loading) {
    return <div className="mx-auto max-w-2xl px-4 py-20 text-center text-muted-foreground">Loading…</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">Sign in to view your account</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track orders and manage your profile once you&apos;re signed in.
        </p>
        <Button className="mt-6" render={<Link href="/login" />}>
          Sign in
        </Button>
      </div>
    );
  }

  if (user.role !== "customer") {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">No customer profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          You&apos;re signed in as staff. Customer profiles are only available for shopper accounts.
        </p>
        <Button className="mt-6" render={<Link href="/dashboard" />}>
          Go to dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight mb-6">My account</h1>
      <div className="flex gap-1 border-b mb-6">
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "px-3 py-2 text-sm border-b-2 -mb-px transition-colors",
              pathname === tab.href
                ? "border-primary font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>
      {children}
    </div>
  );
}
