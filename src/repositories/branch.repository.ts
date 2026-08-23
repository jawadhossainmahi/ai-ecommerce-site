import { supabase } from "@/lib/supabase-client";
import type { IBranchRepository } from "@/lib/contracts";
import type { Branch } from "@/lib/types";

function fromDb(row: any): Branch {
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    status: row.status,
    address: row.address,
    phone: row.phone,
    createdAt: row.created_at,
  };
}

export const BranchRepository: IBranchRepository = {
  async findAll() {
    const { data, error } = await supabase.from("branches").select("*").order("id");
    if (error) throw error;
    return data.map(fromDb);
  },
  async findById(id) {
    const { data, error } = await supabase.from("branches").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? fromDb(data) : undefined;
  },
  async create(data) {
    const { data: row, error } = await supabase
      .from("branches")
      .insert({ name: data.name, code: data.code, status: data.status, address: data.address, phone: data.phone })
      .select()
      .single();
    if (error) throw error;
    return fromDb(row);
  },
  async update(id, data) {
    const patch: Record<string, unknown> = {};
    if (data.name !== undefined) patch.name = data.name;
    if (data.code !== undefined) patch.code = data.code;
    if (data.status !== undefined) patch.status = data.status;
    if (data.address !== undefined) patch.address = data.address;
    if (data.phone !== undefined) patch.phone = data.phone;
    const { data: row, error } = await supabase.from("branches").update(patch).eq("id", id).select().maybeSingle();
    if (error) throw error;
    return row ? fromDb(row) : undefined;
  },
};
