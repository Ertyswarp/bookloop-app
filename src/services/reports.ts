import { apiRequest } from "./api";

export type ReportStatus = "OPEN" | "RESOLVED";

export interface Report {
  id: string;
  reporterId: string;
  targetUserId: string | null;
  targetBookId: string | null;
  loanId: string | null;
  reason: string;
  status: ReportStatus;
  createdAt: string;
  resolvedAt: string | null;
}

export interface CreateReportInput {
  targetUserId?: string;
  targetBookId?: string;
  loanId?: string;
  reason: string;
}

export async function createReport(
  input: CreateReportInput
): Promise<Report> {
  const response = await apiRequest<{ report: Report }>("/api/reports", {
    method: "POST",
    body: JSON.stringify(input),
  });

  return response.report;
}
