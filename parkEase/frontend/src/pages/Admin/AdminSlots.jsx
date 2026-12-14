import { useCallback, useEffect, useState } from 'react';
import { getSlots, createSlot, updateSlot, deleteSlot } from '../../api/slotApi.js';
import { StatusPill } from '../../components/SlotCard.jsx';
import Spinner from '../../components/Spinner.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import '../../styles/admin.css';
import '../../styles/slots.css';

const STATUSES = ['Available', 'Reserved', 'Occupied'];
const emptyForm = { slotNumber: '', floor: '1', vehicleType: 'Car', hourlyRate: '30' };

function rateFor(type) {
  return type === 'Car' ? '30' : '10';
}

export default function AdminSlots() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ floor: '', vehicleType: 'Car', hourlyRate: '', status: 'Available' });
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getSlots();
      const sorted = [...(Array.isArray(data) ? data : [])].sort((a, b) =>
        String(a.slotNumber).localeCompare(String(b.slotNumber), undefined, { numeric: true })
      );
      setSlots(sorted);
    } catch (err) {
      setError(err.message || 'Could not load parking slots.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setActionError('');
    if (!form.slotNumber.trim()) {
      setActionError('Slot number is required.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await createSlot({
        slotNumber: form.slotNumber.trim().toUpperCase(),
        floor: Number(form.floor),
        vehicleType: form.vehicleType,
        hourlyRate: Number(form.hourlyRate),
      });
      setSlots((prev) => [...prev, created].sort((a, b) => String(a.slotNumber).localeCompare(String(b.slotNumber), undefined, { numeric: true })));
      setForm(emptyForm);
    } catch (err) {
      setActionError(err.message || 'Could not create the slot.');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (slot) => {
    setActionError('');
    setEditingId(slot._id);
    setEditForm({
      floor: String(slot.floor),
      vehicleType: slot.vehicleType,
      hourlyRate: String(slot.hourlyRate),
      status: slot.status,
    });
  };

  const handleSaveEdit = async (slot) => {
    setActionError('');
    setBusyId(slot._id);
    try {
      const updated = await updateSlot(slot._id, {
        floor: Number(editForm.floor),
        vehicleType: editForm.vehicleType,
        hourlyRate: Number(editForm.hourlyRate),
        status: editForm.status,
      });
      setSlots((prev) => prev.map((s) => (s._id === slot._id ? updated : s)));
      setEditingId(null);
    } catch (err) {
      setActionError(err.message || 'Could not update the slot.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (slot) => {
    if (!window.confirm(`Delete slot ${slot.slotNumber}? This cannot be undone.`)) return;
    setActionError('');
    setBusyId(slot._id);
    try {
      await deleteSlot(slot._id);
      setSlots((prev) => prev.filter((s) => s._id !== slot._id));
      if (editingId === slot._id) setEditingId(null);
    } catch (err) {
      setActionError(err.message || 'Could not delete the slot.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="container page">
      <h1 className="page-title">Manage Slots</h1>
      <p className="page-subtitle">Add, edit and remove parking bays. Rates: Car ₹30/hr · Bike ₹10/hr.</p>

      {actionError && (
        <div className="form-error" role="alert">
          {actionError}
        </div>
      )}

      <section className="glass admin-panel">
        <h2 className="admin-panel-title" style={{ marginBottom: 16 }}>Add a parking slot</h2>
        <form onSubmit={handleCreate} noValidate>
          <div className="slot-form-grid">
            <div className="field">
              <label htmlFor="slotNumber">Slot number</label>
              <input
                id="slotNumber"
                className="input"
                type="text"
                placeholder="e.g. F3-07"
                value={form.slotNumber}
                onChange={(e) => setForm({ ...form, slotNumber: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="floor">Floor</label>
              <input
                id="floor"
                className="input"
                type="number"
                min="1"
                value={form.floor}
                onChange={(e) => setForm({ ...form, floor: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="vehicleType">Vehicle type</label>
              <select
                id="vehicleType"
                className="input"
                value={form.vehicleType}
                onChange={(e) =>
                  setForm({ ...form, vehicleType: e.target.value, hourlyRate: rateFor(e.target.value) })
                }
              >
                <option value="Car">Car</option>
                <option value="Bike">Bike</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="hourlyRate">Hourly rate (₹)</label>
              <input
                id="hourlyRate"
                className="input"
                type="number"
                min="1"
                value={form.hourlyRate}
                onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
            {submitting ? 'Adding…' : '+ Add Slot'}
          </button>
        </form>
      </section>

      <section className="glass admin-panel">
        <div className="row-between admin-panel-head">
          <h2 className="admin-panel-title">All slots ({slots.length})</h2>
        </div>
        {loading ? (
          <Spinner label="Loading slots…" />
        ) : error ? (
          <ErrorState title="Could not load slots" message={error} actionLabel="Try again" onAction={load} />
        ) : slots.length === 0 ? (
          <p className="muted">No slots yet — add the first one above.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Slot</th>
                  <th>Floor</th>
                  <th>Type</th>
                  <th>Rate</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {slots.map((slot) =>
                  editingId === slot._id ? (
                    <tr key={slot._id}>
                      <td data-label="Slot">
                        <strong>{slot.slotNumber}</strong>
                      </td>
                      <td data-label="Floor">
                        <input
                          className="input"
                          type="number"
                          min="1"
                          style={{ width: 80 }}
                          value={editForm.floor}
                          onChange={(e) => setEditForm({ ...editForm, floor: e.target.value })}
                          aria-label="Floor"
                        />
                      </td>
                      <td data-label="Type">
                        <select
                          className="input"
                          style={{ width: 110 }}
                          value={editForm.vehicleType}
                          onChange={(e) => setEditForm({ ...editForm, vehicleType: e.target.value })}
                          aria-label="Vehicle type"
                        >
                          <option value="Car">Car</option>
                          <option value="Bike">Bike</option>
                        </select>
                      </td>
                      <td data-label="Rate">
                        <input
                          className="input"
                          type="number"
                          min="1"
                          style={{ width: 90 }}
                          value={editForm.hourlyRate}
                          onChange={(e) => setEditForm({ ...editForm, hourlyRate: e.target.value })}
                          aria-label="Hourly rate"
                        />
                      </td>
                      <td data-label="Status">
                        <select
                          className="input"
                          style={{ width: 130 }}
                          value={editForm.status}
                          onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                          aria-label="Status"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td data-label="Actions">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            disabled={busyId === slot._id}
                            onClick={() => handleSaveEdit(slot)}
                          >
                            {busyId === slot._id ? 'Saving…' : 'Save'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            disabled={busyId === slot._id}
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    <tr key={slot._id}>
                      <td data-label="Slot">
                        <strong>{slot.slotNumber}</strong>
                      </td>
                      <td data-label="Floor">{slot.floor}</td>
                      <td data-label="Type">{slot.vehicleType === 'Car' ? '🚗 Car' : '🏍️ Bike'}</td>
                      <td data-label="Rate">₹{slot.hourlyRate}/hr</td>
                      <td data-label="Status">
                        <StatusPill status={slot.status} />
                      </td>
                      <td data-label="Actions">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            disabled={busyId === slot._id}
                            onClick={() => startEdit(slot)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            disabled={busyId === slot._id}
                            onClick={() => handleDelete(slot)}
                          >
                            {busyId === slot._id ? '…' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
