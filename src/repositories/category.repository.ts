import { db } from "@/lib/db";
import type { ICategoryRepository } from "@/lib/contracts";
import type { Category } from "@/lib/types";

export const CategoryRepository: ICategoryRepository = {
  findAll(branchId) {
    return branchId ? db.categories.filter((c) => c.branchId === branchId) : [...db.categories];
  },
  create(data) {
    const category: Category = { ...data, id: db.nextId(db.categories) };
    db.categories.push(category);
    db.save();
    return category;
  },
};
