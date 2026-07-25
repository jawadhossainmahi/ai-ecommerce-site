import { db } from "@/lib/db";
import type { IBranchRepository } from "@/lib/contracts";
import type { Branch } from "@/lib/types";

export const BranchRepository: IBranchRepository = {
  findAll() {
    return [...db.branches];
  },
  findById(id) {
    return db.branches.find((b) => b.id === id);
  },
  create(data) {
    const branch: Branch = {
      ...data,
      id: db.nextId(db.branches),
      createdAt: new Date().toISOString(),
    };
    db.branches.push(branch);
    db.save();
    return branch;
  },
  update(id, data) {
    const branch = db.branches.find((b) => b.id === id);
    if (!branch) return undefined;
    Object.assign(branch, data);
    db.save();
    return branch;
  },
};
