import { useEffect, useState } from 'react';
import { createBooking } from '../api/bookingApi.js';
import { StatusPill } from './SlotCard.jsx';

// Confirm-and-book dialog for one Available slot.
// Vehicle type is locked to the slot's type (business rule: must match).
// On success the parent receives the reserved slot and updates its list.
export default function BookingModal({ slot, onClose, onBooked, onError }) {
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const plate = vehicleNumber.trim();
    if (!plate) {
      setError('Vehicle number is required (e.g. KA01AB1234).');
      return;
    }
    setSubmitting(true);
    try {
      const booking = await createBooking({
        slotId: slot._id,
        vehicleNumber: plate,
        vehicleType: slot.vehicleType,
      });
      const reservedSlot = booking.slot || { ...slot, status: 'Reserved' };
      if (onBooked) onBooked(reservedSlot, booking);
    } catch (err) {
      const message = err.message || 'Booking failed. Please try again.';
      setError(message);
      if (onError) onError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Book slot ${slot.slotNumber}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card glass">
        <div className="row-between modal-head">
          <div>
            <h2 className="modal-title">Book slot {slot.slotNumber}</h2>
            <p className="muted modal-sub">
              {slot.vehicleType} · Floor {slot.floor} · ₹{slot.hourlyRate}/hr
            </p>
          </div>
          <StatusPill status={slot.status} />
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <div className="field">
            <label htmlFor="vehicleNumber">Vehicle number</label>
            <input
              id="vehicleNumber"
              className="input"
              type="text"
              autoComplete="off"
              placeholder="e.g. KA01AB1234"
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value)}
              aria-invalid={Boolean(error)}
              autoFocus
            />
          </div>

          <div className="field">
            <label htmlFor="vehicleType">Vehicle type</label>
            <input
              id="vehicleType"
              className="input"
              type="text"
              value={`${slot.vehicleType} (slot type)`}
              readOnly
              aria-readonly="true"
            />
            <p className="field-hint">Your vehicle type must match the slot type.</p>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Booking…' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
