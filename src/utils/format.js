export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

// darshan types (must match the keys in backend/models/Darshan.js)
export const DARSHAN_TYPES = {
  sarva: 'Sarva Darshan',
  vip: 'VIP Darshan',
  senior_citizen: 'Senior Citizen',
};

export const formatType = (t) => DARSHAN_TYPES[t] || t;

export const formatPrice = (p) => (p > 0 ? `₹${p}` : 'Free');
