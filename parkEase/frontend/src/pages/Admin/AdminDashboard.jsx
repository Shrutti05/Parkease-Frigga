import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStats } from '../../api/adminApi.js';
import { getAllBookings } from '../../api/bookingApi.js';
import StatCard from '../../components/StatCard.jsx';
import { BookingStatusPill } from '../../components/BookingCard.jsx';
import Spinner from '../../components/Spinner.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import '../../styles/admin.css';

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [s, all] = await Promise.all([getStats(), getAllBookings()]);
      setStats(s);
      const sorted = [...(Array.isArray(all) ? all : [])].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      setRecent(sorted.slice(0, 5));
    } catch (err) {
      setError(err.message || 'Could not load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error && !stats) {
    return (
      <main className="container page">
        <h1 className="page-title">Admin Dashboard</h1>
        <ErrorState title="Could not load statistics" message={error} actionLabel="Try again" onAction={load} />
      </main>
    );
  }

  return (
    <main className="container page">
      <div className="row-between">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            Lot overview, live statistics and completed-booking revenue.
          </p>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={load} disabled={loading}>
          ↻ Refresh
        </button>
      </div>

      <section className="stats-grid" aria-label="Parking statistics">
        <StatCard icon="🅿️" value={stats?.totalSlots ?? '—'} label="Total Slots" loading={loading} accent="var(--text)" />
        <StatCard icon="🟢" value={stats?.availableSlots ?? '—'} label="Available" loading={loading} accent="var(--success)" />
        <StatCard icon="🟡" value={stats?.reservedSlots ?? '—'} label="Reserved" loading={loading} accent="var(--warning)" />
        <StatCard icon="🔴" value={stats?.occupiedSlots ?? '—'} label="Occupied" loading={loading} accent="var(--danger)" />
        <StatCard
          icon="💰"
          value={stats ? `₹${stats.totalRevenue}` : '—'}
          label="Revenue (Completed)"
          loading={loading}
          accent="var(--accent-violet)"
        />
      </section>

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      <section className="glass admin-panel">
        <div className="row-between admin-panel-head">
          <h2 className="admin-panel-title">Recent bookings</h2>
          <Link className="btn btn-ghost btn-sm" to="/admin/bookings">
            Manage bookings →
          </Link>
        </div>
        {loading && !recent.length ? (
          <Spinner label="Loading statistics…" />
        ) : recent.length === 0 ? (
          <p className="muted" style={{ padding: '12px 4px' }}>
            No bookings yet.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Slot</th>
                  <th>Vehicle</th>
                  <th>Driver</th>
                  <th>Status</th>
                  <th>Entry</th>
                  <th>Exit</th>
                  <th>Fee</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((b) => (
                  <tr key={b._id}>
                    <td data-label="Slot">
                      <strong>{b.slot?.slotNumber || '—'}</strong>
                      <span className="cell-sub">Floor {b.slot?.floor ?? '—'}</span>
                    </td>
                    <td data-label="Vehicle">
                      {b.vehicleNumber}
                      <span className="cell-sub">{b.vehicleType}</span>
                    </td>
                    <td data-label="Driver">{b.userName || '—'}</td>
                    <td data-label="Status">
                      <BookingStatusPill status={b.bookingStatus} />
                    </td>
                    <td data-label="Entry">{formatDateTime(b.entryTime)}</td>
                    <td data-label="Exit">{formatDateTime(b.exitTime)}</td>
                    <td data-label="Fee">
                      {b.bookingStatus === 'Completed' ? (
                        <strong style={{ color: 'var(--success)' }}>₹{b.totalFee}</strong>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
