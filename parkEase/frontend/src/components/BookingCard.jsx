const BOOKING_PILL = {
  Reserved: 'pill-reserved',
  Active: 'pill-active',
  Completed: 'pill-completed',
  Cancelled: 'pill-cancelled',
};

export function BookingStatusPill({ status }) {
  return (
    <span className={`pill ${BOOKING_PILL[status] || 'pill-completed'}`}>
      <span className="dot" />
      {status}
    </span>
  );
}

function formatTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// One driver booking row: slot, vehicle, times, fee, and Cancel when Reserved.
export default function BookingCard({ booking, onCancel, cancelling = false }) {
  const slot = booking.slot || {};
  const canCancel = booking.bookingStatus === 'Reserved';

  return (
    <article className="booking-card glass">
      <div className="booking-card-main">
        <div className="booking-slot-line">
          <span className="booking-slot-number">
            {slot.slotNumber || 'Slot'} · Floor {slot.floor ?? '—'}
          </span>
          <BookingStatusPill status={booking.bookingStatus} />
        </div>
        <p className="booking-meta">
          {booking.vehicleType} · {booking.vehicleNumber}
          <br />
          {booking.bookingStatus === 'Completed' ? (
            <>
              In {formatTime(booking.entryTime)} → Out {formatTime(booking.exitTime)}
            </>
          ) : booking.bookingStatus === 'Active' ? (
            <>Parked since {formatTime(booking.entryTime)}</>
          ) : booking.bookingStatus === 'Reserved' ? (
            <>Booked {formatTime(booking.createdAt)} — awaiting entry</>
          ) : (
            <>Cancelled</>
          )}
        </p>
      </div>

      {booking.bookingStatus === 'Completed' && (
        <p className="booking-fee">₹{booking.totalFee}</p>
      )}

      <div className="booking-actions">
        {canCancel && onCancel ? (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(booking)}
            disabled={cancelling}
          >
            {cancelling ? 'Cancelling…' : 'Cancel Booking'}
          </button>
        ) : booking.bookingStatus === 'Reserved' ? (
          <span className="muted" style={{ fontSize: 13 }}>
            Awaiting admin entry
          </span>
        ) : null}
      </div>
    </article>
  );
}
