import React, { useEffect, useState } from 'react';
import api, { getError } from '../../api/api';
import { formatDate, formatType, formatPrice, DARSHAN_TYPES } from '../../utils/format';

const emptyForm = { temple: '', type: 'sarva', date: '', timeSlot: '', capacity: '' };
<select name="type" value={form.type} onChange={handleChange}>
  <option value="sarva">Sarva Darshan</option>
  <option value="vip">VIP Darshan</option>
  <option value="senior">Senior Citizen Darshan</option>
</select>

function ManageSlots() {
  const [temples, setTemples] = useState([]);
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const loadSlots = () =>
    api
      .get('/darshans')
      .then((res) => setSlots(res.data))
      .catch((err) => setError(getError(err)));

  useEffect(() => {
    api.get('/temples').then((res) => setTemples(res.data)).catch(() => {});
    loadSlots();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await api.post('/darshans', { ...form, capacity: Number(form.capacity) });
      setSuccess('Slot added');
      setForm(emptyForm);
      loadSlots();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this slot?')) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/darshans/${id}`);
      setSuccess('Slot deleted');
      loadSlots();
    } catch (err) {
      setError(getError(err));
    }
  };

  return (
    <>
      <form className="form-card" onSubmit={handleSubmit}>
        <h2>Add Darshan Slot</h2>
        {error && <p className="msg error">{error}</p>}
        {success && <p className="msg success">{success}</p>}

        <select name="temple" value={form.temple} onChange={handleChange} required>
          <option value="">Select temple</option>
          {temples.map((t) => (
            <option key={t._id} value={t._id}>{t.name}</option>
          ))}
        </select>
        <select name="type" value={form.type} onChange={handleChange} required>
          {Object.entries(DARSHAN_TYPES).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <input type="date" name="date" value={form.date}
               onChange={handleChange} required />
        <input name="timeSlot" placeholder="Time slot, e.g. 6:00 AM - 8:00 AM"
               value={form.timeSlot} onChange={handleChange} required />
        <input type="number" name="capacity" min="1" placeholder="Capacity (seats)"
               value={form.capacity} onChange={handleChange} required />

        <button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Add Slot'}
        </button>
      </form>

      <h2 className="section-title">All Slots</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Temple</th><th>Type</th><th>Date</th><th>Time</th>
              <th>Price</th><th>Booked</th><th></th>
            </tr>
          </thead>
          <tbody>
            {slots.map((s) => (
              <tr key={s._id}>
                <td>{s.temple?.name || 'Deleted temple'}</td>
                <td>{formatType(s.type)}</td>
                <td>{formatDate(s.date)}</td>
                <td>{s.timeSlot}</td>
                <td>{formatPrice(s.price)}</td>
                <td>{s.bookedCount} / {s.capacity}</td>
                <td>
                  <button className="danger" onClick={() => handleDelete(s._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {slots.length === 0 && <p>No slots added yet.</p>}
      </div>
    </>
  );
}

export default ManageSlots;
