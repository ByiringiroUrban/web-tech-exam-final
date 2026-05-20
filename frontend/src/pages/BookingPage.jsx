import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

const BOOKINGS_API = '/api/bookings';
const ROOMS_API = '/api/rooms';

const emptyForm = {
  studentName: '',
  studentId: '',
  roomId: '',
  bookingDate: '',
};

export default function BookingPage() {
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [roomsRes, bookingsRes] = await Promise.all([
        axios.get(ROOMS_API),
        axios.get(BOOKINGS_API),
      ]);
      setRooms(roomsRes.data);
      setBookings(bookingsRes.data);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load data',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });
    try {
      await axios.post(BOOKINGS_API, {
        studentName: form.studentName.trim(),
        studentId: form.studentId.trim(),
        roomId: Number(form.roomId),
        bookingDate: form.bookingDate,
      });
      setMessage({ type: 'success', text: 'Booking created successfully.' });
      setForm(emptyForm);
      await loadData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Booking failed',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(id) {
    setMessage({ type: '', text: '' });
    try {
      await axios.delete(`${BOOKINGS_API}/${id}`);
      setBookings((prev) => prev.filter((b) => b.id !== id));
      setMessage({ type: 'success', text: 'Booking cancelled.' });
      await loadData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Cancel failed',
      });
    }
  }

  async function handleRelease(id) {
    setMessage({ type: '', text: '' });
    try {
      const res = await axios.put(`${BOOKINGS_API}/release/${id}`);
      setBookings((prev) => prev.map((b) => (b.id === id ? res.data : b)));
      setMessage({ type: 'success', text: 'Room released successfully.' });
      await loadData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Release failed',
      });
    }
  }

  const availableRooms = rooms.filter((r) => r.availability);

  return (
    <>
      <h1>Book a Study Room</h1>

      {message.text && (
        <p className={message.type === 'success' ? 'success' : 'error'}>{message.text}</p>
      )}

      <section className="box">
        <h2>New Booking</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Student Name
            <input
              name="studentName"
              value={form.studentName}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Student ID
            <input name="studentId" value={form.studentId} onChange={handleChange} required />
          </label>
          <label>
            Room
            <select name="roomId" value={form.roomId} onChange={handleChange} required>
              <option value="">Select a room</option>
              {availableRooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name} — {room.location} (cap. {room.capacity})
                </option>
              ))}
            </select>
          </label>
          <label>
            Booking Date
            <input
              name="bookingDate"
              type="date"
              value={form.bookingDate}
              onChange={handleChange}
              required
            />
          </label>
          <button type="submit" disabled={submitting || availableRooms.length === 0}>
            {submitting ? 'Booking...' : 'Book Room'}
          </button>
          {availableRooms.length === 0 && !loading && (
            <p className="hint">No available rooms right now.</p>
          )}
        </form>
      </section>

      <section className="box">
        <h2>All Bookings</h2>
        {loading ? (
          <p>Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <p>No bookings yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Student ID</th>
                <th>Room</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.studentName}</td>
                  <td>{booking.studentId}</td>
                  <td>{booking.room?.name ?? '—'}</td>
                  <td>{booking.bookingDate}</td>
                  <td>
                    <span className={booking.released ? 'badge available' : 'badge booked'}>
                      {booking.released ? 'Released' : 'Active'}
                    </span>
                  </td>
                  <td className="actions">
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={() => handleCancel(booking.id)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleRelease(booking.id)}
                      disabled={booking.released}
                    >
                      Release
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
