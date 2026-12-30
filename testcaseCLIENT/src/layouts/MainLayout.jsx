import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { FlaskConical, LogOut } from "lucide-react";
import ThemeToggle from "../components/ThemeToggle.jsx";
import { useAuthStore } from "../store/authStore.js";

export default function MainLayout() {
  const navigate = useNavigate();
  const { token, user, logout } = useAuthStore();

  const handleLogout = () => {
    // TODO: Clear the session through the auth store and navigate back to the landing page.
  };

  return (
    <div className="app-shell">
      <header className="nav">
        <div className="container nav-inner">
          <Link className="brand" to="/">
            <span className="brand-mark"><FlaskConical size={18} /></span>
            TestForge AI
          </Link>
          {/* TODO: Show the Dashboard link, the user pill, and Logout only when a token
              exists, and show Login/Signup otherwise. */}
          <nav className="flex flex-wrap items-center gap-2">
            <NavLink className={({ isActive }) => `tab ${isActive ? "active" : ""}`} to="/dashboard">
              Dashboard
            </NavLink>
            <NavLink className="tab" to="/login">Login</NavLink>
            <NavLink className="btn btn-primary" to="/signup">Signup</NavLink>
            <ThemeToggle />
            <button className="btn btn-secondary" onClick={handleLogout} type="button">
              <LogOut size={16} /> Logout
            </button>
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
