import { apiRequest } from "./api";

export type LoanStatus =
  | "REQUESTED"
  | "ACCEPTED"
  | "REJECTED"
  | "ONGOING"
  | "RETURNED"
  | "CANCELLED";

export interface Loan {
  id: string;
  bookId: string;
  borrowerId: string;
  lenderId: string;
  message: string | null;
  status: LoanStatus;
  requestDate: string;
  startDate: string | null;
  returnDate: string | null;
  dueDate: string | null;
  borrowerConfirmed: boolean;
  lenderConfirmed: boolean;

  book: {
    id: string;
    title: string;
    author: string;
  };

  borrower: {
    id: string;
    name: string;
    ratingAvg: number | null;
  };

  lender: {
    id: string;
    name: string;
    ratingAvg: number | null;
  };
}

export interface LoanContact {
  name: string;
  phoneNumber: string | null;
}

export async function startLoanWithDueDate(
  id: string,
  dueDate: string
): Promise<Loan> {
  const response = await apiRequest<{ loan: Loan }>(
    `/api/loans/${encodeURIComponent(id)}/start`,
    {
      method: "PATCH",
      body: JSON.stringify({ dueDate }),
    }
  );

  return response.loan;
}

export async function getLoanContact(
  loanId: string
): Promise<LoanContact> {
  const response = await apiRequest<{ contact: LoanContact }>(
    `/api/loans/${encodeURIComponent(loanId)}/contact`
  );

  return response.contact;
}

export async function getMyLoans(): Promise<Loan[]> {
  const response = await apiRequest<{ loans: Loan[] }>(
    "/api/loans/mine"
  );

  return response.loans;
}

export async function requestLoan(
  bookId: string,
  message?: string
): Promise<Loan> {
  const response = await apiRequest<{ loan: Loan }>(
    "/api/loans",
    {
      method: "POST",
      body: JSON.stringify({
        bookId,
        ...(message?.trim() ? { message: message.trim() } : {}),
      }),
    }
  );

  return response.loan;
}

export type LoanAction =
  | "accept"
  | "reject"
  | "cancel"
  | "start"
  | "return";

export async function updateLoanStatus(
  id: string,
  action: LoanAction
): Promise<Loan> {
  const response = await apiRequest<{ loan: Loan }>(
    `/api/loans/${encodeURIComponent(id)}/${action}`,
    { method: "PATCH" }
  );

  return response.loan;
}