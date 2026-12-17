import React, { useState } from 'react';
import ManageTemples from './ManageTemples.jsx';
import ManageSlots from './ManageSlots.jsx';

function AdminDashboard() {
  const [tab, setTab] = useState('temples');

  return (
    <div className="content">
      <h1>Admin Dashboard</h1>

      <div className="tabs">
        <button
          className={tab === 'temples' ? 'active' : ''}
          onClick={() => setTab('temples')}
        >
          Temples
        </button>
        <button
          className={tab === 'slots' ? 'active' : ''}
          onClick={() => setTab('slots')}
        >
          Darshan Slots
        </button>
      </div>

      {tab === 'temples' ? <ManageTemples /> : <ManageSlots />}
    </div>
  );
}

export default AdminDashboard;
