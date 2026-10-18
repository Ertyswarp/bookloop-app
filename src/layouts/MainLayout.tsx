
import { NavLink, Outlet } from "react-router";

export default function MainLayout() {
  return (
    <div className="app-layout">
      <header className="site-header">
        <nav className="navigation" aria-label="Navigation principale">
          <NavLink className="brand" to="/">
            BookLoop
          </NavLink>

          <div className="nav-links">
            <NavLink to="/">Accueil</NavLink>
            <NavLink to="/books">Livres</NavLink>
            <NavLink to="/login">Connexion</NavLink>
            <NavLink to="/register">Inscription</NavLink>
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