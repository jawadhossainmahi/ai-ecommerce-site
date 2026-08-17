import { Space_Grotesk } from "next/font/google";
import { SiteHeader } from "@/components/storefront/site-header";
import { SiteFooter } from "@/components/storefront/site-footer";
import { BodyThemeScope } from "@/components/storefront/body-theme-scope";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
});

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`storefront ${spaceGrotesk.variable} flex min-h-screen flex-col bg-background text-foreground`}>
      <BodyThemeScope fontVariable={spaceGrotesk.variable} />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
