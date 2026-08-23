import { CategoryService } from "@/services/category.service";

/**
 * Tiny regex/keyword parser so the assistant can act on free text without
 * any AI call — the AI enhancement layer is optional polish on top of this.
 */

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Footwear: ["shoe", "shoes", "sneaker", "sneakers", "boot", "boots", "sandal", "footwear", "loafer"],
  Electronics: ["phone", "laptop", "electronics", "gadget", "headphone", "charger", "tv", "camera"],
  Apparel: ["shirt", "clothes", "clothing", "apparel", "jacket", "dress", "pants", "jeans"],
  Groceries: ["grocery", "groceries", "food", "snack", "rice", "oil"],
};

export interface ParsedIntent {
  budget?: number;
  categoryName?: string;
  wantsBestSellers: boolean;
  wantsAttention: boolean;
}

export async function parseCustomerMessage(message: string): Promise<ParsedIntent> {
  const lower = message.toLowerCase();

  const numberMatch = lower.match(/(\d[\d,]*)/);
  const budget = numberMatch ? Number(numberMatch[1].replace(/,/g, "")) : undefined;

  const categories = await CategoryService.getCategories();
  const categoryNames = Array.from(new Set(categories.map((c) => c.name)));
  let categoryName = categoryNames.find((name) => lower.includes(name.toLowerCase()));
  if (!categoryName) {
    for (const [name, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
      if (keywords.some((kw) => lower.includes(kw))) {
        categoryName = name;
        break;
      }
    }
  }

  return {
    budget: budget && budget > 0 ? budget : undefined,
    categoryName,
    wantsBestSellers: /best.?sell|popular|trending/.test(lower),
    wantsAttention: /attention|improve|slow|restock|overstock|underperform/.test(lower),
  };
}
