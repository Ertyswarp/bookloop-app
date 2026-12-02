import { Outlet } from "react-router";
import Header from "../components/Header";

export default function MainLayout() {
  return (
    <div className="app-layout">
      <Header />

      <div className="page-content">
        <Outlet />
      </div>

      <footer className="site-footer">
        <p>© {new Date().getFullYear()} BookLoop</p>
      </footer>
    </div>
  );
}
