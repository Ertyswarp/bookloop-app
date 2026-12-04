# BookLoop — Frontend

React frontend for **BookLoop**, a book-sharing application developed for the **Software Engineering course at ESILV**. Users can manage a personal library, browse the public catalog, and request and track book loans.

**Frontend repository:** https://github.com/Ertyswarp/bookloop-app  
**Backend repository:** https://github.com/Ertyswarp/bookloop-api

## Features

- Sign up, log in, and log out; session restored through `/api/auth/me` on refresh.
- Personal library: add, edit, hide, and delete eligible books.
- Catalog: search by title or author, filter by genre and city; each owner's reliability rating is shown.
- Borrowing in 3 steps: search → "Borrow Book" → optional message → "Send request".
- My Loans: incoming and outgoing requests, accept/reject/cancel, handover with due date, two-party return, contact sharing, reviews, history.
- Public user profiles with average rating and reviews received.
- Report a listing, a user, or a problem with a loan.
- My Profile: city, phone sharing, GDPR data download and account deletion.
- Admin page (ADMIN role only): reports moderation, account suspension, audit log, manual reminder run.

## Technology stack

- React 19, TypeScript, Vite (dev proxy `/api` → `http://localhost:3000`)
- React Router
- PropTypes (runtime checks of component props)
- CSS for styling and responsive layouts
- Fetch API for backend requests
- ESLint and TypeScript build checks

## Prerequisites

Git, Node.js 24 and npm, a modern browser, and a running BookLoop backend. Use `npm.cmd` instead of `npm` in Windows PowerShell if its execution policy blocks npm scripts.

## Installation

```powershell
git clone https://github.com/Ertyswarp/bookloop-app.git
cd bookloop-app
npm.cmd ci
```

No configuration is needed in development: `vite.config.ts` proxies every `/api` request to the Express API on `http://localhost:3000`, so the app calls relative URLs such as `/api/books`.

`VITE_API_URL` (see `.env.example`) is only for a backend deployed on another host. `VITE_` variables are exposed to the browser and must **never** hold secrets.

## Start the application

1. Start the API (MongoDB Atlas or the local MongoDB container), as described in the backend README:

```powershell
# In the bookloop-api directory
npm.cmd run dev
```

2. Start React:

```powershell
# In the bookloop-app directory
npm.cmd run dev
```

Vite serves the app at **http://localhost:5173** (or the next free port). The home page shows the API welcome message from `GET /api`, which confirms that the proxy and the backend work.

## Pages and navigation

| Route | Page | Access |
|---|---|---|
| `/` | Home | Public |
| `/register` | Sign up | Public |
| `/login` | Log in | Public |
| `/books` | Explore Books | Public |
| `/my-library` | My Library | Signed in |
| `/my-loans` | My Loans | Signed in |
| `/profile` | My Profile (+ GDPR) | Signed in |
| `/users/:id` | Public profile and rating | Public |
| `/admin` | Administration | ADMIN |

**My Library:** Users can add books, change their metadata or visibility, and delete books when permitted by the backend. Books with active loans are protected from editing, and books with lending/report history cannot be deleted through the current API.

**Explore Books:** The catalog shows available books and supports client-side title/author search and genre filtering. Authenticated users may request another user's book. Their own books link to library management.

**My Loans:** Incoming lending requests and outgoing borrowing requests are shown separately. Available actions depend on the user's relationship to the loan and its status.

## Authentication and API access

Network calls are centralized in `src/services/api.ts`; domain-specific calls live in `src/services/auth.ts`, `books.ts`, and `loans.ts`.

- A successful login returns an **access token** (15 minutes), a **refresh token** (7 days) and public user details.
- Both tokens are stored in `sessionStorage` (`src/services/authToken.ts`); the session ends when the tab is closed. This is a student-project design: `sessionStorage` is readable by browser JavaScript, so XSS protections remain important.
- The application sends `Authorization: Bearer <access token>` for authenticated requests.
- When the API answers `401 TOKEN_EXPIRED`, `apiRequest` calls `POST /api/auth/refresh` **once**, stores the new pair (the API rotates the refresh token) and replays the request. Requests that expire together share a single refresh, because the API treats the reuse of an old refresh token as theft.
- If the refresh is refused, the session is cleared and protected pages redirect to `/login`.
- Logging out revokes the refresh token on the API (`POST /api/auth/logout`).
- `AuthProvider` shares the current user and login/logout state across pages; on reload, `/api/auth/me` validates the stored token.
- API errors, including rate limiting (`429 TOO_MANY_LOGIN_ATTEMPTS`), are mapped to readable messages in `src/services/errorMessages.ts`.

