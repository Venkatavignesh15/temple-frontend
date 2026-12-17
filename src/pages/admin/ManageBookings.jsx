import React, { useEffect, useState } from 'react';
import api, { getError } from '../../api/api';
import { formatDate, formatType, formatPrice } from '../../utils/format';

function ManageBookings() {
  const [temples, setTemples] = useState([]);
  const [temple, setTemple] = useState('');
  const [status, setStatus] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/temples').then((res) => setTemples(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const params = {};
    if (temple) params.temple = temple;
    if (status) params.status = status;

    setLoading(true);
    setError('');
    api
      .get('/bookings/admin', { params })
      .then((res) => setBookings(res.data))
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, [temple, status]);

  // group bookings by darshan slot
  const groups = {};
  bookings.forEach((b) => {
    const key = b.darshan?._id || 'removed';
    if (!groups[key]) groups[key] = { slot: b.darshan, items: [] };
    groups[key].items.push(b);
  });

  return (
    <>
      <div className="filters">
        <select value={temple} onChange={(e) => setTemple(e.target.value)}>
          <option value="">All temples</option>
          {temples.map((t) => (
            <option key={t._id} value={t._id}>{t.name}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading && <p>Loading…</p>}
      {error && <p className="msg error">{error}</p>}
      {!loading && !error && bookings.length === 0 && <p>No bookings found.</p>}

      {Object.values(groups).map(({ slot, items }) => {
        const persons = items
          .filter((b) => b.status !== 'cancelled')
          .reduce((sum, b) => sum + b.persons, 0);

        return (
          <div className="booking-group" key={slot?._id || 'removed'}>
            <h2 className="section-title">
              {slot?.temple?.name || 'Removed slot'}
              {slot && (
                <span className="type-badge">{formatType(slot.type)}</span>
              )}
            </h2>
            {slot && (
              <p className="group-sub">
                {formatDate(slot.date)}, {slot.timeSlot}. {persons} person(s) attending.
              </p>
            )}

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Booked by</th>
                    <th>Devotees</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((b) => (
                    <tr key={b._id}>
                      <td>
                        {b.user?.name || 'Deleted user'}
                        <br />
                        <small>{b.user?.email}</small>
                      </td>
                      <td>
                        {b.devotees?.length ? (
                          b.devotees.map((d, i) => (
                            <div key={i}>
                              {d.name} ({d.age}
                              {d.gender ? `, ${d.gender}` : ''})
                            </div>
                          ))
                        ) : (
                          <small>{b.persons} person(s), no details saved</small>
                        )}
                      </td>
                      <td>{formatPrice(b.totalAmount)}</td>
                      <td>
                        <span className={`badge ${b.status}`}>{b.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </>
  );
}

export default ManageBookings;
