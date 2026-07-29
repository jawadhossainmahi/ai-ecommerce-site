import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { CustomerService } from "@/services/customer.service";

beforeEach(() => {
  db.reset();
});

describe("CustomerService branch scoping", () => {
  it("scopes getCustomers to a single branch when a branchId is given", () => {
    const branch1 = CustomerService.getCustomers(1);
    expect(branch1.length).toBeGreaterThan(0);
    expect(branch1.every((c) => c.branchId === 1)).toBe(true);
  });

  it("does not leak another branch's customers into a scoped query", () => {
    const branch1Ids = new Set(CustomerService.getCustomers(1).map((c) => c.id));
    const branch2 = CustomerService.getCustomers(2);
    expect(branch2.some((c) => branch1Ids.has(c.id))).toBe(false);
  });

  it("returns a fresh array reference on the unfiltered query after a mutation", () => {
    const before = CustomerService.getCustomers();
    CustomerService.createCustomer({
      branchId: 1,
      name: "Test Customer",
      email: "test.customer@demo.com",
      phone: "+880-0000-000000",
      addresses: ["123 Test St"],
    });
    const after = CustomerService.getCustomers();
    expect(after).not.toBe(before);
    expect(after.length).toBe(before.length + 1);
  });
});
