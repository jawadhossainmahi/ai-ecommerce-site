import { PurchaseRepository } from "@/repositories/purchase.repository";
import { ProductRepository } from "@/repositories/product.repository";
import { ActivityLogService } from "@/services/activity-log.service";
import type { Purchase, PurchaseItem, Session } from "@/lib/types";

export const PurchaseService = {
  getPurchases(branchId?: number): Promise<Purchase[]> {
    return PurchaseRepository.findAll(branchId);
  },
  async createPurchase(
    input: { branchId: number; supplierId: number; items: PurchaseItem[] },
    actor: Session
  ): Promise<Purchase> {
    const total = input.items.reduce((sum, item) => sum + item.cost * item.qty, 0);
    const purchase = await PurchaseRepository.create({
      branchId: input.branchId,
      supplierId: input.supplierId,
      items: input.items,
      status: "pending",
      total,
    });
    await ActivityLogService.log(actor, "created purchase order", "purchase", purchase.id);
    return purchase;
  },
  async receivePurchase(purchase: Purchase, actor: Session): Promise<void> {
    for (const item of purchase.items) {
      await ProductRepository.adjustStock(item.productId, item.qty);
    }
    await PurchaseRepository.updateStatus(purchase.id, "received");
    await ActivityLogService.log(actor, "received purchase order", "purchase", purchase.id);
  },
};
