import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api, { getError } from '../api/api';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate, formatType, formatPrice, DARSHAN_TYPES } from '../utils/format';

const newDevotee = () => ({ name: '', age: '', gender: 'male' });

function TempleDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [temple, setTemple] = useState(null);
  const [slots, setSlots] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [openSlot, setOpenSlot] = useState(null); // slot id whose booking form is open
  const [devotees, setDevotees] = useState([newDevotee()]);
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

  const toggleForm = (slot) => {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    setError('');
    if (openSlot === slot._id) {
      setOpenSlot(null);
    } else {
      setOpenSlot(slot._id);
      setDevotees([newDevotee()]);
    }
  };

  const updateDevotee = (index, field, value) =>
    setDevotees(devotees.map((d, i) => (i === index ? { ...d, [field]: value } : d)));

  const addDevotee = (seatsLeft) => {
    if (devotees.length >= seatsLeft) return;
    setDevotees([...devotees, newDevotee()]);
  };

  const removeDevotee = (index) =>
    setDevotees(devotees.filter((_, i) => i !== index));

  const handleBook = async (slot) => {
    setError('');

    const clean = devotees.map((d) => ({
      name: d.name.trim(),
      age: Number(d.age),
      gender: d.gender,
    }));

    if (clean.some((d) => !d.name || !d.age || d.age < 1)) {
      setError('Enter a name and age for every devotee');
      return;
    }
    if (slot.type === 'senior_citizen' && clean.some((d) => d.age < 60)) {
      setError('Senior Citizen darshan is only for devotees aged 60 or above');
      return;
    }

    setBookingId(slot._id);
    try {
      const { data } = await api.post('/bookings', {
        darshanId: slot._id,
        devotees: clean,
      });
      navigate('/confirmation', { state: { booking: data, temple, slot } });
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

  const visibleSlots =
    typeFilter === 'all' ? slots : slots.filter((s) => s.type === typeFilter);

  return (
    <div className="content">
      <h1>{temple.name}</h1>
      {temple.image && (
        <img className="temple-banner" src={temple.image} alt={temple.name} />
      )}
      <p>{temple.location}{temple.deity ? ` · ${temple.deity}` : ''}</p>
      {temple.description && <p className="desc">{temple.description}</p>}

      <h2 className="section-title">Available Darshan Slots</h2>

      <div className="tabs">
        <button
          className={typeFilter === 'all' ? 'active' : ''}
          onClick={() => setTypeFilter('all')}
        >
          All
        </button>
        {Object.entries(DARSHAN_TYPES).map(([value, label]) => (
          <button
            key={value}
            className={typeFilter === value ? 'active' : ''}
            onClick={() => setTypeFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p className="msg error">{error}</p>}
      {visibleSlots.length === 0 && <p>No darshan slots found.</p>}

      <div className="slot-list">
        {visibleSlots.map((slot) => {
          const left = slot.capacity - slot.bookedCount;
          const full = left <= 0;
          const isOpen = openSlot === slot._id;

          return (
            <div className="slot-row" key={slot._id}>
              <div>
                <strong>{formatDate(slot.date)}</strong>
                <p>{slot.timeSlot}</p>
                <span className={`type-badge ${slot.type}`}>{formatType(slot.type)}</span>
              </div>

              <div>
                <div className={full ? 'seats full' : 'seats'}>
                  {full ? 'Full' : `${left} seats left`}
                </div>
                <p>{slot.price > 0 ? `${formatPrice(slot.price)} per person` : 'Free'}</p>
              </div>

              <div className="slot-actions">
                <button onClick={() => toggleForm(slot)} disabled={full}>
                  {isOpen ? 'Close' : 'Book Now'}
                </button>
              </div>

              {isOpen && (
                <div className="booking-form">
                  <h3>Devotee details</h3>
                  {slot.type === 'senior_citizen' && (
                    <p className="hint">All devotees must be 60 years or older.</p>
                  )}

                  {devotees.map((d, i) => (
                    <div className="devotee-row" key={i}>
                      <input
                        placeholder={`Devotee ${i + 1} name`}
                        value={d.name}
                        onChange={(e) => updateDevotee(i, 'name', e.target.value)}
                      />
                      <input
                        type="number"
                        min="1"
                        max="120"
                        placeholder="Age"
                        value={d.age}
                        onChange={(e) => updateDevotee(i, 'age', e.target.value)}
                      />
                      <select
                        value={d.gender}
                        onChange={(e) => updateDevotee(i, 'gender', e.target.value)}
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                      {devotees.length > 1 && (
                        <button
                          type="button"
                          className="danger"
                          onClick={() => removeDevotee(i)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}

                  <div className="form-footer">
                    <button
                      type="button"
                      onClick={() => addDevotee(left)}
                      disabled={devotees.length >= left}
                    >
                      Add another devotee
                    </button>
                    <strong>
                      Total: {slot.price > 0 ? `₹${slot.price * devotees.length}` : 'Free'}
                    </strong>
                    <button
                      type="button"
                      onClick={() => handleBook(slot)}
                      disabled={bookingId === slot._id}
                    >
                      {bookingId === slot._id ? 'Booking…' : 'Confirm Booking'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TempleDetails;
