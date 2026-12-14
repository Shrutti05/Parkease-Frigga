import { useCallback, useEffect, useMemo, useState } from 'react';
import { getSlots } from '../api/slotApi.js';
import SlotGrid from '../components/SlotGrid.jsx';
import BookingModal from '../components/BookingModal.jsx';
import '../styles/dashboard.css';
import '../styles/slots.css';

const STATUSES = ['', 'Available', 'Reserved', 'Occupied'];

export default function FindParking() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [floor, setFloor] = useState('');
  const [status, setStatus] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getSlots({
        search: search.trim(),
        vehicleType,
        floor,
        status,
      });
      setSlots(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Could not load parking slots.');
    } finally {
      setLoading(false);
    }
  }, [search, vehicleType, floor, status]);

  // Debounce search typing slightly.
  useEffect(() => {
    const t = setTimeout(load, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  const floors = useMemo(
    () => [...new Set(slots.map((s) => s.floor))].sort((a, b) => a - b),
    [slots]
  );

  const clearFilters = () => {
    setSearch('');
    setVehicleType('');
    setFloor('');
    setStatus('');
  };

  const handleBooked = (updatedSlot) => {
    setSlots((prev) =>
      prev.map((s) => (s._id === updatedSlot._id ? { ...s, ...updatedSlot } : s))
    );
    setSelectedSlot(null);
  };

  return (
    <main className="container page">
      <h1 className="page-title">Find Parking</h1>
      <p className="page-subtitle">Search every bay and reserve the one that fits your vehicle.</p>

      <div className="filter-bar">
        <input
          className="input filter-search"
          type="search"
          placeholder="Search slot number… e.g. F1-03"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search by slot number"
        />
        <div className="chip-group" role="tablist" aria-label="Vehicle type filter">
          {[
            ['', 'All'],
            ['Car', '🚗 Car'],
            ['Bike', '🏍️ Bike'],
          ].map(([value, label]) => (
            <button
              key={value || 'all'}
              type="button"
              role="tab"
              aria-selected={vehicleType === value}
              className={`chip${vehicleType === value ? ' chip-active' : ''}`}
              onClick={() => setVehicleType(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <select
          className="input"
          value={floor}
          onChange={(e) => setFloor(e.target.value)}
          aria-label="Filter by floor"
        >
          <option value="">All floors</option>
          {floors.map((f) => (
            <option key={f} value={f}>
              Floor {f}
            </option>
          ))}
        </select>
        <select
          className="input"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
        >
          {STATUSES.map((s) => (
            <option key={s || 'all'} value={s}>
              {s || 'All statuses'}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
          Clear
        </button>
      </div>

      <SlotGrid
        slots={slots}
        loading={loading}
        error={error}
        onBook={(slot) => setSelectedSlot(slot)}
        onRetry={clearFilters}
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
