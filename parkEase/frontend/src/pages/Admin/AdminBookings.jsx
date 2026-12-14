import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getAllBookings,
  entryBooking,
  exitBooking,
  cancelBooking,
} from '../../api/bookingApi.js';
import { BookingStatusPill } from '../../components/BookingCard.jsx';
import Spinner from '../../components/Spinner.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import '../../styles/admin.css';
import '../../styles/bookings.css';

const FILTERS = ['', 'Reserved', 'Active', 'Completed', 'Cancelled'];

function formatTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [filter, setFilter] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [lastExit, setLastExit] = useState(null); // { bookingId, fee } receipt banner

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllBookings();
      const sorted = [...(Array.isArray(data) ? data : [])].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      setBookings(sorted);
    } catch (err) {
      setError(err.message || 'Could not load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(
    () => (filter ? bookings.filter((b) => b.bookingStatus === filter) : bookings),
    [bookings, filter]
  );

  const replace = (updated) =>
    setBookings((prev) => prev.map((b) => (b._id === updated._id ? { ...updated, slot: b.slot } : b)));

  const runAction = async (booking, action, label) => {
    setActionError('');
    setBusyId(booking._id);
    try {
      const updated = await action(booking._id);
      replace(updated);
      if (label === 'exit') {
        setLastExit({ id: booking._id, fee: updated.totalFee, plate: updated.vehicleNumber });
      }
    } catch (err) {
      setActionError(err.message || 'Action failed. Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  const actionsFor = (booking) => {
    const busy = busyId === booking._id;
    const btns = [];
    if (booking.bookingStatus === 'Reserved') {
      btns.push(
        <button
          key="entry"
          type="button"
          className="btn btn-success btn-sm"
          disabled={busy}
          onClick={() => runAction(booking, entryBooking, 'entry')}
        >
          {busy ? '…' : 'Vehicle Entry →'}
        </button>
      );
      btns.push(
        <button
          key="cancel"
          type="button"
          className="btn btn-danger btn-sm"
          disabled={busy}
          onClick={() => runAction(booking, cancelBooking, 'cancel')}
        >
          Cancel
        </button>
      );
    }
    if (booking.bookingStatus === 'Active') {
      btns.push(
        <button
          key="exit"
          type="button"
          className="btn btn-primary btn-sm"
          disabled={busy}
          onClick={() => runAction(booking, exitBooking, 'exit')}
        >
          {busy ? '…' : 'Vehicle Exit · Bill'}
        </button>
      );
    }
    return btns.length ? <div className="row-actions">{btns}</div> : <span className="muted">—</span>;
  };

  return (
    <main className="container page">
      <h1 className="page-title">Booking Management</h1>
      <p className="page-subtitle">
        Simulate vehicle entry and exit. Exit computes the fee
        (ceil(hours) × hourly rate, minimum 1 hour) and frees the slot.
      </p>

      {lastExit && (
        <div className="form-success" role="status">
          Vehicle {lastExit.plate} exited · Fee charged: <strong>₹{lastExit.fee}</strong> · Slot is Available again.
          <button type="button" className="btn btn-ghost btn-sm" style={{ marginLeft: 12 }} onClick={() => setLastExit(null)}>
            Dismiss
          </button>
        </div>
      )}
      {actionError && (
        <div className="form-error" role="alert">
          {actionError}
        </div>
      )}

      <div className="filter-bar">
        <div className="chip-group" role="tablist" aria-label="Booking status filter">
          {FILTERS.map((f) => (
            <button
              key={f || 'all'}
              type="button"
              role="tab"
              aria-selected={filter === f}
              className={`chip${filter === f ? ' chip-active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f || 'All'}
            </button>
          ))}
        </div>
        <span className="muted filter-count">
          {loading ? '' : `${visible.length} booking${visible.length === 1 ? '' : 's'}`}
        </span>
      </div>

      {loading ? (
        <Spinner label="Loading bookings…" />
      ) : error ? (
        <ErrorState title="Could not load bookings" message={error} actionLabel="Try again" onAction={load} />
      ) : visible.length === 0 ? (
        <div className="state-box glass">
          <h3>No {filter ? `${filter.toLowerCase()} ` : ''}bookings found</h3>
          <p>Try a different status filter.</p>
          {filter && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFilter('')}>
              Show all
            </button>
          )}
        </div>
      ) : (
        <section className="glass admin-panel">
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
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((b) => (
                  <tr key={b._id}>
                    <td data-label="Slot">
                      <strong>{b.slot?.slotNumber || '—'}</strong>
                      <span className="cell-sub">Floor {b.slot?.floor ?? '—'} · {b.slot?.vehicleType || ''}</span>
                    </td>
                    <td data-label="Vehicle">
                      {b.vehicleNumber}
                      <span className="cell-sub">{b.vehicleType}</span>
                    </td>
                    <td data-label="Driver">{b.userName || '—'}</td>
                    <td data-label="Status">
                      <BookingStatusPill status={b.bookingStatus} />
                    </td>
                    <td data-label="Entry">{formatTime(b.entryTime)}</td>
                    <td data-label="Exit">{formatTime(b.exitTime)}</td>
                    <td data-label="Fee">
                      {b.bookingStatus === 'Completed' ? (
                        <strong style={{ color: 'var(--success)' }}>₹{b.totalFee}</strong>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td data-label="Actions">{actionsFor(b)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
