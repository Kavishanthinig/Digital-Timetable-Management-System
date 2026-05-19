import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

const Home = () => {
  const navigate = useNavigate();

  const handleStudentLogin = () => {
    navigate('/login', { state: { defaultRole: 'student' } });
  };

  const handleStaffLogin = () => {
    navigate('/login', { state: { defaultRole: 'staff' } });
  };

  const handleRegister = () => {
    navigate('/register');
  };

  return (
    <div className="home-container">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              <span className="gradient-text">Timetable</span>
              <br />
              Management System
            </h1>
            <p className="hero-subtitle">
              Streamline your academic schedule with our intelligent timetable management solution.
              Perfect for educational institutions, teachers, and students.
            </p>
            <div className="hero-buttons">
              <button className="cta-primary" onClick={handleStudentLogin}>
                Get Started as Student
              </button>
              <button className="cta-secondary" onClick={handleStaffLogin}>
                Staff Login
              </button>
            </div>
          </div>
          <div className="hero-image">
            <div className="calendar-animation">
              📅
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="features-section">
        <h2 className="section-title">Why Choose Our System?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🎓</div>
            <h3>For Students</h3>
            <p>View your personalized timetable anytime, anywhere. Never miss a class with our easy-to-read schedule.</p>
            <ul className="feature-list">
              <li>✓ View weekly schedule</li>
              <li>✓ Check break times</li>
              <li>✓ Track teacher details</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon">👨‍🏫</div>
            <h3>For Teachers</h3>
            <p>Manage your classes efficiently with our intuitive dashboard.</p>
            <ul className="feature-list">
              <li>✓ Create and edit timetable</li>
              <li>✓ View personal schedule</li>
              <li>✓ Manage class assignments</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Key Features</h3>
            <p>Powerful features designed for modern education management.</p>
            <ul className="feature-list">
              <li>✓ Real-time updates</li>
              <li>✓ Role-based access</li>
              <li>✓ Mobile responsive</li>
            </ul>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="how-it-works">
        <h2 className="section-title">How It Works</h2>
        <div className="steps-container">
          <div className="step">
            <div className="step-number">1</div>
            <div className="step-content">
              <h3>Register Your Account</h3>
              <p>Create your account as a Student or Staff member with your email and password.</p>
            </div>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">2</div>
            <div className="step-content">
              <h3>Login to Your Dashboard</h3>
              <p>Access your personalized dashboard based on your role.</p>
            </div>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">3</div>
            <div className="step-content">
              <h3>Manage Your Timetable</h3>
              <p>Staff can create and edit timetables. Students can view their schedules.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="stats-section">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">500+</div>
            <div className="stat-label">Active Students</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">50+</div>
            <div className="stat-label">Teachers</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">1000+</div>
            <div className="stat-label">Classes Managed</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">24/7</div>
            <div className="stat-label">Access Available</div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="cta-section">
        <div className="cta-content">
          <h2>Ready to Get Started?</h2>
          <p>Join thousands of students and teachers using our timetable management system.</p>
          <div className="cta-buttons">
            <button className="cta-primary" onClick={handleStudentLogin}>
              Student Login
            </button>
            <button className="cta-secondary" onClick={handleStaffLogin}>
              Staff Login
            </button>
            <button className="cta-outline" onClick={handleRegister}>
              Create Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;