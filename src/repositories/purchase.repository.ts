import { supabase } from "@/lib/supabase-client";
import type { IPurchaseRepository } from "@/lib/contracts";
import type { Purchase } from "@/lib/types";

function fromDb(row: any): Purchase {
  return {
    id: row.id,
    branchId: row.branch_id,
    supplierId: row.supplier_id,
    items: row.items,
    status: row.status,
    total: Number(row.total),
    createdAt: row.created_at,
  };
}

export const PurchaseRepository: IPurchaseRepository = {
  async findAll(branchId) {
    let query = supabase.from("purchases").select("*").order("created_at", { ascending: false });
    if (branchId) query = query.eq("branch_id", branchId);
    const { data, error } = await query;
    if (error) throw error;
    return data.map(fromDb);
  },
  async create(data) {
    const { data: row, error } = await supabase
      .from("purchases")
      .insert({
        branch_id: data.branchId,
        supplier_id: data.supplierId,
        items: data.items,
        status: data.status,
        total: data.total,
      })
      .select()
      .single();
    if (error) throw error;
    return fromDb(row);
  },
  async updateStatus(id, status) {
    const { data: row, error } = await supabase.from("purchases").update({ status }).eq("id", id).select().maybeSingle();
    if (error) throw error;
    return row ? fromDb(row) : undefined;
  },
};
