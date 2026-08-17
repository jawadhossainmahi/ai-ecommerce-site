import { Footprints, Cpu, Shirt, ShoppingBasket, Package, type LucideIcon } from "lucide-react";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Footwear: Footprints,
  Electronics: Cpu,
  Apparel: Shirt,
  Groceries: ShoppingBasket,
};

const CATEGORY_BLURBS: Record<string, string> = {
  Footwear: "Engineered comfort, next-gen soles.",
  Electronics: "Tomorrow's tech, ready today.",
  Apparel: "Cut for movement, built for form.",
  Groceries: "Everyday essentials, delivered fast.",
};

export function getCategoryIcon(categoryName?: string): LucideIcon {
  return (categoryName && CATEGORY_ICONS[categoryName]) || Package;
}

export function getCategoryBlurb(categoryName?: string): string | undefined {
  return categoryName ? CATEGORY_BLURBS[categoryName] : undefined;
}
