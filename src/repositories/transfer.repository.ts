import { db } from "@/lib/db";
import type { ITransferRepository } from "@/lib/contracts";
import type { InventoryTransfer } from "@/lib/types";

export const TransferRepository: ITransferRepository = {
  findAll(branchId) {
    if (!branchId) return [...db.transfers];
    return db.transfers.filter((t) => t.fromBranchId === branchId || t.toBranchId === branchId);
  },
  create(data) {
    const transfer: InventoryTransfer = {
      ...data,
      id: db.nextId(db.transfers),
      createdAt: new Date().toISOString(),
    };
    db.transfers.push(transfer);
    db.save();
    return transfer;
  },
  updateStatus(id, status) {
    const transfer = db.transfers.find((t) => t.id === id);
    if (!transfer) return undefined;
    transfer.status = status;
    db.save();
    return transfer;
  },
};
