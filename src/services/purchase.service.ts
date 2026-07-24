import { PurchaseRepository } from "@/repositories/purchase.repository";
import { ProductRepository } from "@/repositories/product.repository";
import { ActivityLogService } from "@/services/activity-log.service";
import type { Purchase, PurchaseItem, Session } from "@/lib/types";

export const PurchaseService = {
  getPurchases(branchId?: number): Purchase[] {
    return PurchaseRepository.findAll(branchId);
  },
  createPurchase(
    input: { branchId: number; supplierId: number; items: PurchaseItem[] },
    actor: Session
  ): Purchase {
    const total = input.items.reduce((sum, item) => sum + item.cost * item.qty, 0);
    const purchase = PurchaseRepository.create({
      branchId: input.branchId,
      supplierId: input.supplierId,
      items: input.items,
      status: "pending",
      total,
    });
    ActivityLogService.log(actor, "created purchase order", "purchase", purchase.id);
    return purchase;
  },
  receivePurchase(purchase: Purchase, actor: Session): void {
    for (const item of purchase.items) {
      ProductRepository.adjustStock(item.productId, item.qty);
    }
    PurchaseRepository.updateStatus(purchase.id, "received");
    ActivityLogService.log(actor, "received purchase order", "purchase", purchase.id);
  },
};
