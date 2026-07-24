import { BranchRepository } from "@/repositories/branch.repository";
import type { Branch } from "@/lib/types";

export const BranchService = {
  getBranches(): Branch[] {
    return BranchRepository.findAll();
  },
  getBranch(id: number): Branch | undefined {
    return BranchRepository.findById(id);
  },
  createBranch(data: Omit<Branch, "id" | "createdAt">): Branch {
    return BranchRepository.create(data);
  },
  updateBranch(id: number, data: Partial<Branch>): Branch | undefined {
    return BranchRepository.update(id, data);
  },
};
