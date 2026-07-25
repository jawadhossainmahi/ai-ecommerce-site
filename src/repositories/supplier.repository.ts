import { db } from "@/lib/db";
import type { ISupplierRepository } from "@/lib/contracts";
import type { Supplier } from "@/lib/types";

export const SupplierRepository: ISupplierRepository = {
  findAll(branchId) {
    return branchId ? db.suppliers.filter((s) => s.branchId === branchId) : [...db.suppliers];
  },
  create(data) {
    const supplier: Supplier = { ...data, id: db.nextId(db.suppliers) };
    db.suppliers.push(supplier);
    db.save();
    return supplier;
  },
};
