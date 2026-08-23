import { AssistantReportRepository } from "@/repositories/assistant-report.repository";
import type { AssistantReport } from "@/lib/types";

export const AssistantReportService = {
  getReports(branchId?: number): Promise<AssistantReport[]> {
    return AssistantReportRepository.findAll(branchId);
  },
  createReport(data: Omit<AssistantReport, "id" | "createdAt" | "status">): Promise<AssistantReport> {
    return AssistantReportRepository.create(data);
  },
  resolveReport(id: number): Promise<AssistantReport | undefined> {
    return AssistantReportRepository.resolve(id);
  },
};
