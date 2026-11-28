import { apiRequest } from "./api";
import type { Report, ReportStatus } from "./reports";

interface UserSummary {
  id: string;
  name: string;
  email: string;
}

export interface AdminReport extends Report {
  reporter: UserSummary;
  targetUser: (UserSummary & { isSuspended: boolean }) | null;
  targetBook: { id: string; title: string; author: string } | null;
  loan: {
    id: string;
    status: string;
    dueDate: string | null;
    book: { title: string };
    borrower: UserSummary;
    lender: UserSummary;
  } | null;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  location: string | null;
  ratingAvg: number | null;
  isSuspended: boolean;
  createdAt: string;
  _count: { reportsReceived: number; books: number };
}

export interface AuditLog {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  createdAt: string;
  actor: { id: string; name: string } | null;
}

export async function getReports(
  status?: ReportStatus
): Promise<AdminReport[]> {
  const query = status ? `?status=${status}` : "";
  const response = await apiRequest<{ reports: AdminReport[] }>(
    `/api/admin/reports${query}`
  );
  return response.reports;
}

export async function resolveReport(id: string): Promise<void> {
  await apiRequest(`/api/admin/reports/${encodeURIComponent(id)}/resolve`, {
    method: "PATCH",
  });
}

export async function getUsers(): Promise<AdminUser[]> {
  const response = await apiRequest<{ users: AdminUser[] }>(
    "/api/admin/users"
  );
  return response.users;
}

export async function setUserSuspended(
  id: string,
  suspended: boolean
): Promise<void> {
  await apiRequest(`/api/admin/users/${encodeURIComponent(id)}/suspend`, {
    method: "PATCH",
    body: JSON.stringify({ suspended }),
  });
}

export async function getAuditLogs(): Promise<AuditLog[]> {
  const response = await apiRequest<{ logs: AuditLog[] }>(
    "/api/admin/audit-logs"
  );
  return response.logs;
}

export async function runReminders(): Promise<number> {
  const response = await apiRequest<{ sent: number }>(
    "/api/admin/reminders/run",
    { method: "POST" }
  );
  return response.sent;
}
