import { ActivityLogRepository } from "@/repositories/activity-log.repository";
import type { ActivityLog, Session } from "@/lib/types";

export const ActivityLogService = {
  getLogs(branchId?: number): Promise<ActivityLog[]> {
    return ActivityLogRepository.findAll(branchId);
  },
  log(actor: Session, action: string, targetType: string, targetId: number | null): Promise<ActivityLog> {
    return ActivityLogRepository.log({
      branchId: actor.branchId,
      userId: actor.id,
      userName: actor.name,
      action,
      targetType,
      targetId,
    });
  },
};
