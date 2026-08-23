import { TransferRepository } from "@/repositories/transfer.repository";
import { ProductRepository } from "@/repositories/product.repository";
import { ActivityLogService } from "@/services/activity-log.service";
import type { InventoryTransfer, Session } from "@/lib/types";

export const TransferService = {
  getTransfers(branchId?: number): Promise<InventoryTransfer[]> {
    return TransferRepository.findAll(branchId);
  },
  async createTransfer(
    input: { fromBranchId: number; toBranchId: number; productId: number; productName: string; qty: number },
    actor: Session
  ): Promise<InventoryTransfer> {
    const transfer = await TransferRepository.create({ ...input, status: "pending", requestedBy: actor.id });
    await ActivityLogService.log(actor, "requested inventory transfer", "transfer", transfer.id);
    return transfer;
  },
  async completeTransfer(transfer: InventoryTransfer, actor: Session): Promise<InventoryTransfer | undefined> {
    await ProductRepository.adjustStock(transfer.productId, -transfer.qty);
    const updated = await TransferRepository.updateStatus(transfer.id, "completed");
    await ActivityLogService.log(actor, "completed inventory transfer", "transfer", transfer.id);
    return updated;
  },
  async cancelTransfer(id: number, actor: Session): Promise<InventoryTransfer | undefined> {
    const updated = await TransferRepository.updateStatus(id, "cancelled");
    await ActivityLogService.log(actor, "cancelled inventory transfer", "transfer", id);
    return updated;
  },
};
