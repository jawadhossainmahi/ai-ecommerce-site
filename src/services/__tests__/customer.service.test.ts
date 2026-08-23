import { describe, it, expect } from "vitest";
import { CustomerService } from "@/services/customer.service";
import { supabase } from "@/lib/supabase-client";

describe("CustomerService branch scoping", () => {
  it("scopes getCustomers to a single branch when a branchId is given", async () => {
    const branch1 = await CustomerService.getCustomers(1);
    expect(branch1.length).toBeGreaterThan(0);
    expect(branch1.every((c) => c.branchId === 1)).toBe(true);
  });

  it("does not leak another branch's customers into a scoped query", async () => {
    const branch1Ids = new Set((await CustomerService.getCustomers(1)).map((c) => c.id));
    const branch2 = await CustomerService.getCustomers(2);
    expect(branch2.some((c) => branch1Ids.has(c.id))).toBe(false);
  });

  it("creates a customer that then shows up in an unfiltered query", async () => {
    const before = await CustomerService.getCustomers();
    const created = await CustomerService.createCustomer({
      branchId: 1,
      name: "Test Customer",
      email: "test.customer@demo.com",
      phone: "+880-0000-000000",
      addresses: ["123 Test St"],
    });
    try {
      const after = await CustomerService.getCustomers();
      expect(after.length).toBe(before.length + 1);
      expect(after.some((c) => c.id === created.id)).toBe(true);
    } finally {
      // ICustomerRepository has no delete — clean up directly so repeated
      // test runs against the live database don't accumulate junk rows.
      await supabase.from("customers").delete().eq("id", created.id);
    }
  });
});
