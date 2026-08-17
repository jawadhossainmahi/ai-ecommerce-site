export interface ColorOption {
  name: string;
  hex: string;
}

const PALETTE_BY_CATEGORY: Record<string, ColorOption[]> = {
  Footwear: [
    { name: "Classic Black", hex: "#18181b" },
    { name: "Chalk White", hex: "#f4f4f5" },
    { name: "Crimson Red", hex: "#dc2626" },
    { name: "Ocean Blue", hex: "#2563eb" },
  ],
  Apparel: [
    { name: "Midnight Navy", hex: "#1e3a8a" },
    { name: "Charcoal Grey", hex: "#3f3f46" },
    { name: "Sandstone", hex: "#d6c7a1" },
    { name: "Forest Green", hex: "#166534" },
  ],
  Electronics: [
    { name: "Space Grey", hex: "#52525b" },
    { name: "Silver", hex: "#d4d4d8" },
    { name: "Midnight Black", hex: "#09090b" },
  ],
};

/** Products have no real color/variant data (no photography either) — these are presentational-only
 *  options so the product page has something meaningful to select, deterministic per category. */
export function getColorOptions(categoryName?: string): ColorOption[] {
  if (!categoryName) return [];
  return PALETTE_BY_CATEGORY[categoryName] ?? [];
}
