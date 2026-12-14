import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyBookings, cancelBooking } from '../api/bookingApi.js';
import BookingCard from '../components/BookingCard.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorState from '../components/ErrorState.jsx';
import '../styles/bookings.css';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyBookings();
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Could not load your bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async (booking) => {
    setActionError('');
    setCancellingId(booking._id);
    try {
      const updated = await cancelBooking(booking._id);
      setBookings((prev) =>
        prev.map((b) => (b._id === booking._id ? { ...updated, slot: b.slot } : b))
      );
    } catch (err) {
      setActionError(err.message || 'Could not cancel this booking.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="container page">
      <h1 className="page-title">My Bookings</h1>
      <p className="page-subtitle">
        Only <strong>Reserved</strong> bookings can be cancelled — once a vehicle is
        parked it is billed until exit.
      </p>

      {actionError && (
        <div className="form-error" role="alert">
          {actionError}
        </div>
      )}

      {loading ? (
        <Spinner label="Loading your bookings…" />
      ) : error ? (
        <ErrorState
          title="Could not load bookings"
          message={error}
          actionLabel="Try again"
          onAction={load}
        />
      ) : bookings.length === 0 ? (
        <div className="state-box glass">
          <h3>No bookings yet</h3>
          <p>Find a parking slot and reserve it — it will appear here.</p>
          <Link className="btn btn-primary btn-sm" to="/find-parking">
            Find Parking →
          </Link>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => (
            <BookingCard
              key={booking._id}
              booking={booking}
              onCancel={handleCancel}
              cancelling={cancellingId === booking._id}
            />
          ))}
        </div>
      )}
    </main>
  );
}
