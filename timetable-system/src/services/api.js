import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
};

// Timetable APIs - FIXED DELETE FUNCTION
export const timetableAPI = {
  getTimetable: () => api.get('/timetable'),
  saveTimetable: (data) => api.post('/timetable', data),
  updateEntry: (day, time, data) => api.put(`/timetable/${day}/${time}`, data),
  deleteEntry: (day, time) => api.delete(`/timetable/${day}/${time}`), // Make sure this is correct
};

export default api;