import { db } from "@/lib/db";
import type { IOrderRepository } from "@/lib/contracts";
import type { Order } from "@/lib/types";

export const OrderRepository: IOrderRepository = {
  findAll(branchId) {
    return branchId ? db.orders.filter((o) => o.branchId === branchId) : [...db.orders];
  },
  findById(id) {
    return db.orders.find((o) => o.id === id);
  },
  findByCustomer(customerId) {
    return db.orders.filter((o) => o.customerId === customerId);
  },
  create(data) {
    const order: Order = {
      ...data,
      id: db.nextId(db.orders),
      createdAt: new Date().toISOString(),
    };
    db.orders.push(order);
    db.save();
    return order;
  },
  updateStatus(id, status) {
    const order = db.orders.find((o) => o.id === id);
    if (!order) return undefined;
    order.status = status;
    db.save();
    return order;
  },
};
