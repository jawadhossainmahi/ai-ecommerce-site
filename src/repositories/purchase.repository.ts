import { db } from "@/lib/db";
import type { IPurchaseRepository } from "@/lib/contracts";
import type { Purchase } from "@/lib/types";

export const PurchaseRepository: IPurchaseRepository = {
  findAll(branchId) {
    return branchId ? db.purchases.filter((p) => p.branchId === branchId) : [...db.purchases];
  },
  create(data) {
    const purchase: Purchase = {
      ...data,
      id: db.nextId(db.purchases),
      createdAt: new Date().toISOString(),
    };
    db.purchases.push(purchase);
    db.save();
    return purchase;
  },
  updateStatus(id, status) {
    const purchase = db.purchases.find((p) => p.id === id);
    if (!purchase) return undefined;
    purchase.status = status;
    db.save();
    return purchase;
  },
};
