import { SupplierRepository } from "@/repositories/supplier.repository";
import type { Supplier } from "@/lib/types";

export const SupplierService = {
  getSuppliers(branchId?: number): Promise<Supplier[]> {
    return SupplierRepository.findAll(branchId);
  },
  createSupplier(data: Omit<Supplier, "id">): Promise<Supplier> {
    return SupplierRepository.create(data);
  },
};
