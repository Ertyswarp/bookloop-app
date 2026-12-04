import { ApiError } from "./api";

export function getErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return "An unexpected error occurred.";
  }

  switch (error.code) {
    case "NETWORK_ERROR":
      return "Cannot connect to the server. Please try again.";

    case "INVALID_CREDENTIALS":
      return "Invalid email or password.";

    case "EMAIL_ALREADY_USED":
      return "This email address is already in use.";

    case "TOO_MANY_LOGIN_ATTEMPTS":
      return "Too many failed attempts. Please try again in 15 minutes.";

    case "TOO_MANY_SIGNUP_ATTEMPTS":
      return "Too many accounts created from this network. Please try again later.";

    case "TOKEN_EXPIRED":
    case "INVALID_REFRESH_TOKEN":
      return "Your session has expired. Please log in again.";

    case "ACCOUNT_DISABLED":
      return "Your account has been disabled.";

    case "BOOK_NOT_AVAILABLE":
      return "This book is no longer available.";

    case "CANNOT_BORROW_OWN_BOOK":
      return "You cannot borrow your own book.";

    case "LOAN_ALREADY_REQUESTED":
      return "You already have an active request for this book.";

    case "BOOK_HAS_ACTIVE_LOAN":
      return "This book currently has an active loan.";

    case "BOOK_HAS_HISTORY":
      return "This book cannot be deleted because it has a history.";

    case "INVALID_LOAN_STATUS":
      return "This action is not allowed for the current loan status.";

    case "TRANSACTION_CONFLICT":
    case "BOOK_CONFLICT":
      return "This item was updated by another request. Please try again.";

    case "ACTIVE_LOANS":
      return "You cannot delete your account while a loan is accepted or ongoing.";

    case "CANNOT_REPORT_SELF":
      return "You cannot report yourself or your own book.";

    case "TARGET_NOT_FOUND":
      return "The reported item no longer exists.";

    case "REPORT_ALREADY_RESOLVED":
      return "This report has already been resolved.";

    case "CANNOT_SUSPEND_SELF":
      return "You cannot suspend your own account.";

    case "USER_NOT_FOUND":
      return "This user does not exist or is no longer active.";

    case "VALIDATION_ERROR":
      return "Please check the information you entered.";

    default:
      if (error.status === 401) {
        return "Your session has expired. Please log in again.";
      }

      if (error.status === 403) {
        return "You do not have permission to perform this action.";
      }

      if (error.status >= 500) {
        return "The server encountered an error. Please try again later.";
      }

      return "Unable to complete the operation.";
  }
}