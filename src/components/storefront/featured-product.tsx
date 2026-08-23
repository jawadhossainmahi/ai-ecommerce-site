import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductImage } from "@/components/storefront/product-image";
import { AnimatedSection } from "@/components/storefront/motion/animated-section";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/lib/types";

export function FeaturedProduct({
  product,
  categoryName,
  branchName,
}: {
  product: Product;
  categoryName?: string;
  branchName?: string;
}) {
  return (
    <AnimatedSection
      variant="fade-up"
      className="relative grid overflow-hidden rounded-[2rem] border border-border bg-card md:grid-cols-2"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_15%_20%,color-mix(in_oklch,var(--accent-glow),transparent_86%),transparent)]"
      />
      <div className="relative order-2 flex flex-col justify-center gap-4 p-8 sm:p-12 md:order-1">
        {branchName && (
          <Badge variant="outline" className="w-fit text-muted-foreground">
            {branchName}
          </Badge>
        )}
        <span className="text-xs font-medium tracking-[0.2em] text-primary uppercase">
          Featured {categoryName ?? "product"}
        </span>
        <h3 className="font-heading text-3xl font-medium tracking-tight text-balance sm:text-5xl">{product.name}</h3>
        <p className="max-w-md text-muted-foreground">{product.description}</p>
        <p className="text-2xl font-semibold">৳{product.price.toLocaleString()}</p>
        <Button size="lg" className="mt-2 w-fit shadow-lg shadow-primary/20" render={<Link href={`/product/${product.id}`} />}>
          Shop now <ArrowRight className="size-4" />
        </Button>
      </div>
      <div className="relative order-1 min-h-64 md:order-2">
        <ProductImage
          categoryName={categoryName}
          imageUrl={product.imageUrl}
          alt={product.name}
          className="absolute inset-0 h-full w-full rounded-none"
          iconClassName="size-32"
        />
      </div>
    </AnimatedSection>
  );
}
