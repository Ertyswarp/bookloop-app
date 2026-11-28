import { useState, type FormEvent } from "react";
import { createReport, type CreateReportInput } from "../services/reports";
import { getErrorMessage } from "../services/errorMessages";

type ReportButtonProps = Omit<CreateReportInput, "reason"> & {
  label?: string;
};

/** Lets a user report a user, a book or a disputed loan to the admins. */
export default function ReportButton({
  label = "Report",
  ...target
}: ReportButtonProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");

    try {
      await createReport({ ...target, reason: reason.trim() });
      setMessage("Thank you. An administrator will review your report.");
      setReason("");
      setOpen(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  if (message) {
    return <p role="status" className="report-sent">{message}</p>;
  }

  if (!open) {
    return (
      <button
        type="button"
        className="link-button"
        onClick={() => setOpen(true)}
      >
        {label}
      </button>
    );
  }

  return (
    <form className="report-form" onSubmit={handleSubmit}>
      <label>
        Reason
        <textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          minLength={5}
          maxLength={1000}
          required
          rows={3}
          placeholder="Describe the problem (book not returned, damaged, inappropriate behaviour...)"
        />
      </label>

      {error && <p role="alert">{error}</p>}

      <div className="form-actions">
        <button type="submit" disabled={sending}>
          {sending ? "Sending..." : "Send report"}
        </button>
        <button type="button" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}
