import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api, { getError } from '../api/api';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils/format';

function TempleDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [temple, setTemple] = useState(null);
  const [slots, setSlots] = useState([]);
  const [persons, setPersons] = useState({}); // { slotId: number }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingId, setBookingId] = useState(null); // slot being booked

  const loadData = () =>
    Promise.all([
      api.get(`/temples/${id}`),
      api.get('/darshans', { params: { temple: id } }),
    ]);

  useEffect(() => {
    loadData()
      .then(([t, d]) => {
        setTemple(t.data);
        setSlots(d.data);
      })
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleBook = async (slot) => {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    setError('');
    setBookingId(slot._id);
    try {
      const count = Number(persons[slot._id]) || 1;
      const { data } = await api.post('/bookings', {
        darshanId: slot._id,
        persons: count,
      });
      navigate('/confirmation', {
        state: { booking: data, temple, slot, persons: count },
      });
    } catch (err) {
      setError(getError(err));
      // refresh seat counts in case someone else booked
      loadData().then(([, d]) => setSlots(d.data)).catch(() => {});
    } finally {
      setBookingId(null);
    }
  };

  if (loading) return <div className="content"><p>Loading…</p></div>;
  if (!temple) {
    return (
      <div className="content">
        <p className="msg error">{error || 'Temple not found'}</p>
      </div>
    );
  }

  return (
    <div className="content">
      <h1>{temple.name}</h1>
      {temple.image && (
        <img className="temple-banner" src={temple.image} alt={temple.name} />
      )}
      <p>{temple.location}{temple.deity ? ` · ${temple.deity}` : ''}</p>
      {temple.description && <p className="desc">{temple.description}</p>}

      <h2 className="section-title">Available Darshan Slots</h2>
      {error && <p className="msg error">{error}</p>}
      {slots.length === 0 && <p>No darshan slots have been added yet.</p>}

      <div className="slot-list">
        {slots.map((slot) => {
          const left = slot.capacity - slot.bookedCount;
          const full = left <= 0;
          return (
            <div className="slot-row" key={slot._id}>
              <div>
                <strong>{formatDate(slot.date)}</strong>
                <p>{slot.timeSlot}</p>
              </div>
              <div className={full ? 'seats full' : 'seats'}>
                {full ? 'Full' : `${left} seats left`}
              </div>
              <div className="slot-actions">
                <input
                  type="number"
                  min="1"
                  max={Math.max(left, 1)}
                  value={persons[slot._id] || 1}
                  onChange={(e) =>
                    setPersons({ ...persons, [slot._id]: e.target.value })
                  }
                  disabled={full}
                  aria-label="Number of persons"
                />
                <button
                  onClick={() => handleBook(slot)}
                  disabled={full || bookingId === slot._id}
                >
                  {bookingId === slot._id ? 'Booking…' : 'Book Now'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TempleDetails;
