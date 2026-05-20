import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

const API = '/api/rooms';

const emptyForm = { name: '', capacity: '', location: '', availability: true };

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const loadRooms = useCallback(async () => {
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await axios.get(API);
      setRooms(res.data);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load rooms',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditId(null);
  }

  function startEdit(room) {
    setEditId(room.id);
    setForm({
      name: room.name,
      capacity: String(room.capacity),
      location: room.location,
      availability: room.availability,
    });
    setMessage({ type: '', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });

    const payload = {
      name: form.name.trim(),
      capacity: Number(form.capacity),
      location: form.location.trim(),
      availability: form.availability,
    };

    try {
      if (editId) {
        await axios.put(`${API}/${editId}`, payload);
        setMessage({ type: 'success', text: 'Room updated successfully.' });
      } else {
        await axios.post(API, { ...payload, availability: true });
        setMessage({ type: 'success', text: 'Room added successfully.' });
      }
      resetForm();
      await loadRooms();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || (editId ? 'Failed to update room' : 'Failed to add room'),
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this room? Past bookings for this room will also be removed.')) {
      return;
    }
    setMessage({ type: '', text: '' });
    try {
      await axios.delete(`${API}/${id}`);
      if (editId === id) resetForm();
      setRooms((prev) => prev.filter((r) => r.id !== id));
      setMessage({ type: 'success', text: 'Room deleted successfully.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete room',
      });
    }
  }

  return (
    <>
      <h1>Campus Study Rooms</h1>

      {message.text && (
        <p className={message.type === 'success' ? 'success' : 'error'}>{message.text}</p>
      )}

      <div className="box">
        <h2>{editId ? 'Edit Room' : 'Add New Room'}</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label>
            Capacity
            <input
              name="capacity"
              type="number"
              min="1"
              value={form.capacity}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Location
            <input name="location" value={form.location} onChange={handleChange} required />
          </label>
          {editId && (
            <label className="checkbox-label">
              <input
                name="availability"
                type="checkbox"
                checked={form.availability}
                onChange={handleChange}
              />
              Available
            </label>
          )}
          <div className="form-actions">
            <button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : editId ? 'Update Room' : 'Add Room'}
            </button>
            {editId && (
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="box">
        <h2>All Rooms</h2>
        {loading ? (
          <p>Loading rooms...</p>
        ) : rooms.length === 0 ? (
          <p>No rooms yet. Add one above.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Capacity</th>
                <th>Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((room) => (
                <tr key={room.id} className={editId === room.id ? 'row-editing' : ''}>
                  <td>{room.id}</td>
                  <td>{room.name}</td>
                  <td>{room.capacity}</td>
                  <td>{room.location}</td>
                  <td>
                    <span className={room.availability ? 'badge available' : 'badge booked'}>
                      {room.availability ? 'Available' : 'Booked'}
                    </span>
                  </td>
                  <td className="actions">
                    <button type="button" className="btn-edit" onClick={() => startEdit(room)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={() => handleDelete(room.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
