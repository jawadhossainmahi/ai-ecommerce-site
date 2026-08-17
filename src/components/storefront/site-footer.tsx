import Link from "next/link";
import { Store } from "lucide-react";

const SHOP_LINKS = [
  { label: "Shop", href: "/shop" },
  { label: "Cart", href: "/cart" },
  { label: "Wishlist", href: "/wishlist" },
];

const ACCOUNT_LINKS = [
  { label: "Order history", href: "/account/orders" },
  { label: "My account", href: "/account" },
  { label: "Staff / admin sign in", href: "/login" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-10 sm:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2 font-heading text-lg font-medium">
              <Store className="size-5 text-primary" />
              CommerceFlow
            </div>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              A multi-branch retail experience — footwear, electronics, apparel, and groceries, in one storefront.
            </p>
          </div>

          <div>
            <div className="text-xs font-medium tracking-[0.15em] text-muted-foreground uppercase">Shop</div>
            <nav className="mt-4 flex flex-col gap-2.5 text-sm">
              {SHOP_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="text-foreground/80 transition-colors hover:text-primary">
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <div className="text-xs font-medium tracking-[0.15em] text-muted-foreground uppercase">Account</div>
            <nav className="mt-4 flex flex-col gap-2.5 text-sm">
              {ACCOUNT_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="text-foreground/80 transition-colors hover:text-primary">
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>CommerceFlow is a multi-branch retail demo. Prices shown in BDT (৳).</p>
          <p>© {new Date().getFullYear()} CommerceFlow</p>
        </div>
      </div>
    </footer>
  );
}
