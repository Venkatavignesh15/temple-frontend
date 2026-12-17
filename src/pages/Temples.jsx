import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getError } from '../api/api';

function Temples() {
  const [temples, setTemples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api
      .get('/temples')
      .then((res) => setTemples(res.data))
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = temples.filter((t) =>
    `${t.name} ${t.location} ${t.deity || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="content">
      <h1>Explore Temples</h1>

      <input
        className="search"
        placeholder="Search by temple, place or deity"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading && <p>Loading temples… (the server may take up to a minute to wake up)</p>}
      {error && <p className="msg error">{error}</p>}
      {!loading && !error && filtered.length === 0 && <p>No temples found.</p>}

      <div className="cards">
        {filtered.map((temple) => (
          <div className="card" key={temple._id}>
            {temple.image && (
              <img className="temple-img" src={temple.image} alt={temple.name} />
            )}
            <h2>{temple.name}</h2>
            <p>{temple.location}</p>
            {temple.deity && <p>Deity: {temple.deity}</p>}
            <Link to={`/temples/${temple._id}`} className="btn">
              View Darshan Slots
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Temples;
