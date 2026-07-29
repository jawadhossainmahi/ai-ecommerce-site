import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { ProductService } from "@/services/product.service";
import type { Session } from "@/lib/types";

const actor: Session = {
  id: 1,
  name: "Super Admin",
  email: "super@demo.com",
  role: "super_admin",
  branchId: null,
};

beforeEach(() => {
  db.reset();
});

describe("ProductService branch scoping", () => {
  it("scopes getProducts to a single branch when a branchId is given", () => {
    const all = ProductService.getProducts();
    const branch1 = ProductService.getProducts(1);
    expect(branch1.length).toBeGreaterThan(0);
    expect(branch1.every((p) => p.branchId === 1)).toBe(true);
    expect(branch1.length).toBeLessThan(all.length);
  });

  it("returns every branch's products when no branchId is given (super_admin 'all branches')", () => {
    const branchIds = new Set(ProductService.getProducts().map((p) => p.branchId));
    expect(branchIds.size).toBeGreaterThan(1);
  });

  it("does not leak a branch-1 product into a branch-2 query", () => {
    const branch2 = ProductService.getProducts(2);
    expect(branch2.some((p) => p.branchId === 1)).toBe(false);
  });

  it("returns a fresh array reference on the unfiltered query after a mutation (regression: stale TanStack Table memoization)", () => {
    const before = ProductService.getProducts();
    ProductService.createProduct(
      {
        branchId: 1,
        name: "Test Product",
        sku: "TEST-999",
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
    const after = ProductService.getProducts();
    expect(after).not.toBe(before);
    expect(after.length).toBe(before.length + 1);
  });
});

describe("ProductService stock adjustments", () => {
  it("never drops stock below zero", () => {
    const product = ProductService.getProducts(1)[0];
    const updated = ProductService.adjustStock(product.id, -(product.stock + 1000), actor);
    expect(updated?.stock).toBe(0);
  });

  it("logs an activity entry for stock adjustments", () => {
    const before = db.activityLogs.length;
    const product = ProductService.getProducts(1)[0];
    ProductService.adjustStock(product.id, 1, actor);
    expect(db.activityLogs.length).toBe(before + 1);
  });
});
