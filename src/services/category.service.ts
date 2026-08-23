import { CategoryRepository } from "@/repositories/category.repository";
import type { Category } from "@/lib/types";

export const CategoryService = {
  getCategories(branchId?: number): Promise<Category[]> {
    return CategoryRepository.findAll(branchId);
  },
  createCategory(data: Omit<Category, "id">): Promise<Category> {
    return CategoryRepository.create(data);
  },
};
