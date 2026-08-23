import { ProductService } from "@/services/product.service";
import { CategoryService } from "@/services/category.service";
import { OrderService } from "@/services/order.service";
import type { Product, Session } from "@/lib/types";

/**
 * Rule-based recommendation/insights engine for the assistant widget.
 * Pure functions over the existing Service layer — no network call, no API
 * key, works even when the optional AI enhancement in /api/assistant is
 * unavailable or fails.
 */

export interface ProductRecommendation {
  product: Product;
  reason: string;
}

async function salesByProduct(branchId?: number): Promise<Map<number, { qty: number; revenue: number }>> {
  const map = new Map<number, { qty: number; revenue: number }>();
  const orders = await OrderService.getOrders(branchId);
  for (const order of orders) {
    if (order.status === "Cancelled") continue;
    for (const item of order.items) {
      const entry = map.get(item.productId) ?? { qty: 0, revenue: 0 };
      entry.qty += item.qty;
      entry.revenue += item.qty * item.price;
      map.set(item.productId, entry);
    }
  }
  return map;
}

export async function recommendProducts(params: {
  budget?: number;
  categoryName?: string;
  limit?: number;
}): Promise<ProductRecommendation[]> {
  const { budget, categoryName, limit = 4 } = params;

  const categories = await CategoryService.getCategories();
  const categoryById = new Map(categories.map((c) => [c.id, c.name]));

  const allProducts = await ProductService.getProducts();
  let products = allProducts.filter((p) => p.status === "active" && p.stock > 0);

  if (categoryName) {
    const wanted = categoryName.toLowerCase();
    const matches = products.filter((p) => categoryById.get(p.categoryId)?.toLowerCase() === wanted);
    if (matches.length > 0) products = matches;
  }

  const sales = await salesByProduct();
  const withinBudget = budget != null ? products.filter((p) => p.price <= budget) : products;
  const pool = withinBudget.length > 0 ? withinBudget : products;
  const fellBackOnBudget = budget != null && withinBudget.length === 0 && products.length > 0;

  const ranked = [...pool].sort((a, b) => {
    const soldA = sales.get(a.id)?.qty ?? 0;
    const soldB = sales.get(b.id)?.qty ?? 0;
    if (soldB !== soldA) return soldB - soldA;
    if (budget != null) return Math.abs(a.price - budget) - Math.abs(b.price - budget);
    return b.price - a.price;
  });

  return ranked.slice(0, limit).map((product) => {
    const sold = sales.get(product.id)?.qty ?? 0;
    const category = categoryById.get(product.categoryId);
    const parts: string[] = [];
    if (sold > 0) parts.push(`${sold} sold`);
    if (category) parts.push(category);
    if (budget != null) {
      parts.push(
        fellBackOnBudget
          ? `closest match to your ৳${budget.toLocaleString()} budget`
          : `fits your ৳${budget.toLocaleString()} budget`
      );
    }
    return {
      product,
      reason: parts.length > 0 ? parts.join(" · ") : "Popular pick",
    };
  });
}

export interface BestSellerInsight {
  product: Product;
  unitsSold: number;
  revenue: number;
}

export interface AttentionInsight {
  product: Product;
  reason: string;
  severity: "high" | "medium";
}

export async function getBusinessInsights(branchId?: number): Promise<{
  bestSellers: BestSellerInsight[];
  attention: AttentionInsight[];
}> {
  const allProducts = await ProductService.getProducts(branchId);
  const products = allProducts.filter((p) => p.status === "active");
  const sales = await salesByProduct(branchId);

  const bestSellers = products
    .map((product) => ({
      product,
      unitsSold: sales.get(product.id)?.qty ?? 0,
      revenue: sales.get(product.id)?.revenue ?? 0,
    }))
    .filter((entry) => entry.unitsSold > 0)
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, 5);

  const attention: AttentionInsight[] = [];
  for (const product of products) {
    const sold = sales.get(product.id)?.qty ?? 0;
    const margin = product.price > 0 ? (product.price - product.cost) / product.price : 0;

    if (product.stock === 0) {
      attention.push({ product, reason: "Out of stock — restock immediately", severity: "high" });
    } else if (product.stock <= product.lowStockThreshold) {
      attention.push({
        product,
        reason: `Low stock: ${product.stock} left (threshold ${product.lowStockThreshold}) — restock soon`,
        severity: "high",
      });
    } else if (product.stock > product.lowStockThreshold * 3 && sold === 0) {
      attention.push({
        product,
        reason: `Overstocked: ${product.stock} in stock with no sales yet — consider a promotion`,
        severity: "medium",
      });
    } else if (margin < 0.15) {
      attention.push({
        product,
        reason: `Thin margin: ${Math.round(margin * 100)}% — consider repricing or a cheaper supplier`,
        severity: "medium",
      });
    }
  }

  attention.sort((a, b) => (a.severity === b.severity ? 0 : a.severity === "high" ? -1 : 1));

  return { bestSellers, attention: attention.slice(0, 6) };
}

const MATCH_STOPWORDS = new Set([
  "do",
  "you",
  "have",
  "has",
  "is",
  "are",
  "the",
  "a",
  "an",
  "in",
  "stock",
  "any",
  "i",
  "want",
  "need",
  "looking",
  "for",
  "to",
  "buy",
  "get",
  "of",
  "my",
  "me",
  "please",
  "can",
  "your",
  "store",
  "shop",
  "hello",
  "hey",
  "thanks",
  "thank",
  "yes",
  "okay",
  "good",
  "there",
  "morning",
  "evening",
]);

/** Significant (non-stopword, length >= 3) words extracted from free text — shared by matching and the "was this a real query" check. */
export function significantWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !MATCH_STOPWORDS.has(w));
}

/**
 * Best-effort product lookup by name for the assistant's "do you have X" style questions.
 * Confidence is measured as how much of the *product's own name* shows up in the query --
 * not how much of the query matches the name -- so a full sentence ("I need a cotton shirt
 * for my brother") still confidently resolves to "Cotton Crew T-Shirt" instead of diluting
 * below threshold and falling back to a generic category browse.
 */
export async function findProductMatch(query: string): Promise<Product | undefined> {
  const queryWords = new Set(significantWords(query));
  if (queryWords.size === 0) return undefined;

  const allProducts = await ProductService.getProducts();
  const products = allProducts.filter((p) => p.status === "active");
  let best: { product: Product; coverage: number; matched: number } | undefined;
  for (const product of products) {
    const nameWords = significantWords(product.name);
    if (nameWords.length === 0) continue;
    const matched = nameWords.filter((w) => queryWords.has(w)).length;
    if (matched === 0) continue;
    const coverage = matched / nameWords.length;
    if (!best || coverage > best.coverage || (coverage === best.coverage && matched > best.matched)) {
      best = { product, coverage, matched };
    }
  }
  return best && best.coverage >= 0.5 ? best.product : undefined;
}

export function getWelcomeMessage(user: Session | null): string {
  if (!user) return "Hi there! I'm the CommerceFlow Assistant. Tell me your budget or what you're looking for and I'll find the right product for you.";
  if (user.role === "customer") {
    return `Welcome back, ${user.name.split(" ")[0]}! Tell me your budget or what you need and I'll suggest products for you.`;
  }
  return `Hi ${user.name.split(" ")[0]}. I've pulled the latest sales data — ask me for best sellers or what needs attention.`;
}
