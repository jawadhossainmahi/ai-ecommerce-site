import type { CSSProperties } from "react";
import { getCategoryIcon } from "@/lib/category-visuals";
import { cn } from "@/lib/utils";

/** Renders a real uploaded photo when `imageUrl` is given; otherwise falls back to this icon tile. */
export function ProductImage({
  categoryName,
  imageUrl,
  alt,
  className,
  iconClassName,
  style,
}: {
  categoryName?: string;
  imageUrl?: string;
  alt?: string;
  className?: string;
  iconClassName?: string;
  /** Overrides the icon/tint color (e.g. a selected color swatch) — inline so it beats the text-muted-foreground class. */
  style?: CSSProperties;
}) {
  if (imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={imageUrl} alt={alt ?? categoryName ?? "Product"} className={cn("object-cover", className)} />
    );
  }

  const Icon = getCategoryIcon(categoryName);
  return (
    <div
      style={style}
      className={cn(
        "relative flex items-center justify-center overflow-hidden rounded-2xl bg-linear-to-br from-muted to-muted/60 text-muted-foreground transition-colors duration-300",
        className
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,color-mix(in_oklch,var(--accent-glow),transparent_82%),transparent_70%)]"
      />
      <Icon className={cn("relative size-10 opacity-40", iconClassName)} strokeWidth={1.5} />
    </div>
  );
}
