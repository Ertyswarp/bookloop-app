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

- React, TypeScript, Vite
- React Router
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

Create `.env.local` at the project root:

```dotenv
VITE_API_URL=http://localhost:3000
```

`VITE_` variables are exposed to the browser and must **never** hold secrets. Keep `.env.local` out of version control.

## Start the application

First start the BookLoop API and PostgreSQL using the backend repository. One option is:

```powershell
# In the bookloop-api directory
docker compose up -d --build
```

For a fresh backend installation, also complete its database configuration and migrations as described in the backend README.

Then start React:

```powershell
# In the bookloop-app directory
npm.cmd run dev
```

Vite usually serves the app at **http://localhost:5173**. The API normally runs at **http://localhost:3000**. Restart Vite after changing `.env.local`.

Alternatively, run PostgreSQL in Docker and Express locally as explained in the backend README. Do not run the API container and the local Express server on the same port simultaneously.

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

- A successful login returns a JWT and public user details.
- For the student MVP, the token is stored in `sessionStorage`, which is accessible to browser JavaScript. This is **not** a production-grade session design; XSS protections remain important.
- The application sends `Authorization: Bearer <token>` for authenticated requests.
- `AuthProvider` shares the current user and login/logout state across pages.
- On reload, `/api/auth/me` validates the stored token.
- Protected React routes redirect unauthenticated users to `/login`.
- API `401` handling can clear a rejected session. Backend authorization always remains authoritative.
- API errors are mapped to readable messages through `src/services/errorMessages.ts`.

The backend currently issues JWTs valid for one hour. When a token expires, the user must log in again.

## Project structure

```text
src/
  assets/
  context/
    AuthContext.ts
    AuthProvider.tsx
    useAuth.ts
  layouts/
    MainLayout.tsx
  pages/
    HomePage.tsx
    LoginPage.tsx
    RegisterPage.tsx
    BooksPage.tsx
    MyLibraryPage.tsx
    MyLoansPage.tsx
  routes/
    AppRoutes.tsx
    ProtectedRoute.tsx
  services/
    api.ts
    auth.ts
    authToken.ts
    books.ts
    loans.ts
    errorMessages.ts
  App.tsx
  App.css
  index.css
  main.tsx
```

- **Context** shares session state across components.
- **Layouts** provides navigation, page outlet, and footer.
- **Pages** implements the user-facing screens.
- **Routes** declares public and protected navigation.
- **Services** encapsulates HTTP requests and error handling.

## Quality checks

```powershell
npm.cmd run build
npm.cmd run lint
```

The team has also manually validated the key flows with two separate accounts: registration/login/logout, library CRUD and persistence, public search, loan request, accept/reject/cancel, handover, return, and access permissions. Automated backend integration and concurrency tests are documented in the API repository. **Automated frontend UI tests are not yet included in this MVP.**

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

Use a dedicated feature branch and open a pull request for team changes. Run `npm.cmd run build` and `npm.cmd run lint` before merging. Do not commit `.env.local` or any credentials.

**BookLoop — ESILV Software Engineering**