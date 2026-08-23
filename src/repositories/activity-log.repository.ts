import { supabase } from "@/lib/supabase-client";
import type { IActivityLogRepository } from "@/lib/contracts";
import type { ActivityLog } from "@/lib/types";

function fromDb(row: any): ActivityLog {
  return {
    id: row.id,
    branchId: row.branch_id,
    userId: row.user_id,
    userName: row.user_name,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    timestamp: row.timestamp,
  };
}

export const ActivityLogRepository: IActivityLogRepository = {
  async findAll(branchId) {
    let query = supabase.from("activity_logs").select("*").order("timestamp", { ascending: false });
    if (branchId) query = query.eq("branch_id", branchId);
    const { data, error } = await query;
    if (error) throw error;
    return data.map(fromDb);
  },
  async log(entry) {
    const { data: row, error } = await supabase
      .from("activity_logs")
      .insert({
        branch_id: entry.branchId,
        user_id: entry.userId,
        user_name: entry.userName,
        action: entry.action,
        target_type: entry.targetType,
        target_id: entry.targetId,
      })
      .select()
      .single();
    if (error) throw error;
    return fromDb(row);
  },
};
