import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import StudentTimetable from './components/StudentTimetable';
import StaffDashboard from './components/StaffDashboard';
import PrivateRoute from './components/PrivateRoute';
import Home from './components/Home';
import { AuthProvider } from './context/AuthContext';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected Routes */}
          <Route 
            path="/student" 
            element={
              <PrivateRoute role="student">
                <StudentTimetable />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/staff" 
            element={
              <PrivateRoute role="staff">
                <StaffDashboard />
              </PrivateRoute>
            } 
          />
          
          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;