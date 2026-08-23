import { CustomerRepository } from "@/repositories/customer.repository";
import type { Customer } from "@/lib/types";

export const CustomerService = {
  getCustomers(branchId?: number): Promise<Customer[]> {
    return CustomerRepository.findAll(branchId);
  },
  getCustomer(id: number): Promise<Customer | undefined> {
    return CustomerRepository.findById(id);
  },
  createCustomer(data: Omit<Customer, "id" | "createdAt">): Promise<Customer> {
    return CustomerRepository.create(data);
  },
  updateCustomer(id: number, data: Partial<Customer>): Promise<Customer | undefined> {
    return CustomerRepository.update(id, data);
  },
};
