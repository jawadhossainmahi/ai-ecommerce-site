import { supabase } from "@/lib/supabase-client";
import type { ICustomerRepository } from "@/lib/contracts";
import type { Customer } from "@/lib/types";

function fromDb(row: any): Customer {
  return {
    id: row.id,
    branchId: row.branch_id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    addresses: row.addresses ?? [],
    createdAt: row.created_at,
  };
}

export const CustomerRepository: ICustomerRepository = {
  async findAll(branchId) {
    let query = supabase.from("customers").select("*").order("id");
    if (branchId) query = query.eq("branch_id", branchId);
    const { data, error } = await query;
    if (error) throw error;
    return data.map(fromDb);
  },
  async findById(id) {
    const { data, error } = await supabase.from("customers").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? fromDb(data) : undefined;
  },
  async create(data) {
    const { data: row, error } = await supabase
      .from("customers")
      .insert({
        branch_id: data.branchId,
        name: data.name,
        email: data.email,
        phone: data.phone,
        addresses: data.addresses,
      })
      .select()
      .single();
    if (error) throw error;
    return fromDb(row);
  },
  async update(id, data) {
    const patch: Record<string, unknown> = {};
    if (data.name !== undefined) patch.name = data.name;
    if (data.email !== undefined) patch.email = data.email;
    if (data.phone !== undefined) patch.phone = data.phone;
    if (data.addresses !== undefined) patch.addresses = data.addresses;
    const { data: row, error } = await supabase.from("customers").update(patch).eq("id", id).select().maybeSingle();
    if (error) throw error;
    return row ? fromDb(row) : undefined;
  },
};
