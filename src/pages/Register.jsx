import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getError } from '../api/api';

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('devotee');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    adminCode: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const user = await register(
        form.name,
        form.email,
        form.password,
        role,
        form.adminCode
      );
      navigate(user.role === 'admin' ? '/admin' : '/temples', { replace: true });
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1>🛕 DarshanEase</h1>
        <h2>Create Your Account</h2>

        <div className="role-toggle">
          <button
            type="button"
            className={role === 'devotee' ? 'active' : ''}
            onClick={() => setRole('devotee')}
          >
            Devotee
          </button>
          <button
            type="button"
            className={role === 'admin' ? 'active' : ''}
            onClick={() => setRole('admin')}
          >
            Admin
          </button>
        </div>

        {error && <p className="msg error">{error}</p>}

        <form onSubmit={handleRegister}>
          <label>Full Name</label>
          <input type="text" name="name" placeholder="Enter your full name"
                 value={form.name} onChange={handleChange} required />

          <label>Email Address</label>
          <input type="email" name="email" placeholder="Enter your email"
                 value={form.email} onChange={handleChange} required />

          <label>Password</label>
          <input type="password" name="password" placeholder="At least 6 characters"
                 value={form.password} onChange={handleChange}
                 minLength="6" required />

          <label>Confirm Password</label>
          <input type="password" name="confirmPassword" placeholder="Confirm password"
                 value={form.confirmPassword} onChange={handleChange} required />

          {role === 'admin' && (
            <>
              <label>Admin Access Code</label>
              <input type="password" name="adminCode"
                     placeholder="Enter the admin access code"
                     value={form.adminCode} onChange={handleChange} required />
            </>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Creating account…' : `Register as ${role === 'admin' ? 'Admin' : 'Devotee'}`}
          </button>
        </form>

        <p className="switch-link">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;