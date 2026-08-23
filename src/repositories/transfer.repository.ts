import { supabase } from "@/lib/supabase-client";
import type { ITransferRepository } from "@/lib/contracts";
import type { InventoryTransfer } from "@/lib/types";

function fromDb(row: any): InventoryTransfer {
  return {
    id: row.id,
    fromBranchId: row.from_branch_id,
    toBranchId: row.to_branch_id,
    productId: row.product_id,
    productName: row.product_name,
    qty: row.qty,
    status: row.status,
    requestedBy: row.requested_by,
    createdAt: row.created_at,
  };
}

export const TransferRepository: ITransferRepository = {
  async findAll(branchId) {
    let query = supabase.from("inventory_transfers").select("*").order("created_at", { ascending: false });
    if (branchId) query = query.or(`from_branch_id.eq.${branchId},to_branch_id.eq.${branchId}`);
    const { data, error } = await query;
    if (error) throw error;
    return data.map(fromDb);
  },
  async create(data) {
    const { data: row, error } = await supabase
      .from("inventory_transfers")
      .insert({
        from_branch_id: data.fromBranchId,
        to_branch_id: data.toBranchId,
        product_id: data.productId,
        product_name: data.productName,
        qty: data.qty,
        status: data.status,
        requested_by: data.requestedBy,
      })
      .select()
      .single();
    if (error) throw error;
    return fromDb(row);
  },
  async updateStatus(id, status) {
    const { data: row, error } = await supabase
      .from("inventory_transfers")
      .update({ status })
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return row ? fromDb(row) : undefined;
  },
};
