import React, { useState } from 'react';
import ManageTemples from './ManageTemples.jsx';
import ManageSlots from './ManageSlots.jsx';
import ManageBookings from './ManageBookings.jsx';

const TABS = [
  { id: 'temples', label: 'Temples' },
  { id: 'slots', label: 'Darshan Slots' },
  { id: 'bookings', label: 'Bookings' },
];

function AdminDashboard() {
  const [tab, setTab] = useState('temples');

  return (
    <div className="content">
      <h1>Admin Dashboard</h1>

      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={tab === t.id ? 'active' : ''}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'temples' && <ManageTemples />}
      {tab === 'slots' && <ManageSlots />}
      {tab === 'bookings' && <ManageBookings />}
    </div>
  );
}

export default AdminDashboard;
