"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { Store, Heart, Menu, User as UserIcon, LogOut, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";
import { useScrolled } from "@/components/storefront/motion/use-scrolled";
import { CartDrawer } from "@/components/storefront/cart-drawer";
import { SearchOverlay } from "@/components/storefront/search-overlay";
import { ThemeToggle } from "@/components/dashboard/theme-toggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
];

export function SiteHeader() {
  const { user, logout } = useAuth();
  const { wishlist } = useCart();
  const pathname = usePathname();
  const scrolled = useScrolled();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const initials = useMemo(
    () =>
      user
        ? user.name
            .split(" ")
            .map((p) => p[0])
            .slice(0, 2)
            .join("")
        : "",
    [user]
  );

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4 sm:pt-4">
      <div
        className={cn(
          "mx-auto flex max-w-6xl items-center gap-2 rounded-2xl border border-border bg-card/70 px-3 shadow-sm backdrop-blur-xl transition-all duration-300 supports-backdrop-filter:bg-card/60",
          scrolled ? "h-13 shadow-md shadow-black/5" : "h-16"
        )}
      >
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" />}>
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-64 gap-0 p-0">
            <SheetTitle className="flex h-14 items-center gap-2 border-b border-border px-4 font-heading">
              <Store className="size-5 text-primary" />
              CommerceFlow
            </SheetTitle>
            <nav className="space-y-1 p-2">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className={cn(
                    "flex items-center rounded-lg px-3 py-2 text-sm hover:bg-muted",
                    pathname === item.href ? "bg-muted font-medium" : "text-muted-foreground"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>

        <Link href="/" className="flex shrink-0 items-center gap-2 font-heading font-medium">
          <Store className="size-5 text-primary" />
          <span className="hidden sm:inline">CommerceFlow</span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm transition-colors",
                pathname === item.href
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex-1" />

        <div className="flex shrink-0 items-center gap-0.5">
          <SearchOverlay />
          <Button variant="ghost" size="icon" render={<Link href="/wishlist" />} className="relative" aria-label="Wishlist">
            <Heart className="size-4" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[0.6rem] text-primary-foreground">
                {wishlist.length}
              </span>
            )}
          </Button>
          <CartDrawer />
          <ThemeToggle />

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="rounded-full" />}>
                <Avatar className="size-7">
                  <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-xs font-normal text-muted-foreground">{user.email}</div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/account" />}>
                  <UserIcon className="size-4" />
                  My account
                </DropdownMenuItem>
                {user.role !== "customer" && (
                  <DropdownMenuItem render={<Link href="/dashboard" />}>
                    <LayoutDashboard className="size-4" />
                    Dashboard
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={logout} variant="destructive">
                  <LogOut className="size-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button size="sm" className="ml-1" render={<Link href="/login" />}>
              Sign in
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
