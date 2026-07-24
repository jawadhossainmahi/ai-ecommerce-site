import { SupplierRepository } from "@/repositories/supplier.repository";
import type { Supplier } from "@/lib/types";

export const SupplierService = {
  getSuppliers(branchId?: number): Supplier[] {
    return SupplierRepository.findAll(branchId);
  },
  createSupplier(data: Omit<Supplier, "id">): Supplier {
    return SupplierRepository.create(data);
  },
};
