import { TransferRepository } from "@/repositories/transfer.repository";
import { ProductRepository } from "@/repositories/product.repository";
import { ActivityLogService } from "@/services/activity-log.service";
import type { InventoryTransfer, Session } from "@/lib/types";

export const TransferService = {
  getTransfers(branchId?: number): InventoryTransfer[] {
    return TransferRepository.findAll(branchId);
  },
  createTransfer(
    input: { fromBranchId: number; toBranchId: number; productId: number; productName: string; qty: number },
    actor: Session
  ): InventoryTransfer {
    const transfer = TransferRepository.create({ ...input, status: "pending", requestedBy: actor.id });
    ActivityLogService.log(actor, "requested inventory transfer", "transfer", transfer.id);
    return transfer;
  },
  completeTransfer(transfer: InventoryTransfer, actor: Session): InventoryTransfer | undefined {
    ProductRepository.adjustStock(transfer.productId, -transfer.qty);
    const updated = TransferRepository.updateStatus(transfer.id, "completed");
    ActivityLogService.log(actor, "completed inventory transfer", "transfer", transfer.id);
    return updated;
  },
  cancelTransfer(id: number, actor: Session): InventoryTransfer | undefined {
    const updated = TransferRepository.updateStatus(id, "cancelled");
    ActivityLogService.log(actor, "cancelled inventory transfer", "transfer", id);
    return updated;
  },
};
