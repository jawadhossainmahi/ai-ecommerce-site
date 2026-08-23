import { supabase } from "@/lib/supabase-client";
import type { IAssistantReportRepository } from "@/lib/contracts";
import type { AssistantReport } from "@/lib/types";

function fromDb(row: any): AssistantReport {
  return {
    id: row.id,
    branchId: row.branch_id,
    productQuery: row.product_query,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    status: row.status,
    createdAt: row.created_at,
  };
}

export const AssistantReportRepository: IAssistantReportRepository = {
  async findAll(branchId) {
    let query = supabase.from("assistant_reports").select("*").order("created_at", { ascending: false });
    if (branchId) query = query.eq("branch_id", branchId);
    const { data, error } = await query;
    if (error) throw error;
    return data.map(fromDb);
  },
  async create(data) {
    const { data: row, error } = await supabase
      .from("assistant_reports")
      .insert({
        branch_id: data.branchId,
        product_query: data.productQuery,
        customer_name: data.customerName,
        customer_email: data.customerEmail,
        status: "open",
      })
      .select()
      .single();
    if (error) throw error;
    return fromDb(row);
  },
  async resolve(id) {
    const { data: row, error } = await supabase
      .from("assistant_reports")
      .update({ status: "resolved" })
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return row ? fromDb(row) : undefined;
  },
};
