import { describe, it, expect } from "vitest";
import { canAccessBranch, canAccessRoute, effectiveBranchId } from "@/lib/permissions";
import type { Session } from "@/lib/types";

function session(overrides: Partial<Session>): Session {
  return {
    id: 1,
    name: "Test User",
    email: "test@demo.com",
    role: "branch_admin",
    branchId: 1,
    ...overrides,
  };
}

describe("canAccessBranch", () => {
  it("lets super_admin access any branch, including null/undefined", () => {
    const admin = session({ role: "super_admin", branchId: null });
    expect(canAccessBranch(admin, 1)).toBe(true);
    expect(canAccessBranch(admin, 2)).toBe(true);
    expect(canAccessBranch(admin, null)).toBe(true);
    expect(canAccessBranch(admin, undefined)).toBe(true);
  });

  it("confines a branch-scoped role to its own branchId", () => {
    const manager = session({ role: "manager", branchId: 1 });
    expect(canAccessBranch(manager, 1)).toBe(true);
    expect(canAccessBranch(manager, 2)).toBe(false);
  });

  it("denies a branch-scoped role when no target branch is given", () => {
    const cashier = session({ role: "cashier", branchId: 1 });
    expect(canAccessBranch(cashier, null)).toBe(false);
    expect(canAccessBranch(cashier, undefined)).toBe(false);
  });
});

describe("effectiveBranchId", () => {
  it("resolves super_admin's selection, with null/undefined meaning unscoped (all branches)", () => {
    const admin = session({ role: "super_admin", branchId: null });
    expect(effectiveBranchId(admin, 3)).toBe(3);
    expect(effectiveBranchId(admin, null)).toBeUndefined();
  });

  it("ignores the selected branch for non-super_admin roles and always pins to their own branchId", () => {
    const admin = session({ role: "branch_admin", branchId: 2 });
    expect(effectiveBranchId(admin, 99)).toBe(2);
    expect(effectiveBranchId(admin, null)).toBe(2);
  });
});

describe("canAccessRoute", () => {
  it("blocks customer role from every dashboard route by default", () => {
    expect(canAccessRoute("customer", "/dashboard/orders")).toBe(false);
    expect(canAccessRoute("customer", "/dashboard")).toBe(false);
  });

  it("allows unrestricted routes for any non-customer role", () => {
    expect(canAccessRoute("cashier", "/dashboard/orders")).toBe(true);
    expect(canAccessRoute("manager", "/dashboard/orders")).toBe(true);
  });

  it("enforces the explicit role allow-list for restricted routes", () => {
    expect(canAccessRoute("super_admin", "/dashboard/branches")).toBe(true);
    expect(canAccessRoute("branch_admin", "/dashboard/branches")).toBe(false);
    expect(canAccessRoute("cashier", "/dashboard/pos")).toBe(true);
    expect(canAccessRoute("manager", "/dashboard/pos")).toBe(false);
  });
});