## Project structure

```text
src/
  components/            reusable UI (Lab 8)
    Header.tsx           navigation, depends on the signed-in user and role
    BookRow.tsx          one book of My Library: Edit, Hide/Show, Delete (PropTypes)
    BookForm.tsx         controlled form to add or edit a book (PropTypes)
    RatingBadge.tsx      reliability rating (PropTypes)
    ReportButton.tsx
  hooks/                 custom hooks (Lab 8)
    useMyBooks.ts        loads My Library and centralises create / update / delete / toggle
    useApiMessage.ts     GET /api welcome message
  context/               session (AuthProvider, useAuth)
  layouts/MainLayout.tsx Header + page outlet + footer
  pages/                 Home, Books, MyLibrary, MyLoans, Profile, UserProfile, Admin, Login, Register
  routes/                AppRoutes, ProtectedRoute, AdminRoute (React Router)
  services/              fetch wrappers per API resource + error messages
  utils/propTypes.ts     checkProps() helper and shared book shape
```

- **Components** receive data and callbacks through props; their PropTypes are checked at runtime in development. React 19 no longer runs `Component.propTypes` itself, so components call `checkProps()` (`PropTypes.checkPropTypes`): an invalid prop logs a warning in the browser console.
- **Hooks** keep data logic out of the pages. `MyLibraryPage` is the Lab 8 pattern: `useMyBooks()` (like `useDoctors`) + `BookRow` (like `DoctorRow`, with *Hide/Show* in place of *Toggle active*) + `BookForm`.
- **Services** encapsulate HTTP requests and error handling; **routes** declare public, signed-in and admin navigation.

## Quality checks

```powershell
npm.cmd test          # unit tests (Vitest + Testing Library, jsdom)
npm.cmd run lint      # ESLint
npm.cmd run build     # TypeScript check + production build
npm.cmd audit         # dependency vulnerabilities
```

| Test file | What it checks |
|---|---|
| `src/components/RatingBadge.test.tsx` | rating display, singular/plural reviews |
| `src/components/BookRow.test.tsx` | callbacks receive the book, actions disabled while loaned, PropTypes warning |
| `src/components/BookForm.test.tsx` | controlled form: trimmed values, pre-filled edit, hide, saving state |
| `src/services/api.test.ts` | Bearer header, token renewal and replay, single refresh, sign-out on refusal, network errors |

The CI (GitHub Actions) runs lint, `npm audit --audit-level=high`, the unit tests and the build on every pull request. End-to-end flows (signup → login → borrow → return → review) are tested in the API repository.

## Suggested demo flow

Run `npm.cmd run seed` in `bookloop-api` first (password `BookLoop123!` for every account).

1. As a guest, search "dune" in the catalog and filter by city: the owner's rating is shown.
2. Log in as `bob@bookloop.test`, click "Borrow Book", add a message and send the request.
3. In a private window, log in as `alice@bookloop.test`: accept the request, then confirm handover with a due date.
4. Both users confirm the return, then review each other: the rating updates on the public profile.
5. As Alice, report a problem with the loan.
6. Log in as `admin@bookloop.test`, open Admin: resolve the report, suspend/reactivate an account, show the audit log.
7. In My Profile, download the GDPR data export.
8. Show the email notifications in the API logs and the backend test suite.

## Troubleshooting

| Issue | Check |
|---|---|
| Cannot reach API | Docker services, API port and `VITE_API_URL` |
| Login fails | Email/password, API health, and browser Network panel |
| Redirect to login | Missing, invalid, or expired JWT |
| Book not shown publicly | It may be `HIDDEN` or `LOANED` |
| Borrow action rejected | Book availability, ownership, or existing request |
| npm blocked by PowerShell | Use `npm.cmd` |
| Config change has no effect | Restart Vite |

## Scope and limitations

BookLoop is a working student project, not a production deployment. Out of scope for v1 (BRD 1.4): postal delivery, payment/deposit, native mobile app. The interface is currently in English; the SDD (9.2) asks for French first, with the structure ready for English. Image uploads (only a photo URL), automated frontend tests and deployment hardening are future improvements.

## Team workflow

Use a dedicated feature branch and open a pull request for team changes. Run `npm.cmd test`, `npm.cmd run lint` and `npm.cmd run build` before merging. Do not commit `.env.local` or any credentials.

**BookLoop — ESILV Software Engineering**