import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../App.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student'
  });
  const [localError, setLocalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { register, error: authError } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {
    if (formData.password !== formData.confirmPassword) {
      setLocalError('Passwords do not match');
      return false;
    }
    if (formData.password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return false;
    }
    if (!formData.name.trim()) {
      setLocalError('Name is required');
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setLocalError('Please enter a valid email');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSuccessMessage('');

    if (!validateForm()) return;

    setLoading(true);

    const result = await register({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role
    });

    if (result.success) {
      // Show success message
      setSuccessMessage('Registration successful! Redirecting to login...');
      
      // Clear form
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'student'
      });
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } else {
      setLocalError(result.error || authError || 'Registration failed');
    }
    
    setLoading(false);
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <button onClick={handleBackToHome} className="back-home-btn" type="button">
          ← Back to Home
        </button>
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Register to access the timetable system</p>

        {(localError || authError) && (
          <div className="error-message">
            <span>⚠️</span> {localError || authError}
          </div>
        )}

        {successMessage && (
          <div className="success-message">
            <span>✅</span> {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="role-buttons">
            <button
              type="button"
              className={`role-btn ${formData.role === 'student' ? 'active' : ''}`}
              onClick={() => setFormData({...formData, role: 'student'})}
              disabled={loading || successMessage}
            >
              👨‍🎓 Student
            </button>
            <button
              type="button"
              className={`role-btn ${formData.role === 'staff' ? 'active' : ''}`}
              onClick={() => setFormData({...formData, role: 'staff'})}
              disabled={loading || successMessage}
            >
              👨‍🏫 Staff
            </button>
          </div>

          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
              disabled={loading || successMessage}
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
              disabled={loading || successMessage}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Create a password (min. 6 characters)"
              disabled={loading || successMessage}
            />
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              placeholder="Confirm your password"
              disabled={loading || successMessage}
            />
          </div>

          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading || successMessage}
          >
            {loading ? 'Creating account...' : 
             successMessage ? 'Registration Complete' : 'Register'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;