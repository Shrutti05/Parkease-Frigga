import SlotCard from './SlotCard.jsx';
import Spinner from './Spinner.jsx';
import ErrorState from './ErrorState.jsx';

// Responsive grid of SlotCards with the shared loading / error / empty states,
// so every slot list (driver dashboard, find parking, admin) behaves the same.
export default function SlotGrid({ slots, loading, error, onBook, onRetry, bookingId }) {
  if (loading) {
    return <Spinner label="Loading parking slots…" />;
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load slots"
        message={error}
        actionLabel="Try again"
        onAction={onRetry}
      />
    );
  }

  if (!slots || slots.length === 0) {
    return (
      <div className="state-box glass">
        <h3>No slots match your filters</h3>
        <p>Try a different floor, vehicle type or status — or clear the search.</p>
        {onRetry && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onRetry}>
            Clear filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="slot-grid">
      {slots.map((slot) => (
        <SlotCard
          key={slot._id}
          slot={slot}
          onBook={onBook}
          booking={bookingId === slot._id}
        />
      ))}
    </div>
  );
}
