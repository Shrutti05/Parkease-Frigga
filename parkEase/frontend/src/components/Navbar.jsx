import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import Logo from './Logo.jsx';
import './Navbar.css';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = ({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo />

        <nav className="navbar-links" aria-label="Primary">
          {isAdmin ? (
            <>
              <NavLink to="/admin" end className={linkClass}>
                Admin Dashboard
              </NavLink>
              <NavLink to="/admin/bookings" className={linkClass}>
                Bookings
              </NavLink>
              <NavLink to="/admin/slots" className={linkClass}>
                Manage Slots
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/find-parking" className={linkClass}>
                Find Parking
              </NavLink>
              <NavLink to="/my-bookings" className={linkClass}>
                My Bookings
              </NavLink>
            </>
          )}
          <NavLink to="/profile" className={linkClass}>
            Profile
          </NavLink>
        </nav>

        <div className="navbar-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <span className="navbar-user" title={user?.email}>
            {user?.name}
            <span className="navbar-role">{isAdmin ? 'Admin' : 'Driver'}</span>
          </span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
