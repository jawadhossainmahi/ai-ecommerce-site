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
}: {
  categoryName?: string;
  className?: string;
  iconClassName?: string;
}) {
  const Icon = (categoryName && CATEGORY_ICONS[categoryName]) || Package;
  return (
    <div
      className={cn(
        "flex items-center justify-center bg-muted text-muted-foreground rounded-lg",
        className
      )}
    >
      <Icon className={cn("size-10 opacity-40", iconClassName)} />
    </div>
  );
}
