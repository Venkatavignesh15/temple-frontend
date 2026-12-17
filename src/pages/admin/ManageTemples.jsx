import React, { useEffect, useState } from 'react';
import api, { getError } from '../../api/api';

const emptyForm = { name: '', location: '', deity: '', description: '' };

function ManageTemples() {
  const [temples, setTemples] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () =>
    api
      .get('/temples')
      .then((res) => setTemples(res.data))
      .catch((err) => setError(getError(err)));

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    // multipart form because of the image upload
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    if (image) data.append('image', image);

    try {
      await api.post('/temples', data);
      setSuccess('Temple added');
      setForm(emptyForm);
      setImage(null);
      e.target.reset();
      load();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}?`)) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/temples/${id}`);
      setSuccess('Temple deleted');
      load();
    } catch (err) {
      setError(getError(err));
    }
  };

  return (
    <>
      <form className="form-card" onSubmit={handleSubmit}>
        <h2>Add Temple</h2>
        {error && <p className="msg error">{error}</p>}
        {success && <p className="msg success">{success}</p>}

        <input name="name" placeholder="Temple name" value={form.name}
               onChange={handleChange} required />
        <input name="location" placeholder="Location" value={form.location}
               onChange={handleChange} required />
        <input name="deity" placeholder="Deity" value={form.deity}
               onChange={handleChange} />
        <textarea name="description" placeholder="Description" rows="3"
                  value={form.description} onChange={handleChange} />
        <label className="file-label">
          Image (jpg, png or webp, max 2 MB)
          <input type="file" accept="image/jpeg,image/png,image/webp"
                 onChange={(e) => setImage(e.target.files[0])} />
        </label>

        <button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Add Temple'}
        </button>
      </form>

      <h2 className="section-title">All Temples</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Image</th><th>Name</th><th>Location</th><th>Deity</th><th></th></tr>
          </thead>
          <tbody>
            {temples.map((t) => (
              <tr key={t._id}>
                <td>{t.image && <img className="thumb" src={t.image} alt="" />}</td>
                <td>{t.name}</td>
                <td>{t.location}</td>
                <td>{t.deity}</td>
                <td>
                  <button className="danger" onClick={() => handleDelete(t._id, t.name)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {temples.length === 0 && <p>No temples added yet.</p>}
      </div>
    </>
  );
}

export default ManageTemples;
