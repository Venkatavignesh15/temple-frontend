import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
  return (
    <>
      <section className="hero">
        <h1>Experience Divine Darshan</h1>
        <p>Book your temple darshan easily.</p>
        <Link to="/temples" className="btn">Explore Temples</Link>
      </section>

      <section className="features">
        <h2>Why Choose DarshanEase?</h2>
        <div className="cards">
          <div className="card">🙏 Easy Booking</div>
          <div className="card">🛕 Temple Search</div>
          <div className="card">🎟️ Quick Darshan</div>
        </div>
      </section>
    </>
  );
}

export default Home;
