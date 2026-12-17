import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getError } from '../api/api';
import { formatDate, formatType, formatPrice } from '../utils/format';

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/bookings/my')
      .then((res) => setBookings(res.data))
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    setError('');
    try {
      await api.put(`/bookings/${id}/cancel`);
      setBookings(
        bookings.map((b) => (b._id === id ? { ...b, status: 'cancelled' } : b))
      );
    } catch (err) {
      setError(getError(err));
    }
  };

  return (
    <div className="content">
      <h1>My Bookings</h1>
      {loading && <p>Loading…</p>}
      {error && <p className="msg error">{error}</p>}
      {!loading && bookings.length === 0 && (
        <p>You have no bookings yet. <Link to="/temples">Book a darshan</Link></p>
      )}

      <div className="cards">
        {bookings.map((b) => (
          <div className="card" key={b._id}>
            <h3>{b.darshan?.temple?.name || 'Temple unavailable'}</h3>
            {b.darshan?.temple?.location && <p>{b.darshan.temple.location}</p>}
            {b.darshan ? (
              <>
                <p>
                  <span className={`type-badge ${b.darshan.type}`}>
                    {formatType(b.darshan.type)}
                  </span>
                </p>
                <p>{formatDate(b.darshan.date)} · {b.darshan.timeSlot}</p>
              </>
            ) : (
              <p>This slot was removed.</p>
            )}
            <p>
              {b.devotees?.length
                ? b.devotees.map((d) => d.name).join(', ')
                : `${b.persons} person(s)`}
            </p>
            <p>{formatPrice(b.totalAmount || 0)}</p>
            <p><span className={`badge ${b.status}`}>{b.status}</span></p>
            {b.status === 'confirmed' && (
              <button onClick={() => handleCancel(b._id)}>Cancel Booking</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyBookings;
