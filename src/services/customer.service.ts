import { CustomerRepository } from "@/repositories/customer.repository";
import type { Customer } from "@/lib/types";

export const CustomerService = {
  getCustomers(branchId?: number): Customer[] {
    return CustomerRepository.findAll(branchId);
  },
  getCustomer(id: number): Customer | undefined {
    return CustomerRepository.findById(id);
  },
  createCustomer(data: Omit<Customer, "id" | "createdAt">): Customer {
    return CustomerRepository.create(data);
  },
};
