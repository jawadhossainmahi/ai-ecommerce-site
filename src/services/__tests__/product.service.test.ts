import { describe, it, expect } from "vitest";
import { ProductService } from "@/services/product.service";
import { supabase } from "@/lib/supabase-client";
import type { Session } from "@/lib/types";

const actor: Session = {
  id: 1,
  name: "Super Admin",
  email: "super@demo.com",
  role: "super_admin",
  branchId: null,
};

describe("ProductService branch scoping", () => {
  it("scopes getProducts to a single branch when a branchId is given", async () => {
    const all = await ProductService.getProducts();
    const branch1 = await ProductService.getProducts(1);
    expect(branch1.length).toBeGreaterThan(0);
    expect(branch1.every((p) => p.branchId === 1)).toBe(true);
    expect(branch1.length).toBeLessThan(all.length);
  });

  it("returns every branch's products when no branchId is given (super_admin 'all branches')", async () => {
    const branchIds = new Set((await ProductService.getProducts()).map((p) => p.branchId));
    expect(branchIds.size).toBeGreaterThan(1);
  });

  it("does not leak a branch-1 product into a branch-2 query", async () => {
    const branch2 = await ProductService.getProducts(2);
    expect(branch2.some((p) => p.branchId === 1)).toBe(false);
  });

  it("creates a product that then shows up in an unfiltered query", async () => {
    const before = await ProductService.getProducts();
    const created = await ProductService.createProduct(
      {
        branchId: 1,
        name: "Test Product",
        sku: `TEST-${Date.now()}`,
        categoryId: 1,
        price: 10,
        cost: 5,
        stock: 5,
        lowStockThreshold: 1,
        imageUrl: "",
        status: "active",
        description: "test",
      },
      actor
    );
    try {
      const after = await ProductService.getProducts();
      expect(after.length).toBe(before.length + 1);
      expect(after.some((p) => p.id === created.id)).toBe(true);
    } finally {
      await ProductService.removeProduct(created.id, actor);
    }
  });
});

describe("ProductService stock adjustments", () => {
  it("never drops stock below zero", async () => {
    const [product] = await ProductService.getProducts(1);
    const updated = await ProductService.adjustStock(product.id, -(product.stock + 1000), actor);
    expect(updated?.stock).toBe(0);
    // restore
    await ProductService.adjustStock(product.id, product.stock, actor);
  });

  it("logs an activity entry for stock adjustments", async () => {
    const { count: before } = await supabase.from("activity_logs").select("id", { count: "exact", head: true });
    const [product] = await ProductService.getProducts(1);
    await ProductService.adjustStock(product.id, 1, actor);
    await ProductService.adjustStock(product.id, -1, actor);
    const { count: after } = await supabase.from("activity_logs").select("id", { count: "exact", head: true });
    expect(after ?? 0).toBeGreaterThanOrEqual((before ?? 0) + 2);
  });
});
