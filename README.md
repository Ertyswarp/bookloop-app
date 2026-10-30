# BookLoop — Frontend

React frontend for **BookLoop**, a book-sharing application developed for the **Software Engineering course at ESILV**. Users can manage a personal library, browse the public catalog, and request and track book loans.

**Frontend repository:** https://github.com/Ertyswarp/bookloop-app  
**Backend repository:** https://github.com/Ertyswarp/bookloop-api

## MVP features

- Sign up, log in, and log out.
- JWT-based authenticated session, restored through `/api/auth/me` on refresh.
- Protected pages for personal books and loans.
- Personal library: add, edit, hide, and delete eligible books.
- Public catalog: browse available books, search by title or author, and filter by genre.
- Borrowing: request a book, view incoming and outgoing requests, accept/reject/cancel, confirm handover, and confirm return.
- Contextual navigation and API error messages.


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

1. Open the catalog as a guest and search for a book.
2. Sign in as the owner and add a book to My Library.
3. Sign in as a second user in a private browser window and request the book.
4. Return to the owner account and accept the request.
5. Confirm handover, then confirm return; verify the book is available again.
6. Show the backend integration tests if needed.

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

BookLoop is a working student MVP, not a production deployment. The current implementation does not include messaging, notifications, ratings/reviews UI, geographic search, image uploads, or a full admin interface. More comprehensive automated frontend tests, accessibility review, and deployment hardening are future improvements.

## Team workflow

Use a dedicated feature branch and open a pull request for team changes. Run `npm.cmd run build` and `npm.cmd run lint` before merging. Do not commit `.env.local` or any credentials.

**BookLoop — ESILV Software Engineering**