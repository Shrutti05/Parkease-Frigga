import { useAuth } from '../context/AuthContext.jsx';

const TYPE_ICON = { Car: '🚗', Bike: '🏍️' };
const TYPE_LABEL = { Car: 'Car', Bike: 'Bike' };

// Status -> pill class + label (slot statuses: Available / Reserved / Occupied)
const STATUS_META = {
  Available: { pill: 'pill-available', label: 'Available', pulse: true, hint: 'Ready to book' },
  Reserved: { pill: 'pill-reserved', label: 'Reserved', pulse: false, hint: 'Booked — entry pending' },
  Occupied: { pill: 'pill-occupied', label: 'Occupied', pulse: false, hint: 'Vehicle parked' },
};

export function StatusPill({ status }) {
  const meta = STATUS_META[status] || STATUS_META.Available;
  return (
    <span className={`pill ${meta.pill}`}>
      <span className={`dot${meta.pulse ? ' dot-pulse' : ''}`} />
      {meta.label}
    </span>
  );
}

// Premium parking-slot card: number, vehicle type, floor, hourly price, status.
// Available cards are clickable (opens booking); others are visually muted.
export default function SlotCard({ slot, onBook, booking = false }) {
  const { isAdmin } = useAuth();
  const meta = STATUS_META[slot.status] || STATUS_META.Available;
  const bookable = slot.status === 'Available' && !isAdmin;

  return (
    <article
      className={`slot-card glass${bookable ? ' slot-card-bookable glass-hover' : ''}${
        slot.status !== 'Available' ? ' slot-card-unavailable' : ''
      }`}
    >
      <div className="slot-card-top">
        <span className="slot-type-icon" aria-hidden="true">
          {TYPE_ICON[slot.vehicleType] || '🅿️'}
        </span>
        <StatusPill status={slot.status} />
      </div>

      <p className="slot-number">{slot.slotNumber}</p>
      <p className="slot-meta">
        {TYPE_LABEL[slot.vehicleType] || slot.vehicleType} · Floor {slot.floor}
      </p>
      <p className="slot-hint">{meta.hint}</p>

      <div className="slot-card-foot row-between">
        <p className="slot-price">
          ₹{slot.hourlyRate}
          <span className="slot-price-unit">/hr</span>
        </p>
        {bookable && onBook ? (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onBook(slot)}
            disabled={booking}
          >
            {booking ? 'Booking…' : 'Book Now'}
          </button>
        ) : (
          <span className="slot-locked" aria-hidden="true">
            {slot.status === 'Available' ? '—' : '🔒'}
          </span>
        )}
      </div>
    </article>
  );
}
