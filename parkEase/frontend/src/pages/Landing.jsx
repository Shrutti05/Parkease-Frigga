import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { getSlots } from '../api/slotApi.js';
import Logo from '../components/Logo.jsx';
import Spinner from '../components/Spinner.jsx';
import '../styles/landing.css';

const FEATURES = [
  {
    icon: '🅿️',
    title: 'Live slot availability',
    text: 'See which Car and Bike slots are free across every floor, in real time.',
  },
  {
    icon: '⚡',
    title: 'One-click reservation',
    text: 'Reserve a slot instantly — it locks for you the moment you book, so no double booking.',
  },
  {
    icon: '🧾',
    title: 'Transparent hourly pricing',
    text: 'Car ₹30/hr and Bike ₹10/hr, billed per started hour from your actual entry and exit.',
  },
  {
    icon: '🛡️',
    title: 'Secure & role-based',
    text: 'Drivers manage only their own bookings; admins run entry, exit and slot operations.',
  },
];

export default function Landing() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getSlots();
        if (!cancelled) setSlots(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) setError('Availability preview is unavailable right now.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const counts = useMemo(() => {
    const c = { Available: 0, Reserved: 0, Occupied: 0 };
    slots.forEach((s) => {
      if (c[s.status] !== undefined) c[s.status] += 1;
    });
    return c;
  }, [slots]);

  const primaryHref = isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/register';

  return (
    <div className="landing">
      <header className="landing-nav">
        <div className="container landing-nav-inner">
          <Logo />
          <div className="landing-nav-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            {isAuthenticated ? (
              <Link className="btn btn-primary btn-sm" to={primaryHref}>
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link className="btn btn-ghost btn-sm" to="/login">
                  Login
                </Link>
                <Link className="btn btn-primary btn-sm" to="/register">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="container hero">
          <div className="hero-copy">
            <span className="hero-badge">
              <span className="dot dot-pulse" /> Smart Parking Management System
            </span>
            <h1>
              Find your space.
              <br />
              <span className="gradient-text">Park with ease.</span>
            </h1>
            <p className="hero-sub">
              ParkEase shows you exactly where you can park — by floor, vehicle type and
              live availability — so you never circle the lot again. Book in seconds,
              drive in, and pay only for the hours you actually use.
            </p>
            <div className="hero-ctas">
              {isAuthenticated ? (
                <Link className="btn btn-primary" to={primaryHref}>
                  Go to my dashboard →
                </Link>
              ) : (
                <>
                  <Link className="btn btn-primary" to="/register">
                    Get Started →
                  </Link>
                  <Link className="btn btn-ghost" to="/login">
                    Login
                  </Link>
                </>
              )}
            </div>
            <ul className="hero-points">
              <li>Car ₹30/hr · Bike ₹10/hr</li>
              <li>Minimum 1-hour billing</li>
              <li>No double booking — ever</li>
            </ul>
          </div>

          <div className="hero-panel glass">
            <div className="hero-panel-head row-between">
              <div>
                <p className="hero-panel-title">Parking availability</p>
                <p className="muted hero-panel-sub">Live across all floors</p>
              </div>
              <span className="pill pill-available">
                <span className="dot dot-pulse" /> Live
              </span>
            </div>

            {loading ? (
              <Spinner label="Checking availability…" />
            ) : error ? (
              <p className="hero-panel-error">{error}</p>
            ) : slots.length === 0 ? (
              <p className="hero-panel-error">No slots configured yet.</p>
            ) : (
              <>
                <div className="availability-strip" aria-label="Availability summary">
                  <div className="avail-stat">
                    <strong className="avail-available">{counts.Available}</strong>
                    <span>Available</span>
                  </div>
                  <div className="avail-stat">
                    <strong className="avail-reserved">{counts.Reserved}</strong>
                    <span>Reserved</span>
                  </div>
                  <div className="avail-stat">
                    <strong className="avail-occupied">{counts.Occupied}</strong>
                    <span>Occupied</span>
                  </div>
                </div>

                <div className="mini-lot" aria-hidden="true">
                  {slots.slice(0, 12).map((slot) => (
                    <span
                      key={slot._id}
                      className={`mini-slot mini-${slot.status.toLowerCase()}`}
                      title={`${slot.slotNumber} · ${slot.vehicleType} · ₹${slot.hourlyRate}/hr · ${slot.status}`}
                    >
                      {slot.slotNumber}
                    </span>
                  ))}
                </div>
                <p className="muted mini-lot-note">
                  Each tile is a real bay — green is free, amber is reserved, red is occupied.
                </p>
              </>
            )}
          </div>
        </section>

        <section className="container features">
          <h2 className="features-title">
            Built for drivers. <span className="gradient-text">Run by admins.</span>
          </h2>
          <div className="features-grid">
            {FEATURES.map((f) => (
              <article key={f.title} className="glass glass-hover feature-card">
                <div className="feature-icon" aria-hidden="true">
                  {f.icon}
                </div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="container cta-band">
          <div className="glass cta-inner">
            <h2>Your spot is waiting.</h2>
            <p>Create a free driver account and reserve your first slot in under a minute.</p>
            <div className="hero-ctas">
              {isAuthenticated ? (
                <Link className="btn btn-primary" to={primaryHref}>
                  Open Dashboard →
                </Link>
              ) : (
                <>
                  <Link className="btn btn-primary" to="/register">
                    Get Started →
                  </Link>
                  <Link className="btn btn-ghost" to="/login">
                    Login
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="container row-between">
          <Logo />
          <p className="muted">ParkEase · Find your space. Park with ease.</p>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() =>
              navigate(isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/login')
            }
          >
            {isAuthenticated ? 'Dashboard' : 'Login'}
          </button>
        </div>
      </footer>
    </div>
  );
}
