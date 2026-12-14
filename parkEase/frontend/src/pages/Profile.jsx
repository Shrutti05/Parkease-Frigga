import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

// Signed-in user summary + theme preference + logout (available to both roles).
export default function Profile() {
  const { user, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="container page">
      <h1 className="page-title">Profile</h1>
      <p className="page-subtitle">Your ParkEase account and preferences.</p>

      <section className="glass admin-panel" style={{ maxWidth: 560 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 22 }}>
          <span
            aria-hidden="true"
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              fontSize: 24,
              fontWeight: 800,
              color: '#fff',
              background: 'var(--gradient)',
              boxShadow: 'var(--shadow-glow)',
              flex: 'none',
            }}
          >
            {initials}
          </span>
          <div>
            <p style={{ fontSize: 20, fontWeight: 800 }}>{user.name}</p>
            <p className="muted" style={{ fontSize: 14 }}>
              {user.email}
            </p>
            <span className={`pill ${isAdmin ? 'pill-active' : 'pill-available'}`} style={{ marginTop: 8 }}>
              <span className="dot" />
              {isAdmin ? 'Administrator' : 'Driver'}
            </span>
          </div>
        </div>

        <div className="field">
          <label>Account ID</label>
          <p className="muted" style={{ fontSize: 13, wordBreak: 'break-all' }}>
            {user._id}
          </p>
        </div>

        <div className="field">
          <label>Permissions</label>
          <p className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>
            {isAdmin
              ? 'Manage parking slots, record vehicle entry/exit, cancel Reserved bookings and view lot statistics and revenue.'
              : 'View available slots, reserve a slot for your vehicle type, and cancel your own bookings while they are still Reserved.'}
          </p>
        </div>

        <div className="row-between" style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid var(--border)' }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={toggleTheme}>
            {theme === 'dark' ? '☀️ Switch to light theme' : '🌙 Switch to dark theme'}
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </section>
    </main>
  );
}
