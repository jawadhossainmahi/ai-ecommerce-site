import { BranchRepository } from "@/repositories/branch.repository";
import type { Branch } from "@/lib/types";

export const BranchService = {
  getBranches(): Promise<Branch[]> {
    return BranchRepository.findAll();
  },
  getBranch(id: number): Promise<Branch | undefined> {
    return BranchRepository.findById(id);
  },
  createBranch(data: Omit<Branch, "id" | "createdAt">): Promise<Branch> {
    return BranchRepository.create(data);
  },
  updateBranch(id: number, data: Partial<Branch>): Promise<Branch | undefined> {
    return BranchRepository.update(id, data);
  },
};
