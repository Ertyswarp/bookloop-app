import { useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import {
  getMyLoans,
  updateLoanStatus,
  type Loan,
  type LoanAction,
} from "../services/loans";
import { getErrorMessage } from "../services/errorMessages";
import {
  getLoanContact,
  type LoanContact,
} from "../services/loans";


export default function MyLoansPage() {
  const { user } = useAuth();

  const [contacts, setContacts] = useState<
    Record<string, LoanContact>
  >({});
  const [contactLoadingId, setContactLoadingId] =
    useState<string | null>(null);
  const [contactError, setContactError] = useState("");
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function refreshLoans() {
    const result = await getMyLoans();
    setLoans(result);
    setContacts({});
  }

  useEffect(() => {
    let active = true;
    
    getMyLoans()
      .then((result) => {
        if (active) setLoans(result);
      })
      .catch(() => {
        if (active) setError("Unable to load loans.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleAction(
    loan: Loan,
    action: LoanAction
  ) {
    if (busyId !== null) return;

    setBusyId(loan.id);
    setError("");
    setSuccess("");

    try {
      await updateLoanStatus(loan.id, action);
      await refreshLoans();

      setSuccess("Loan updated successfully.");
    } catch (error) {
        setError(getErrorMessage(error));

      try {
        await refreshLoans();
      } catch {
        // Keep the existing list if refresh fails.
      }
    } finally {
      setBusyId(null);
    }
  }

  const borrowed = loans.filter(
    (loan) => loan.borrowerId === user?.id
  );

  const lent = loans.filter(
    (loan) => loan.lenderId === user?.id
  );

  
  async function handleShowContact(loanId: string) {
    setContactError("");
    setContactLoadingId(loanId);

    try {
      const contact = await getLoanContact(loanId);

      setContacts((previous) => ({
        ...previous,
        [loanId]: contact,
      }));
    } catch (error) {
      setContactError(getErrorMessage(error));
    } finally {
      setContactLoadingId(null);
    }
  }


  function renderLoan(loan: Loan, isLender: boolean) {
    return (
      <article className="loan-card" key={loan.id}>
        <h3>{loan.book.title}</h3>

        <p>By {loan.book.author}</p>

        <p>
          {isLender ? "Borrower" : "Owner"}:{" "}
          {isLender ? loan.borrower.name : loan.lender.name}
        </p>

        <p>
          Status: <strong>{loan.status}</strong>
        </p>

        <p>
          Requested:{" "}
          {new Date(loan.requestDate).toLocaleDateString()}
        </p>

        {loan.message && <p>Message: {loan.message}</p>}

        {loan.startDate && (
          <p>
            Started:{" "}
            {new Date(loan.startDate).toLocaleDateString()}
          </p>
        )}

        {loan.returnDate && (
          <p>
            Returned:{" "}
            {new Date(loan.returnDate).toLocaleDateString()}
          </p>
        )}

        
        {(loan.status === "ACCEPTED" ||
          loan.status === "ONGOING") && (
          <div className="loan-contact">
            <button
              type="button"
              disabled={contactLoadingId !== null}
              onClick={() => void handleShowContact(loan.id)}
            >
              {contactLoadingId === loan.id
                ? "Loading contact..."
                : "Show Contact"}
            </button>

            {contacts[loan.id] && (
              <div>
                <p>Contact: {contacts[loan.id].name}</p>

                {contacts[loan.id].phoneNumber ? (
                  <p>
                    Phone:{" "}
                    <a href={`tel:${contacts[loan.id].phoneNumber}`}>
                      {contacts[loan.id].phoneNumber}
                    </a>
                  </p>
                ) : (
                  <p>This user has not shared a phone number.</p>
                )}
              </div>
            )}
          </div>
        )}


        <div className="loan-actions">
          {isLender && loan.status === "REQUESTED" && (
            <>
              <button
                type="button"
                disabled={busyId !== null}
                onClick={() => void handleAction(loan, "accept")}
              >
                Accept
              </button>

              <button
                type="button"
                disabled={busyId !== null}
                onClick={() => void handleAction(loan, "reject")}
              >
                Reject
              </button>
            </>
          )}

          {!isLender && loan.status === "REQUESTED" && (
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => void handleAction(loan, "cancel")}
            >
              Cancel Request
            </button>
          )}

          {isLender && loan.status === "ACCEPTED" && (
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => void handleAction(loan, "start")}
            >
              Confirm Handover
            </button>
          )}

          {isLender && loan.status === "ONGOING" && (
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => void handleAction(loan, "return")}
            >
              Confirm Return
            </button>
          )}
        </div>
      </article>
    );
  }

  return (
    <main className="loans-page">
      <h1>My Loans</h1>
      <p>Manage your borrowing requests and lent books.</p>

      {error && <p role="alert">{error}</p>}
      {contactError && <p role="alert">{contactError}</p>}
      {success && <p role="status">{success}</p>}

      {loading ? (
        <p>Loading loans...</p>
      ) : (
        <>
          <section>
            <h2>My Borrowings ({borrowed.length})</h2>

            {borrowed.length === 0 ? (
              <p>You haven't requested any books yet.</p>
            ) : (
              <div className="loans-grid">
                {borrowed.map((loan) => renderLoan(loan, false))}
              </div>
            )}
          </section>

          <section>
            <h2>Incoming Requests & Lending ({lent.length})</h2>

            {lent.length === 0 ? (
              <p>No incoming requests yet.</p>
            ) : (
              <div className="loans-grid">
                {lent.map((loan) => renderLoan(loan, true))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}