import { useCallback, useEffect, useMemo, useState } from 'react';
import { getSlots } from '../api/slotApi.js';
import Spinner from '../components/Spinner.jsx';
import ErrorState from '../components/ErrorState.jsx';
import SlotGrid from '../components/SlotGrid.jsx';
import BookingModal from '../components/BookingModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/dashboard.css';
import '../styles/slots.css';

export default function Dashboard() {
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || 'Driver';

  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState(''); // '', 'Car', 'Bike'
  const [selectedSlot, setSelectedSlot] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getSlots(vehicleFilter ? { vehicleType: vehicleFilter } : {});
      setSlots(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Could not load parking slots.');
    } finally {
      setLoading(false);
    }
  }, [vehicleFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const c = { Available: 0, Reserved: 0, Occupied: 0 };
    slots.forEach((s) => {
      if (c[s.status] !== undefined) c[s.status] += 1;
    });
    return c;
  }, [slots]);

  const handleBooked = (updatedSlot) => {
    setSlots((prev) =>
      prev.map((s) => (s._id === updatedSlot._id ? { ...s, ...updatedSlot } : s))
    );
    setSelectedSlot(null);
  };

  return (
    <main className="container page">
      <h1 className="page-title">
        Welcome back, <span className="gradient-text">{firstName}</span> 👋
      </h1>
      <p className="page-subtitle">Here’s what’s happening in the parking lot right now.</p>

      <section className="summary-strip" aria-label="Slot summary">
        <div className="summary-tile glass">
          <span className="summary-tile-icon" aria-hidden="true">🟢</span>
          <div>
            <p className="summary-tile-value" style={{ color: 'var(--success)' }}>
              {loading ? '—' : counts.Available}
            </p>
            <p className="summary-tile-label">Available</p>
          </div>
        </div>
        <div className="summary-tile glass">
          <span className="summary-tile-icon" aria-hidden="true">🟡</span>
          <div>
            <p className="summary-tile-value" style={{ color: 'var(--warning)' }}>
              {loading ? '—' : counts.Reserved}
            </p>
            <p className="summary-tile-label">Reserved</p>
          </div>
        </div>
        <div className="summary-tile glass">
          <span className="summary-tile-icon" aria-hidden="true">🔴</span>
          <div>
            <p className="summary-tile-value" style={{ color: 'var(--danger)' }}>
              {loading ? '—' : counts.Occupied}
            </p>
            <p className="summary-tile-label">Occupied</p>
          </div>
        </div>
      </section>

      <div className="filter-bar">
        <div className="chip-group" role="tablist" aria-label="Vehicle type filter">
          {[
            ['', 'All vehicles'],
            ['Car', '🚗 Cars'],
            ['Bike', '🏍️ Bikes'],
          ].map(([value, label]) => (
            <button
              key={value || 'all'}
              type="button"
              role="tab"
              aria-selected={vehicleFilter === value}
              className={`chip${vehicleFilter === value ? ' chip-active' : ''}`}
              onClick={() => setVehicleFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="muted filter-count">
          {loading ? '' : `${slots.length} slot${slots.length === 1 ? '' : 's'}`}
        </span>
      </div>

      <SlotGrid
        slots={slots}
        loading={loading}
        error={error}
        onBook={(slot) => setSelectedSlot(slot)}
        onRetry={() => {
          setVehicleFilter('');
          load();
        }}
      />

      {selectedSlot && (
        <BookingModal
          slot={selectedSlot}
          onClose={() => setSelectedSlot(null)}
          onBooked={handleBooked}
        />
      )}
    </main>
  );
}
