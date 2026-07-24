"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Store } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { roleNav, ROLE_LABELS } from "@/lib/permissions";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const { user } = useAuth();
  const pathname = usePathname();

  if (!user) return null;
  const items = roleNav[user.role];

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col border-r bg-card">
      <div className="flex items-center gap-2 px-4 h-14 border-b">
        <Store className="size-5 text-primary" />
        <span className="font-semibold">CommerceFlow</span>
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-1">
        {items.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t text-xs text-muted-foreground">
        Signed in as <span className="font-medium">{ROLE_LABELS[user.role]}</span>
      </div>
    </aside>
  );
}
