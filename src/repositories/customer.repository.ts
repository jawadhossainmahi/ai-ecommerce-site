import { db } from "@/lib/db";
import type { ICustomerRepository } from "@/lib/contracts";
import type { Customer } from "@/lib/types";

export const CustomerRepository: ICustomerRepository = {
  findAll(branchId) {
    return branchId ? db.customers.filter((c) => c.branchId === branchId) : [...db.customers];
  },
  findById(id) {
    return db.customers.find((c) => c.id === id);
  },
  create(data) {
    const customer: Customer = {
      ...data,
      id: db.nextId(db.customers),
      createdAt: new Date().toISOString(),
    };
    db.customers.push(customer);
    db.save();
    return customer;
  },
  update(id, data) {
    const customer = db.customers.find((c) => c.id === id);
    if (!customer) return undefined;
    Object.assign(customer, data);
    db.save();
    return customer;
  },
};
