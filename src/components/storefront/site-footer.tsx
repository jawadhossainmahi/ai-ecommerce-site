import Link from "next/link";
import { Store } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted-foreground">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 font-medium text-foreground">
            <Store className="size-4 text-primary" />
            CommerceFlow
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/shop" className="hover:text-foreground">
              Shop
            </Link>
            <Link href="/cart" className="hover:text-foreground">
              Cart
            </Link>
            <Link href="/account/orders" className="hover:text-foreground">
              Order history
            </Link>
            <Link href="/login" className="hover:text-foreground">
              Staff / admin sign in
            </Link>
          </nav>
        </div>
        <p className="mt-6 text-xs">
          CommerceFlow is a multi-branch retail demo. Prices shown in BDT (৳).
        </p>
      </div>
    </footer>
  );
}
