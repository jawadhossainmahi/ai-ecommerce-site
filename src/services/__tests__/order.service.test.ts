import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { OrderService } from "@/services/order.service";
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

describe("OrderService branch scoping", () => {
  it("scopes getOrders to a single branch when a branchId is given", () => {
    const branch1 = OrderService.getOrders(1);
    expect(branch1.length).toBeGreaterThan(0);
    expect(branch1.every((o) => o.branchId === 1)).toBe(true);
  });

  it("does not leak another branch's orders into a scoped query", () => {
    const branch1 = OrderService.getOrders(1);
    const branch2 = OrderService.getOrders(2);
    const branch1Ids = new Set(branch1.map((o) => o.id));
    expect(branch2.some((o) => branch1Ids.has(o.id))).toBe(false);
  });
});

describe("OrderService.createOrder", () => {
  it("decrements product stock for every line item", () => {
    const product = ProductService.getProducts(1)[0];
    const startingStock = product.stock;
    const customer = db.customers.find((c) => c.branchId === 1)!;

    OrderService.createOrder(
      {
        branchId: 1,
        customerId: customer.id,
        items: [{ productId: product.id, name: product.name, price: product.price, qty: 2 }],
        paymentMethod: "cash",
        channel: "online",
      },
      actor
    );

    const updated = ProductService.getProduct(product.id);
    expect(updated?.stock).toBe(startingStock - 2);
  });

  it("computes the order total from line items", () => {
    const product = ProductService.getProducts(1)[0];
    const customer = db.customers.find((c) => c.branchId === 1)!;

    const order = OrderService.createOrder(
      {
        branchId: 1,
        customerId: customer.id,
        items: [{ productId: product.id, name: product.name, price: product.price, qty: 3 }],
        paymentMethod: "card",
        channel: "online",
      },
      actor
    );

    expect(order.total).toBe(product.price * 3);
  });
});

describe("OrderService.updateOrderStatus", () => {
  it("restocks every line item exactly once when an order transitions to Returned", () => {
    const product = ProductService.getProducts(1)[0];
    const customer = db.customers.find((c) => c.branchId === 1)!;

    const order = OrderService.createOrder(
      {
        branchId: 1,
        customerId: customer.id,
        items: [{ productId: product.id, name: product.name, price: product.price, qty: 2 }],
        paymentMethod: "cash",
        channel: "online",
      },
      actor
    );
    const stockAfterOrder = ProductService.getProduct(product.id)!.stock;

    OrderService.updateOrderStatus(order.id, "Returned", actor);
    expect(ProductService.getProduct(product.id)!.stock).toBe(stockAfterOrder + 2);

    // A second transition into "Returned" must not double-restock.
    OrderService.updateOrderStatus(order.id, "Returned", actor);
    expect(ProductService.getProduct(product.id)!.stock).toBe(stockAfterOrder + 2);
  });
});
