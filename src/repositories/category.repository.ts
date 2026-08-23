import { supabase } from "@/lib/supabase-client";
import type { ICategoryRepository } from "@/lib/contracts";
import type { Category } from "@/lib/types";

function fromDb(row: any): Category {
  return {
    id: row.id,
    branchId: row.branch_id,
    name: row.name,
    parentId: row.parent_id,
  };
}

export const CategoryRepository: ICategoryRepository = {
  async findAll(branchId) {
    let query = supabase.from("categories").select("*").order("id");
    if (branchId) query = query.eq("branch_id", branchId);
    const { data, error } = await query;
    if (error) throw error;
    return data.map(fromDb);
  },
  async create(data) {
    const { data: row, error } = await supabase
      .from("categories")
      .insert({ branch_id: data.branchId, name: data.name, parent_id: data.parentId })
      .select()
      .single();
    if (error) throw error;
    return fromDb(row);
  },
};
