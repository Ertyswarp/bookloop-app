import { NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "../context/useAuth";

export default function MainLayout() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    signOut();
    navigate("/", { replace: true });
  }

  return (
    <div className="app-layout">
      <header className="site-header">
        <nav className="navigation" aria-label="Main navigation">
          <NavLink className="brand" to="/">
            BookLoop
          </NavLink>

          <div className="nav-links">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/books">Books</NavLink>

            {!loading && (
              user ? (
                <>
                  <NavLink to="/my-library">My Library</NavLink>
                  <NavLink to="/my-loans">My Loans</NavLink>
                  <NavLink to="/profile">My Profile</NavLink>
                  {user.role === "ADMIN" && (
                    <NavLink to="/admin">Admin</NavLink>
                  )}

                  <span>Hi, {user.name}</span>

                  <button type="button" onClick={handleLogout}>
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login">Log in</NavLink>
                  <NavLink to="/register">Sign up</NavLink>
                </>
              )
            )}
          </div>
        </nav>
      </header>

      <div className="page-content">
        <Outlet />
      </div>

      <footer className="site-footer">
        <p>© {new Date().getFullYear()} BookLoop</p>
      </footer>
    </div>
  );
}