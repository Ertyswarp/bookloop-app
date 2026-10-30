
import { Routes, Route } from "react-router";

import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "./ProtectedRoute";
import MyLoansPage from "../pages/MyLoansPage";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import BooksPage from "../pages/BooksPage";
import MyLibraryPage from "../pages/MyLibraryPage";
import ProfilePage from "../pages/ProfilePage";
import { useAuth } from "../context/useAuth";

export default function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/books" element={<BooksPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/my-library" element={<MyLibraryPage />} />
          <Route
            path="/my-loans"
            element={<MyLoansPage key={user?.id ?? "guest"} />}
          />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        <Route
          path="*"
          element={
            <main>
              <h1>404 — Page not found</h1>
              <p>The page you are looking for does not exist.</p>
            </main>
          }
        />
      </Route>
    </Routes>
  );
}