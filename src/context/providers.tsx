"use client";

import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/context/auth-context";
import { BranchProvider } from "@/context/branch-context";
import { CartProvider } from "@/context/cart-context";
import { Toaster } from "@/components/ui/sonner";
import { AssistantWidget } from "@/components/assistant/assistant-widget";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <AuthProvider>
        <BranchProvider>
          <CartProvider>
            {children}
            <Toaster richColors position="top-right" offset={{ top: "88px" }} />
            <AssistantWidget />
          </CartProvider>
        </BranchProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
