import { supabase } from "@/lib/supabase-client";
import type { IStaffRepository } from "@/lib/contracts";
import type { Staff } from "@/lib/types";

function fromDb(row: any): Staff {
  return {
    id: row.id,
    userId: row.user_id,
    branchId: row.branch_id,
    position: row.position,
    shift: row.shift,
    status: row.status,
  };
}

export const StaffRepository: IStaffRepository = {
  async findAll(branchId) {
    let query = supabase.from("staff").select("*").order("id");
    if (branchId) query = query.eq("branch_id", branchId);
    const { data, error } = await query;
    if (error) throw error;
    return data.map(fromDb);
  },
  async create(data) {
    const { data: row, error } = await supabase
      .from("staff")
      .insert({
        user_id: data.userId,
        branch_id: data.branchId,
        position: data.position,
        shift: data.shift,
        status: data.status,
      })
      .select()
      .single();
    if (error) throw error;
    return fromDb(row);
  },
  async update(id, data) {
    const patch: Record<string, unknown> = {};
    if (data.position !== undefined) patch.position = data.position;
    if (data.shift !== undefined) patch.shift = data.shift;
    if (data.status !== undefined) patch.status = data.status;
    if (data.branchId !== undefined) patch.branch_id = data.branchId;
    if (data.userId !== undefined) patch.user_id = data.userId;
    const { data: row, error } = await supabase.from("staff").update(patch).eq("id", id).select().maybeSingle();
    if (error) throw error;
    return row ? fromDb(row) : undefined;
  },
};
