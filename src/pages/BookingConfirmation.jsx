import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { formatDate, formatType, formatPrice } from '../utils/format';

function BookingConfirmation() {
  const { state } = useLocation();

  // opened directly (page refresh) -> nothing to show
  if (!state?.booking) return <Navigate to="/bookings" replace />;

  const { booking, temple, slot } = state;

  return (
    <div className="content">
      <div className="card confirm-card">
        <h1>🎉 Booking Confirmed</h1>
        <p>Your darshan is booked. Please carry a valid ID.</p>

        <div className="details">
          <p><strong>Booking ID:</strong> {booking._id}</p>
          <p><strong>Temple:</strong> {temple.name}, {temple.location}</p>
          <p><strong>Darshan type:</strong> {formatType(slot.type)}</p>
          <p><strong>Date:</strong> {formatDate(slot.date)}</p>
          <p><strong>Time slot:</strong> {slot.timeSlot}</p>
          <p><strong>Persons:</strong> {booking.persons}</p>
          <ul className="devotee-list">
            {booking.devotees?.map((d, i) => (
              <li key={i}>{d.name}, age {d.age}</li>
            ))}
          </ul>
          <p><strong>Amount:</strong> {formatPrice(booking.totalAmount)}</p>
          <p><strong>Status:</strong> {booking.status}</p>
        </div>

        <Link to="/bookings" className="btn">View My Bookings</Link>
      </div>
    </div>
  );
}

export default BookingConfirmation;
