import { Link } from 'react-router-dom';

export default function Logo({ compact = false }) {
  return (
    <Link to="/" className="logo" aria-label="ParkEase home">
      <span className="logo-badge">P</span>
      {!compact && (
        <span className="logo-word">
          Park<span className="gradient-text">Ease</span>
        </span>
      )}
    </Link>
  );
}
