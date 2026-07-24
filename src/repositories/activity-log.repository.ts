import { db } from "@/lib/db";
import type { IActivityLogRepository } from "@/lib/contracts";
import type { ActivityLog } from "@/lib/types";

export const ActivityLogRepository: IActivityLogRepository = {
  findAll(branchId) {
    const logs = branchId ? db.activityLogs.filter((l) => l.branchId === branchId) : db.activityLogs;
    return [...logs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },
  log(entry) {
    const record: ActivityLog = {
      ...entry,
      id: db.nextId(db.activityLogs),
      timestamp: new Date().toISOString(),
    };
    db.activityLogs.push(record);
    db.save();
    return record;
  },
};
