import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import {
  getAuditLogs,
  getReports,
  getUsers,
  resolveReport,
  runReminders,
  setUserSuspended,
  type AdminReport,
  type AdminUser,
  type AuditLog,
} from "../services/admin";
import { getErrorMessage } from "../services/errorMessages";
import { useAuth } from "../context/useAuth";
import RatingBadge from "../components/RatingBadge";

type Tab = "reports" | "users" | "audit";

export default function AdminPage() {
  const { user: me } = useAuth();
  const [tab, setTab] = useState<Tab>("reports");
  const [showResolved, setShowResolved] = useState(false);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(
    () =>
      Promise.all([
        getReports(showResolved ? undefined : "OPEN"),
        getUsers(),
        getAuditLogs(),
      ])
        .then(([r, u, l]) => {
          setReports(r);
          setUsers(u);
          setLogs(l);
        })
        .catch((err: unknown) => setError(getErrorMessage(err)))
        .finally(() => setLoading(false)),
    [showResolved]
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function run(id: string, action: () => Promise<void>, done: string) {
    setBusyId(id);
    setError("");
    setSuccess("");

    try {
      await action();
      setSuccess(done);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleReminders() {
    setBusyId("reminders");
    setError("");
    try {
      const sent = await runReminders();
      setSuccess(`${sent} reminder${sent === 1 ? "" : "s"} sent.`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  const openCount = reports.filter((r) => r.status === "OPEN").length;

  return (
    <main className="library-page admin-page">
      <h1>Administration</h1>
      <p>Moderate reports, manage accounts and review sensitive actions.</p>

      <div className="admin-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "reports"} onClick={() => setTab("reports")}>
          Reports ({openCount} open)
        </button>
        <button type="button" role="tab" aria-selected={tab === "users"} onClick={() => setTab("users")}>
          Accounts ({users.length})
        </button>
        <button type="button" role="tab" aria-selected={tab === "audit"} onClick={() => setTab("audit")}>
          Audit log
        </button>
      </div>

      {error && <p role="alert">{error}</p>}
      {success && <p role="status">{success}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : tab === "reports" ? (
        <section>
          <label>
            <input
              type="checkbox"
              checked={showResolved}
              onChange={(event) => {
                setLoading(true);
                setShowResolved(event.target.checked);
              }}
            />{" "}
            Show resolved reports
          </label>

          {reports.length === 0 ? (
            <p>No reports to review.</p>
          ) : (
            <div className="loans-grid">
              {reports.map((report) => (
                <article className="loan-card" key={report.id}>
                  <p>
                    <strong>{report.status}</strong> ·{" "}
                    {new Date(report.createdAt).toLocaleString()}
                  </p>
                  <p>Reported by: {report.reporter.name} ({report.reporter.email})</p>
                  {report.targetUser && (
                    <p>
                      User: <Link to={`/users/${report.targetUser.id}`}>{report.targetUser.name}</Link>{" "}
                      ({report.targetUser.email})
                      {report.targetUser.isSuspended && " — suspended"}
                    </p>
                  )}
                  {report.targetBook && (
                    <p>Book: {report.targetBook.title} — {report.targetBook.author}</p>
                  )}
                  {report.loan && (
                    <p>
                      Loan: “{report.loan.book.title}” · {report.loan.status} ·{" "}
                      {report.loan.borrower.name} → from {report.loan.lender.name}
                      {report.loan.dueDate && ` · due ${report.loan.dueDate.slice(0, 10)}`}
                    </p>
                  )}
                  <p className="report-reason">“{report.reason}”</p>

                  {report.status === "OPEN" && (
                    <div className="loan-actions">
                      <button
                        type="button"
                        disabled={busyId !== null}
                        onClick={() => void run(report.id, () => resolveReport(report.id), "Report resolved.")}
                      >
                        Mark as resolved
                      </button>
                      {report.targetUser && !report.targetUser.isSuspended && (
                        <button
                          type="button"
                          disabled={busyId !== null}
                          onClick={() =>
                            void run(
                              report.targetUser!.id,
                              () => setUserSuspended(report.targetUser!.id, true),
                              "Account suspended."
                            )
                          }
                        >
                          Suspend user
                        </button>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      ) : tab === "users" ? (
        <section>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">City</th>
                  <th scope="col">Rating</th>
                  <th scope="col">Books</th>
                  <th scope="col">Reports</th>
                  <th scope="col">Status</th>
                  <th scope="col"><span className="visually-hidden">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <Link to={`/users/${u.id}`}>{u.name}</Link>
                      {u.role === "ADMIN" && " (admin)"}
                    </td>
                    <td>{u.email}</td>
                    <td>{u.location ?? "-"}</td>
                    <td><RatingBadge rating={u.ratingAvg} /></td>
                    <td>{u._count.books}</td>
                    <td>{u._count.reportsReceived}</td>
                    <td>{u.isSuspended ? "Suspended" : "Active"}</td>
                    <td>
                      {u.id !== me?.id && (
                        <button
                          type="button"
                          disabled={busyId !== null}
                          onClick={() =>
                            void run(
                              u.id,
                              () => setUserSuspended(u.id, !u.isSuspended),
                              u.isSuspended ? "Account reactivated." : "Account suspended."
                            )
                          }
                        >
                          {u.isSuspended ? "Reactivate" : "Suspend"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p>
            <button type="button" disabled={busyId !== null} onClick={() => void handleReminders()}>
              {busyId === "reminders" ? "Sending..." : "Send due-date reminders now"}
            </button>{" "}
            Reminders are also sent automatically every hour.
          </p>
        </section>
      ) : (
        <section className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Action</th>
                <th scope="col">Entity</th>
                <th scope="col">By</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{new Date(log.createdAt).toLocaleString()}</td>
                  <td>{log.action}</td>
                  <td>{log.entity} <code>{log.entityId.slice(0, 8)}</code></td>
                  <td>{log.actor?.name ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
}
