import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import '../styles/auth.css';

// Shared shell for auth pages: centred glass card on the ambient background.
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <main className="auth-page">
      <section className="auth-card glass" aria-label={title}>
        <div className="auth-head">
          <Logo />
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        {children}
        {footer && <div className="auth-switch">{footer}</div>}
        <p className="auth-switch" style={{ marginTop: 8 }}>
          <Link to="/">← Back to home</Link>
        </p>
      </section>
    </main>
  );
}
