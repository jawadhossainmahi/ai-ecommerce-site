import type { CSSProperties } from "react";
import { Footprints, Cpu, Shirt, ShoppingBasket, Package, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Footwear: Footprints,
  Electronics: Cpu,
  Apparel: Shirt,
  Groceries: ShoppingBasket,
};

/** No seed product ships an imageUrl, so every listing renders this icon tile instead. */
export function ProductImage({
  categoryName,
  className,
  iconClassName,
  style,
}: {
  categoryName?: string;
  className?: string;
  iconClassName?: string;
  /** Overrides the icon/tint color (e.g. a selected color swatch) — inline so it beats the text-muted-foreground class. */
  style?: CSSProperties;
}) {
  const Icon = (categoryName && CATEGORY_ICONS[categoryName]) || Package;
  return (
    <div
      style={style}
      className={cn(
        "flex items-center justify-center bg-muted text-muted-foreground rounded-lg transition-colors duration-300",
        className
      )}
    >
      <Icon className={cn("size-10 opacity-40", iconClassName)} />
    </div>
  );
}
