import { supabase } from "@/lib/supabase-client";
import type { IOrderRepository } from "@/lib/contracts";
import type { Order } from "@/lib/types";

function fromDb(row: any): Order {
  return {
    id: row.id,
    branchId: row.branch_id,
    customerId: row.customer_id,
    items: row.items,
    status: row.status,
    total: Number(row.total),
    paymentMethod: row.payment_method,
    channel: row.channel,
    createdAt: row.created_at,
  };
}

export const OrderRepository: IOrderRepository = {
  async findAll(branchId) {
    let query = supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (branchId) query = query.eq("branch_id", branchId);
    const { data, error } = await query;
    if (error) throw error;
    return data.map(fromDb);
  },
  async findById(id) {
    const { data, error } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? fromDb(data) : undefined;
  },
  async findByCustomer(customerId) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data.map(fromDb);
  },
  async create(data) {
    const { data: row, error } = await supabase
      .from("orders")
      .insert({
        branch_id: data.branchId,
        customer_id: data.customerId,
        items: data.items,
        status: data.status,
        total: data.total,
        payment_method: data.paymentMethod,
        channel: data.channel,
      })
      .select()
      .single();
    if (error) throw error;
    return fromDb(row);
  },
  async updateStatus(id, status) {
    const { data: row, error } = await supabase.from("orders").update({ status }).eq("id", id).select().maybeSingle();
    if (error) throw error;
    return row ? fromDb(row) : undefined;
  },
};
