import { db } from "@/lib/db";
import type { IAssistantReportRepository } from "@/lib/contracts";
import type { AssistantReport } from "@/lib/types";

export const AssistantReportRepository: IAssistantReportRepository = {
  findAll(branchId) {
    return branchId ? db.assistantReports.filter((r) => r.branchId === branchId) : [...db.assistantReports];
  },
  create(data) {
    const report: AssistantReport = {
      ...data,
      id: db.nextId(db.assistantReports),
      status: "open",
      createdAt: new Date().toISOString(),
    };
    db.assistantReports.push(report);
    db.save();
    return report;
  },
  resolve(id) {
    const report = db.assistantReports.find((r) => r.id === id);
    if (!report) return undefined;
    report.status = "resolved";
    db.save();
    return report;
  },
};
