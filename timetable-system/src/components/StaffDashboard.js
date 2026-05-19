import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { timetableAPI } from '../services/api';
import '../App.css';

const StaffDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [timetable, setTimetable] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [selectedTime, setSelectedTime] = useState('');
  const [subject, setSubject] = useState('');
  const [teacher, setTeacher] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('CSE');
  const [selectedSection, setSelectedSection] = useState('A');
  const [editingCell, setEditingCell] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [viewMode, setViewMode] = useState('manage');
  const [notifyStudents, setNotifyStudents] = useState(true);

  const departments = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'];
  const sections = ['A', 'B', 'C', 'D'];

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const timeSlots = [
    '9:00 - 10:00',
    '10:00 - 11:00',
    '11:00 - 11:15',
    '11:15 - 12:15',
    '12:15 - 1:15',
    '1:15 - 2:15',
    '2:15 - 3:15',
    '3:15 - 4:15'
  ];

  // Department-specific staff and subjects mapping
  const departmentStaff = {
    CSE: {
      teachers: ['Dr. Suganya A', 'Prof. Anand H', 'Dr. Mohan A', 'Prof. Aruna Sree', 'Dr. Nithya K'],
      subjects: ['ST', 'OOAD', 'SPM', 'CCS', 'SS', 'ST Lab', 'OOAD Lab', 'SPM Lab', 'Data Structures', 'Algorithms', 'DBMS', 'CN']
    },
    ECE: {
      teachers: ['Dr. Rajesh K', 'Prof. Priya M', 'Dr. Senthil N', 'Prof. Kavitha R', 'Dr. Prakash S'],
      subjects: ['Digital Electronics', 'Signal Processing', 'VLSI', 'Communication Systems', 'Microprocessors', 'Embedded Systems', 'Networks']
    },
    EEE: {
      teachers: ['Dr. Kumar V', 'Prof. Deepa L', 'Dr. Ramesh C', 'Prof. Lakshmi S', 'Dr. Vijay M'],
      subjects: ['Power Systems', 'Control Systems', 'Electrical Machines', 'Power Electronics', 'Renewable Energy', 'Circuit Theory']
    },
    MECH: {
      teachers: ['Dr. Suresh K', 'Prof. Ravi T', 'Dr. Mani G', 'Prof. Karthik S', 'Dr. Venkatesh R'],
      subjects: ['Thermodynamics', 'Fluid Mechanics', 'Manufacturing', 'CAD/CAM', 'Dynamics', 'Heat Transfer', 'Materials Science']
    },
    CIVIL: {
      teachers: ['Dr. Anand P', 'Prof. Selvi R', 'Dr. Murugan K', 'Prof. Uma M', 'Dr. Ganesh S'],
      subjects: ['Structural Analysis', 'Geotechnical Engineering', 'Transportation', 'Environmental Engineering', 'Surveying', 'Concrete Technology']
    },
    IT: {
      teachers: ['Dr. Bharathi V', 'Prof. Senthil Kumar', 'Dr. Geetha R', 'Prof. Praveen K', 'Dr. Uma S'],
      subjects: ['Web Technologies', 'Cloud Computing', 'IoT', 'Cyber Security', 'Data Science', 'AI/ML', 'Blockchain']
    }
  };

  // Get current department's staff and subjects
  const currentTeachers = departmentStaff[selectedDepartment]?.teachers || departmentStaff.CSE.teachers;
  const currentSubjects = departmentStaff[selectedDepartment]?.subjects || departmentStaff.CSE.subjects;

  useEffect(() => {
    fetchTimetable();
  }, [selectedDepartment, selectedSection]);

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      // Create a unique key for each department and section
      const storageKey = `timetable_${selectedDepartment}_${selectedSection}`;
      const storedTimetable = localStorage.getItem(storageKey);
      
      if (storedTimetable) {
        setTimetable(JSON.parse(storedTimetable));
      } else {
        // Generate default timetable for this department
        generateDefaultTimetable();
      }
      setMessage({ type: '', text: '' });
    } catch (error) {
      console.error('Failed to load timetable:', error);
      setMessage({ type: 'error', text: 'Failed to load timetable' });
    } finally {
      setLoading(false);
    }
  };

  const generateDefaultTimetable = () => {
    const defaultTimetable = {};
    const deptTeachers = departmentStaff[selectedDepartment]?.teachers || departmentStaff.CSE.teachers;
    const deptSubjects = departmentStaff[selectedDepartment]?.subjects || departmentStaff.CSE.subjects;
    
    days.forEach(day => {
      defaultTimetable[day] = {};
      timeSlots.forEach(slot => {
        const isBreak = slot === '11:00 - 11:15';
        const isLunch = slot === '1:15 - 2:15';
        
        if (!isBreak && !isLunch) {
          // Randomly assign subjects and teachers for demonstration
          const randomSubject = deptSubjects[Math.floor(Math.random() * deptSubjects.length)];
          const randomTeacher = deptTeachers[Math.floor(Math.random() * deptTeachers.length)];
          defaultTimetable[day][slot] = { subject: randomSubject, teacher: randomTeacher };
        }
      });
    });
    
    setTimetable(defaultTimetable);
    saveTimetableToStorage(defaultTimetable);
  };

  const saveTimetableToStorage = (data) => {
    const storageKey = `timetable_${selectedDepartment}_${selectedSection}`;
    localStorage.setItem(storageKey, JSON.stringify(data));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const notifyStudentsOfChange = async (changeType, details) => {
    try {
      const notification = {
        department: selectedDepartment,
        section: selectedSection,
        changeType,
        details,
        timestamp: new Date().toISOString(),
        updatedBy: user?.name
      };
      
      const notifications = JSON.parse(localStorage.getItem('timetable_notifications') || '[]');
      notifications.unshift(notification);
      if (notifications.length > 50) notifications.pop();
      localStorage.setItem('timetable_notifications', JSON.stringify(notifications));
      localStorage.setItem('timetable_last_updated', new Date().toISOString());
      
      console.log('Notification sent:', notification);
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  };

  const handleAddEntry = async () => {
    if (!selectedDay || !selectedTime || !subject || !teacher) {
      showMessage('error', 'Please fill in all fields');
      return;
    }

    const isBreak = selectedTime === '11:00 - 11:15';
    const isLunch = selectedTime === '1:15 - 2:15';

    if (isBreak || isLunch) {
      showMessage('error', 'Cannot schedule classes during break or lunch time');
      return;
    }

    try {
      setSaving(true);
      const updatedTimetable = { ...timetable };
      if (!updatedTimetable[selectedDay]) updatedTimetable[selectedDay] = {};
      updatedTimetable[selectedDay][selectedTime] = { subject, teacher };
      
      setTimetable(updatedTimetable);
      saveTimetableToStorage(updatedTimetable);
      
      setSubject('');
      setTeacher('');
      setSelectedTime('');
      showMessage('success', 'Entry added successfully!');
      
      if (notifyStudents) {
        await notifyStudentsOfChange('ADD', { day: selectedDay, time: selectedTime, subject, teacher });
      }
    } catch (error) {
      console.error('Add error:', error);
      showMessage('error', 'Failed to add entry');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (day, time, data) => {
    setSelectedDay(day);
    setSelectedTime(time);
    setSubject(data.subject);
    setTeacher(data.teacher);
    setEditingCell({ day, time, subject: data.subject, teacher: data.teacher });
    setViewMode('manage');
  };

  const handleUpdate = async () => {
    if (!subject || !teacher) {
      showMessage('error', 'Please fill in all fields');
      return;
    }

    try {
      setSaving(true);
      const updatedTimetable = { ...timetable };
      updatedTimetable[selectedDay][selectedTime] = { subject, teacher };
      
      setTimetable(updatedTimetable);
      saveTimetableToStorage(updatedTimetable);
      
      setSubject('');
      setTeacher('');
      setSelectedTime('');
      setEditingCell(null);
      showMessage('success', 'Entry updated successfully!');
      
      if (notifyStudents) {
        await notifyStudentsOfChange('UPDATE', { 
          day: selectedDay, 
          time: selectedTime, 
          newSubject: subject,
          newTeacher: teacher
        });
      }
    } catch (error) {
      console.error('Update error:', error);
      showMessage('error', 'Failed to update entry');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (day, time, cellData) => {
    if (!window.confirm('Are you sure you want to delete this entry?')) return;

    try {
      setSaving(true);
      const updatedTimetable = { ...timetable };
      delete updatedTimetable[day][time];
      
      setTimetable(updatedTimetable);
      saveTimetableToStorage(updatedTimetable);
      showMessage('success', 'Entry deleted successfully!');
      
      if (notifyStudents) {
        await notifyStudentsOfChange('DELETE', { day, time, subject: cellData?.subject, teacher: cellData?.teacher });
      }
    } catch (error) {
      console.error('Delete error:', error);
      showMessage('error', 'Failed to delete entry');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = () => {
    saveTimetableToStorage(timetable);
    showMessage('success', 'Timetable saved successfully!');
  };

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getTeacherSchedule = () => {
    const scheduleByDay = {};
    days.forEach(day => { scheduleByDay[day] = []; });
    
    if (!timetable || Object.keys(timetable).length === 0 || !user?.name) {
      return scheduleByDay;
    }
    
    const currentTeacherName = user.name.toLowerCase().trim();
    
    days.forEach(day => {
      timeSlots.forEach(time => {
        const isBreak = time === '11:00 - 11:15';
        const isLunch = time === '1:15 - 2:15';
        
        if (!isBreak && !isLunch && timetable[day] && timetable[day][time]) {
          const cellData = timetable[day][time];
          if (cellData && cellData.teacher && cellData.teacher.toLowerCase().trim() === currentTeacherName) {
            scheduleByDay[day].push({
              time,
              subject: cellData.subject || 'Unknown',
              teacher: cellData.teacher,
              department: selectedDepartment,
              section: selectedSection
            });
          }
        }
      });
    });
    
    return scheduleByDay;
  };

  const getTotalHours = () => {
    if (!timetable || Object.keys(timetable).length === 0 || !user?.name) return 0;
    
    const currentTeacherName = user.name.toLowerCase().trim();
    let count = 0;
    
    days.forEach(day => {
      timeSlots.forEach(time => {
        const isBreak = time === '11:00 - 11:15';
        const isLunch = time === '1:15 - 2:15';
        
        if (!isBreak && !isLunch && timetable[day] && timetable[day][time]) {
          const cellData = timetable[day][time];
          if (cellData && cellData.teacher && cellData.teacher.toLowerCase().trim() === currentTeacherName) {
            count++;
          }
        }
      });
    });
    
    return count;
  };

  const refreshSchedule = () => {
    fetchTimetable();
    showMessage('success', 'Schedule refreshed!');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading timetable...</p>
      </div>
    );
  }

  const teacherSchedule = getTeacherSchedule();
  const totalHours = getTotalHours();

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="navbar-content">
          <div className="navbar-brand">
            <span style={{ fontSize: '24px' }}>📅</span>
            <h2>Timetable<span>System</span></h2>
          </div>
          <div className="navbar-user">
            <div className="user-info">
              <div className="user-avatar">{getInitials(user?.name || 'Staff')}</div>
              <div>
                <div>{user?.name}</div>
                <small>Staff</small>
              </div>
            </div>
            <div className="view-toggle">
              <button className={`toggle-btn ${viewMode === 'manage' ? 'active' : ''}`} onClick={() => setViewMode('manage')}>
                📋 Manage Timetable
              </button>
              <button className={`toggle-btn ${viewMode === 'my-schedule' ? 'active' : ''}`} onClick={() => setViewMode('my-schedule')}>
                👨‍🏫 My Schedule
              </button>
            </div>
            <button onClick={handleLogout} className="logout-btn">
              <span>🚪</span> Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="timetable-container">
        {message.text && (
          <div className={`message-banner ${message.type}`}>
            {message.type === 'success' ? '✅' : '⚠️'} {message.text}
          </div>
        )}

        {/* Department and Section Selector */}
        <div className="dept-section-selector">
          <div className="selector-group">
            <label>📚 Department:</label>
            <select value={selectedDepartment} onChange={(e) => setSelectedDepartment(e.target.value)}>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
          <div className="selector-group">
            <label>📌 Section:</label>
            <select value={selectedSection} onChange={(e) => setSelectedSection(e.target.value)}>
              {sections.map(sec => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
          </div>
          <div className="selector-group">
            <label>
              <input type="checkbox" checked={notifyStudents} onChange={(e) => setNotifyStudents(e.target.checked)} />
              🔔 Notify Students on Changes
            </label>
          </div>
        </div>

        {viewMode === 'manage' ? (
          <>
            <div className="control-panel">
              <h2>Timetable Management - {selectedDepartment} - Section {selectedSection}</h2>
              
              <div className="control-grid">
                <div className="control-item">
                  <label>📅 Select Day</label>
                  <select value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)} disabled={saving}>
                    {days.map(day => (<option key={day} value={day}>{day}</option>))}
                  </select>
                </div>

                <div className="control-item">
                  <label>⏰ Select Time</label>
                  <select value={selectedTime} onChange={(e) => setSelectedTime(e.target.value)} disabled={saving}>
                    <option value="">Select time slot</option>
                    {timeSlots.map(slot => (<option key={slot} value={slot}>{slot}</option>))}
                  </select>
                </div>

                <div className="control-item">
                  <label>📖 Subject</label>
                  <input 
                    type="text" 
                    value={subject} 
                    onChange={(e) => setSubject(e.target.value)} 
                    placeholder="Enter subject" 
                    disabled={saving} 
                    list="subjects"
                  />
                  <datalist id="subjects">
                    {currentSubjects.map(sub => (<option key={sub} value={sub} />))}
                  </datalist>
                </div>

                <div className="control-item">
                  <label>👨‍🏫 Teacher</label>
                  <input 
                    type="text" 
                    value={teacher} 
                    onChange={(e) => setTeacher(e.target.value)} 
                    placeholder="Enter teacher name" 
                    disabled={saving} 
                    list="teachers"
                  />
                  <datalist id="teachers">
                    {currentTeachers.map(teach => (<option key={teach} value={teach} />))}
                  </datalist>
                </div>
              </div>

              <div className="action-buttons">
                {editingCell ? (
                  <button onClick={handleUpdate} className="primary-btn" disabled={saving}>
                    <span>📝</span> {saving ? 'Updating...' : 'Update Entry'}
                  </button>
                ) : (
                  <button onClick={handleAddEntry} className="primary-btn" disabled={saving}>
                    <span>➕</span> {saving ? 'Adding...' : 'Add Entry'}
                  </button>
                )}
                <button onClick={handleSave} className="success-btn" disabled={saving}>
                  <span>💾</span> {saving ? 'Saving...' : 'Save Timetable'}
                </button>
              </div>
            </div>

            <div className="timetable-card">
              <div className="timetable-header">
                <h1>{selectedDepartment} - Section {selectedSection} Timetable</h1>
                <p>Staff Management Dashboard</p>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="timetable-table">
                  <thead>
                    <tr><th>Time</th>{days.map(day => (<th key={day}>{day}</th>))}</tr>
                  </thead>
                  <tbody>
                    {timeSlots.map((slot, index) => {
                      const isBreak = slot === '11:00 - 11:15';
                      const isLunch = slot === '1:15 - 2:15';
                      return (
                        <tr key={index} className={isBreak ? 'break-row' : isLunch ? 'lunch-row' : ''}>
                          <td><div className="time-slot"><span>⏰</span> {slot}</div></td>
                          {days.map(day => {
                            const cellData = timetable[day]?.[slot];
                            if (isBreak) return <td key={day}>☕ Morning Break</td>;
                            if (isLunch) return <td key={day}>🍱 Lunch Break</td>;
                            return (
                              <td key={day}>
                                {cellData ? (
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div className="class-info">
                                      <span className="subject-name">{cellData.subject}</span>
                                      <span className="teacher-name">👨‍🏫 {cellData.teacher}</span>
                                    </div>
                                    <div>
                                      <button onClick={() => handleEdit(day, slot, cellData)} className="edit-btn" disabled={saving}>✏️</button>
                                      <button onClick={() => handleDelete(day, slot, cellData)} className="delete-btn" disabled={saving}>🗑️</button>
                                    </div>
                                  </div>
                                ) : <span style={{ color: '#cbd5e0' }}>—</span>}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="teacher-schedule-card">
            <div className="schedule-header">
              <h1>👨‍🏫 {user?.name}'s Teaching Schedule</h1>
              <p>Across all departments and sections</p>
              <button onClick={refreshSchedule} className="refresh-schedule-btn">🔄 Refresh Schedule</button>
            </div>
            <div className="schedule-summary">
              <div className="summary-card">
                <div className="summary-icon">📚</div>
                <div className="summary-details">
                  <h3>{totalHours}</h3>
                  <p>Total Classes/Week</p>
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-icon">📅</div>
                <div className="summary-details">
                  <h3>{Object.values(teacherSchedule).flat().length}</h3>
                  <p>Scheduled Classes</p>
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-icon">⏰</div>
                <div className="summary-details">
                  <h3>{totalHours}hrs</h3>
                  <p>Teaching Hours/Week</p>
                </div>
              </div>
            </div>
            <div className="schedule-grid">
              {days.map(day => (
                <div key={day} className="day-schedule-card">
                  <h3>{day}</h3>
                  {teacherSchedule[day] && teacherSchedule[day].length > 0 ? (
                    <ul className="class-list">
                      {teacherSchedule[day].map((cls, idx) => (
                        <li key={idx} className="class-item">
                          <span className="class-time">⏰ {cls.time}</span>
                          <span className="class-subject">📖 {cls.subject}</span>
                          <span className="class-dept">🏛️ {cls.department} - {cls.section}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="no-class">🎉 No classes scheduled</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StaffDashboard;