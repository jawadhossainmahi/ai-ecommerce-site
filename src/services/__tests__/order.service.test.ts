import { describe, it, expect } from "vitest";
import { OrderService } from "@/services/order.service";
import { ProductService } from "@/services/product.service";
import { CustomerService } from "@/services/customer.service";
import { supabase } from "@/lib/supabase-client";
import type { Session } from "@/lib/types";

const actor: Session = {
  id: 1,
  name: "Super Admin",
  email: "super@demo.com",
  role: "super_admin",
  branchId: null,
};

async function deleteOrder(id: number) {
  await supabase.from("orders").delete().eq("id", id);
}

describe("OrderService branch scoping", () => {
  it("scopes getOrders to a single branch when a branchId is given", async () => {
    const branch1 = await OrderService.getOrders(1);
    expect(branch1.length).toBeGreaterThan(0);
    expect(branch1.every((o) => o.branchId === 1)).toBe(true);
  });

  it("does not leak another branch's orders into a scoped query", async () => {
    const branch1 = await OrderService.getOrders(1);
    const branch2 = await OrderService.getOrders(2);
    const branch1Ids = new Set(branch1.map((o) => o.id));
    expect(branch2.some((o) => branch1Ids.has(o.id))).toBe(false);
  });
});

describe("OrderService.createOrder", () => {
  it("decrements product stock for every line item", async () => {
    const [product] = await ProductService.getProducts(1);
    const startingStock = product.stock;
    const [customer] = await CustomerService.getCustomers(1);

    const order = await OrderService.createOrder(
      {
        branchId: 1,
        customerId: customer.id,
        items: [{ productId: product.id, name: product.name, price: product.price, qty: 2 }],
        paymentMethod: "cash",
        channel: "online",
      },
      actor
    );

    try {
      const updated = await ProductService.getProduct(product.id);
      expect(updated?.stock).toBe(startingStock - 2);
    } finally {
      await ProductService.adjustStock(product.id, 2, actor);
      await deleteOrder(order.id);
    }
  });

  it("computes the order total from line items", async () => {
    const [product] = await ProductService.getProducts(1);
    const [customer] = await CustomerService.getCustomers(1);

    const order = await OrderService.createOrder(
      {
        branchId: 1,
        customerId: customer.id,
        items: [{ productId: product.id, name: product.name, price: product.price, qty: 3 }],
        paymentMethod: "card",
        channel: "online",
      },
      actor
    );

    try {
      expect(order.total).toBe(product.price * 3);
    } finally {
      await ProductService.adjustStock(product.id, 3, actor);
      await deleteOrder(order.id);
    }
  });
});

describe("OrderService.updateOrderStatus", () => {
  it("restocks every line item exactly once when an order transitions to Returned", async () => {
    const [product] = await ProductService.getProducts(1);
    const [customer] = await CustomerService.getCustomers(1);

    const order = await OrderService.createOrder(
      {
        branchId: 1,
        customerId: customer.id,
        items: [{ productId: product.id, name: product.name, price: product.price, qty: 2 }],
        paymentMethod: "cash",
        channel: "online",
      },
      actor
    );

    try {
      const stockAfterOrder = (await ProductService.getProduct(product.id))!.stock;

      await OrderService.updateOrderStatus(order.id, "Returned", actor);
      expect((await ProductService.getProduct(product.id))!.stock).toBe(stockAfterOrder + 2);

      // A second transition into "Returned" must not double-restock.
      await OrderService.updateOrderStatus(order.id, "Returned", actor);
      expect((await ProductService.getProduct(product.id))!.stock).toBe(stockAfterOrder + 2);
    } finally {
      // Order was already returned, so stock is back at its starting level — no adjustStock needed.
      await deleteOrder(order.id);
    }
  });
});
