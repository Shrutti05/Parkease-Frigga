export default function ErrorState({ title, message, actionLabel, onAction }) {
  return (
    <div className="state-box glass" role="alert">
      <h3>{title || 'Something went wrong'}</h3>
      <p>{message || 'Please try again in a moment.'}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
