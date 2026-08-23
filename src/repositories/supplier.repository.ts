import { supabase } from "@/lib/supabase-client";
import type { ISupplierRepository } from "@/lib/contracts";
import type { Supplier } from "@/lib/types";

function fromDb(row: any): Supplier {
  return {
    id: row.id,
    branchId: row.branch_id,
    name: row.name,
    contact: row.contact,
    email: row.email,
  };
}

export const SupplierRepository: ISupplierRepository = {
  async findAll(branchId) {
    let query = supabase.from("suppliers").select("*").order("id");
    if (branchId) query = query.eq("branch_id", branchId);
    const { data, error } = await query;
    if (error) throw error;
    return data.map(fromDb);
  },
  async create(data) {
    const { data: row, error } = await supabase
      .from("suppliers")
      .insert({ branch_id: data.branchId, name: data.name, contact: data.contact, email: data.email })
      .select()
      .single();
    if (error) throw error;
    return fromDb(row);
  },
};
