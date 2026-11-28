import { Link } from "react-router";
import RatingBadge from "../components/RatingBadge";
import ReportButton from "../components/ReportButton";
import { useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import {
  getMyLoans,
  updateLoanStatus,
  type Loan,
  type LoanAction,
  startLoanWithDueDate,
} from "../services/loans";
import { getErrorMessage } from "../services/errorMessages";
import {
  getLoanContact,
  type LoanContact,
} from "../services/loans";
import {
  getMyReviews,
  submitReview,
  type Review,
} from "../services/reviews";


export default function MyLoansPage() {
  const { user } = useAuth();

  const [dueDates, setDueDates] = useState<
    Record<string, string>
  >({});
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
  const [minDueDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const day = String(tomorrow.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  });
  const [myReviews, setMyReviews] = useState<Review[]>([]);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [reviewBusyId, setReviewBusyId] = useState<string | null>(null);


  async function refreshReviews() {
    const result = await getMyReviews();
    setMyReviews(result);
  }

  async function refreshLoans() {
    const result = await getMyLoans();
    setLoans(result);
    setContacts({});
  }


  useEffect(() => {
    let active = true;

    Promise.all([getMyLoans(), getMyReviews()])
      .then(([loansResult, reviewsResult]) => {
        if (!active) return;

        setLoans(loansResult);
        setMyReviews(reviewsResult);
      })
      .catch(() => {
        if (active) {
          setError("Unable to load loans or reviews.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);



  async function handleSubmitReview(loanId: string) {
    if (reviewBusyId !== null) return;

    setReviewBusyId(loanId);
    setError("");
    setSuccess("");

    try {
      await submitReview({
        loanId,
        rating: ratings[loanId] ?? 5,
        comment: comments[loanId]?.trim() || undefined,
      });

      await refreshReviews();
      setSuccess("Review submitted successfully.");
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setReviewBusyId(null);
    }
  }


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

  async function handleStartLoan(loan: Loan) {
    if (busyId !== null) return;

    const dueDate = dueDates[loan.id];

    if (!dueDate) {
      setError("Please select a due date.");
      return;
    }

    setBusyId(loan.id);
    setError("");
    setSuccess("");

    try {
      await startLoanWithDueDate(loan.id, dueDate);
      await refreshLoans();
      setSuccess("Book handover confirmed.");
    } catch (error) {
      setError(getErrorMessage(error));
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
          <Link
            to={`/users/${isLender ? loan.borrower.id : loan.lender.id}`}
          >
            {isLender ? loan.borrower.name : loan.lender.name}
          </Link>{" "}
          <RatingBadge
            rating={
              isLender ? loan.borrower.ratingAvg : loan.lender.ratingAvg
            }
          />
        </p>

        <p>
          Status: <strong>{loan.status}</strong>
        </p>

        {loan.status === "ONGOING" && (
          <div>
            <p>
              Borrower Confirmation:{" "}
              {loan.borrowerConfirmed ? "Confirmed" : "Pending"}
            </p>

            <p>
              Lender Confirmation:{" "}
              {loan.lenderConfirmed ? "Confirmed" : "Pending"}
            </p>
          </div>
        )}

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

        {loan.dueDate && (
          <p>
            Due Date:{" "}
            <strong>
              {loan.dueDate.slice(0, 10)}
            </strong>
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
            <div>
              <label htmlFor={`due-date-${loan.id}`}>
                Expected Return Date
              </label>

              <input
                id={`due-date-${loan.id}`}
                type="date"
                value={dueDates[loan.id] ?? ""}
                min={minDueDate}
                onChange={(event) => {
                  setDueDates((previous) => ({
                    ...previous,
                    [loan.id]: event.target.value,
                  }));
                }}
              />

              <button
                type="button"
                disabled={busyId !== null || !dueDates[loan.id]}
                onClick={() => void handleStartLoan(loan)}
              >
                Confirm Handover
              </button>
            </div>
          )}

          {loan.status === "ONGOING" &&
            !(isLender
              ? loan.lenderConfirmed
              : loan.borrowerConfirmed) && (
              <button
                type="button"
                disabled={busyId !== null}
                onClick={() => void handleAction(loan, "return")}
              >
                Confirm Return
              </button>
          )}
        </div>


        {loan.status === "RETURNED" && (
          <div className="loan-review">
            {myReviews.some((review) => review.loanId === loan.id) ? (
              <p>Your review has been submitted.</p>
            ) : (
              <div>
                <h4>Rate your experience</h4>

                <label htmlFor={`rating-${loan.id}`}>
                  Rating
                </label>

                <select
                  id={`rating-${loan.id}`}
                  value={ratings[loan.id] ?? 5}
                  onChange={(event) => {
                    setRatings((previous) => ({
                      ...previous,
                      [loan.id]: Number(event.target.value),
                    }));
                  }}
                >
                  <option value={5}>5 - Excellent</option>
                  <option value={4}>4 - Good</option>
                  <option value={3}>3 - Average</option>
                  <option value={2}>2 - Poor</option>
                  <option value={1}>1 - Very poor</option>
                </select>

                <label htmlFor={`comment-${loan.id}`}>
                  Comment (optional)
                </label>

                <textarea
                  id={`comment-${loan.id}`}
                  maxLength={1000}
                  value={comments[loan.id] ?? ""}
                  onChange={(event) => {
                    setComments((previous) => ({
                      ...previous,
                      [loan.id]: event.target.value,
                    }));
                  }}
                  placeholder="Describe your experience..."
                />

                <button
                  type="button"
                  disabled={reviewBusyId !== null}
                  onClick={() => void handleSubmitReview(loan.id)}
                >
                  {reviewBusyId === loan.id
                    ? "Submitting..."
                    : "Submit Review"}
                </button>
              </div>
            )}
          </div>
        )}
        {["ACCEPTED", "ONGOING", "RETURNED"].includes(loan.status) && (
          <ReportButton
            loanId={loan.id}
            targetUserId={isLender ? loan.borrower.id : loan.lender.id}
            label="Report a problem with this loan"
          />
        )}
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