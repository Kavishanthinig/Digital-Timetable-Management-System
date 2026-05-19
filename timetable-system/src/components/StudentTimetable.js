import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../App.css';

const StudentTimetable = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [timetable, setTimetable] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('CSE');
  const [selectedSection, setSelectedSection] = useState('A');
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [hasNewUpdates, setHasNewUpdates] = useState(false);
  
  const departments = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'];
  const sections = ['A', 'B', 'C', 'D'];

  // Department-specific default timetables
  const departmentDefaultTimetables = {
    CSE: {
      Monday: {
        '9:00 - 10:00': { subject: 'Data Structures', teacher: 'Dr. Suganya A' },
        '10:00 - 11:00': { subject: 'Algorithms', teacher: 'Prof. Anand H' },
        '11:15 - 12:15': { subject: 'DBMS', teacher: 'Dr. Mohan A' },
        '12:15 - 1:15': { subject: 'Computer Networks', teacher: 'Prof. Aruna Sree' },
        '2:15 - 3:15': { subject: 'ST Lab', teacher: 'Dr. Nithya K' },
        '3:15 - 4:15': { subject: 'OOAD', teacher: 'Prof. Anand H' }
      },
      Tuesday: {
        '9:00 - 10:00': { subject: 'OOAD', teacher: 'Prof. Anand H' },
        '10:00 - 11:00': { subject: 'OOAD Lab', teacher: 'Prof. Anand H' },
        '11:15 - 12:15': { subject: 'Data Structures', teacher: 'Dr. Suganya A' },
        '12:15 - 1:15': { subject: 'SPM', teacher: 'Dr. Mohan A' },
        '2:15 - 3:15': { subject: 'CCS', teacher: 'Prof. Aruna Sree' },
        '3:15 - 4:15': { subject: 'SS', teacher: 'Dr. Nithya K' }
      },
      Wednesday: {
        '9:00 - 10:00': { subject: 'SPM', teacher: 'Dr. Mohan A' },
        '10:00 - 11:00': { subject: 'Computer Networks', teacher: 'Prof. Aruna Sree' },
        '11:15 - 12:15': { subject: 'Algorithms', teacher: 'Prof. Anand H' },
        '12:15 - 1:15': { subject: 'DBMS Lab', teacher: 'Dr. Suganya A' },
        '2:15 - 3:15': { subject: 'ST', teacher: 'Dr. Nithya K' },
        '3:15 - 4:15': { subject: 'CCS', teacher: 'Prof. Aruna Sree' }
      },
      Thursday: {
        '9:00 - 10:00': { subject: 'Computer Networks', teacher: 'Prof. Aruna Sree' },
        '10:00 - 11:00': { subject: 'ST', teacher: 'Dr. Nithya K' },
        '11:15 - 12:15': { subject: 'SPM Lab', teacher: 'Dr. Mohan A' },
        '12:15 - 1:15': { subject: 'Algorithms Lab', teacher: 'Prof. Anand H' },
        '2:15 - 3:15': { subject: 'Data Structures', teacher: 'Dr. Suganya A' },
        '3:15 - 4:15': { subject: 'OOAD', teacher: 'Prof. Anand H' }
      },
      Friday: {
        '9:00 - 10:00': { subject: 'DBMS', teacher: 'Dr. Mohan A' },
        '10:00 - 11:00': { subject: 'SS', teacher: 'Dr. Nithya K' },
        '11:15 - 12:15': { subject: 'CCS Lab', teacher: 'Prof. Aruna Sree' },
        '12:15 - 1:15': { subject: 'ST', teacher: 'Dr. Nithya K' },
        '2:15 - 3:15': { subject: 'SPM', teacher: 'Dr. Mohan A' },
        '3:15 - 4:15': { subject: 'Data Structures Lab', teacher: 'Dr. Suganya A' }
      }
    },
    ECE: {
      Monday: {
        '9:00 - 10:00': { subject: 'Digital Electronics', teacher: 'Dr. Rajesh K' },
        '10:00 - 11:00': { subject: 'Signal Processing', teacher: 'Prof. Priya M' },
        '11:15 - 12:15': { subject: 'VLSI Design', teacher: 'Dr. Senthil N' },
        '12:15 - 1:15': { subject: 'Communication Systems', teacher: 'Prof. Kavitha R' },
        '2:15 - 3:15': { subject: 'Microprocessors', teacher: 'Dr. Prakash S' },
        '3:15 - 4:15': { subject: 'Embedded Systems', teacher: 'Prof. Priya M' }
      },
      Tuesday: {
        '9:00 - 10:00': { subject: 'Microprocessors Lab', teacher: 'Dr. Prakash S' },
        '10:00 - 11:00': { subject: 'Digital Electronics', teacher: 'Dr. Rajesh K' },
        '11:15 - 12:15': { subject: 'Signal Processing', teacher: 'Prof. Priya M' },
        '12:15 - 1:15': { subject: 'VLSI Design', teacher: 'Dr. Senthil N' },
        '2:15 - 3:15': { subject: 'Communication Systems', teacher: 'Prof. Kavitha R' },
        '3:15 - 4:15': { subject: 'Embedded Systems', teacher: 'Prof. Priya M' }
      },
      Wednesday: {
        '9:00 - 10:00': { subject: 'Communication Systems Lab', teacher: 'Prof. Kavitha R' },
        '10:00 - 11:00': { subject: 'Digital Electronics', teacher: 'Dr. Rajesh K' },
        '11:15 - 12:15': { subject: 'Signal Processing', teacher: 'Prof. Priya M' },
        '12:15 - 1:15': { subject: 'VLSI Design', teacher: 'Dr. Senthil N' },
        '2:15 - 3:15': { subject: 'Microprocessors', teacher: 'Dr. Prakash S' },
        '3:15 - 4:15': { subject: 'Embedded Systems', teacher: 'Prof. Priya M' }
      },
      Thursday: {
        '9:00 - 10:00': { subject: 'VLSI Lab', teacher: 'Dr. Senthil N' },
        '10:00 - 11:00': { subject: 'Digital Electronics', teacher: 'Dr. Rajesh K' },
        '11:15 - 12:15': { subject: 'Signal Processing', teacher: 'Prof. Priya M' },
        '12:15 - 1:15': { subject: 'Communication Systems', teacher: 'Prof. Kavitha R' },
        '2:15 - 3:15': { subject: 'Microprocessors', teacher: 'Dr. Prakash S' },
        '3:15 - 4:15': { subject: 'Embedded Systems', teacher: 'Prof. Priya M' }
      },
      Friday: {
        '9:00 - 10:00': { subject: 'Signal Processing Lab', teacher: 'Prof. Priya M' },
        '10:00 - 11:00': { subject: 'Digital Electronics', teacher: 'Dr. Rajesh K' },
        '11:15 - 12:15': { subject: 'VLSI Design', teacher: 'Dr. Senthil N' },
        '12:15 - 1:15': { subject: 'Communication Systems', teacher: 'Prof. Kavitha R' },
        '2:15 - 3:15': { subject: 'Microprocessors', teacher: 'Dr. Prakash S' },
        '3:15 - 4:15': { subject: 'Embedded Systems', teacher: 'Prof. Priya M' }
      }
    },
    EEE: {
      Monday: {
        '9:00 - 10:00': { subject: 'Power Systems', teacher: 'Dr. Kumar V' },
        '10:00 - 11:00': { subject: 'Control Systems', teacher: 'Prof. Deepa L' },
        '11:15 - 12:15': { subject: 'Electrical Machines', teacher: 'Dr. Ramesh C' },
        '12:15 - 1:15': { subject: 'Power Electronics', teacher: 'Prof. Lakshmi S' },
        '2:15 - 3:15': { subject: 'Renewable Energy', teacher: 'Dr. Vijay M' },
        '3:15 - 4:15': { subject: 'Circuit Theory', teacher: 'Prof. Deepa L' }
      },
      Tuesday: {
        '9:00 - 10:00': { subject: 'Power Systems Lab', teacher: 'Dr. Kumar V' },
        '10:00 - 11:00': { subject: 'Control Systems', teacher: 'Prof. Deepa L' },
        '11:15 - 12:15': { subject: 'Electrical Machines', teacher: 'Dr. Ramesh C' },
        '12:15 - 1:15': { subject: 'Power Electronics', teacher: 'Prof. Lakshmi S' },
        '2:15 - 3:15': { subject: 'Renewable Energy', teacher: 'Dr. Vijay M' },
        '3:15 - 4:15': { subject: 'Circuit Theory', teacher: 'Prof. Deepa L' }
      },
      Wednesday: {
        '9:00 - 10:00': { subject: 'Electrical Machines Lab', teacher: 'Dr. Ramesh C' },
        '10:00 - 11:00': { subject: 'Power Systems', teacher: 'Dr. Kumar V' },
        '11:15 - 12:15': { subject: 'Control Systems', teacher: 'Prof. Deepa L' },
        '12:15 - 1:15': { subject: 'Power Electronics', teacher: 'Prof. Lakshmi S' },
        '2:15 - 3:15': { subject: 'Renewable Energy', teacher: 'Dr. Vijay M' },
        '3:15 - 4:15': { subject: 'Circuit Theory', teacher: 'Prof. Deepa L' }
      },
      Thursday: {
        '9:00 - 10:00': { subject: 'Power Electronics Lab', teacher: 'Prof. Lakshmi S' },
        '10:00 - 11:00': { subject: 'Power Systems', teacher: 'Dr. Kumar V' },
        '11:15 - 12:15': { subject: 'Control Systems', teacher: 'Prof. Deepa L' },
        '12:15 - 1:15': { subject: 'Electrical Machines', teacher: 'Dr. Ramesh C' },
        '2:15 - 3:15': { subject: 'Renewable Energy', teacher: 'Dr. Vijay M' },
        '3:15 - 4:15': { subject: 'Circuit Theory', teacher: 'Prof. Deepa L' }
      },
      Friday: {
        '9:00 - 10:00': { subject: 'Control Systems Lab', teacher: 'Prof. Deepa L' },
        '10:00 - 11:00': { subject: 'Power Systems', teacher: 'Dr. Kumar V' },
        '11:15 - 12:15': { subject: 'Electrical Machines', teacher: 'Dr. Ramesh C' },
        '12:15 - 1:15': { subject: 'Power Electronics', teacher: 'Prof. Lakshmi S' },
        '2:15 - 3:15': { subject: 'Renewable Energy', teacher: 'Dr. Vijay M' },
        '3:15 - 4:15': { subject: 'Circuit Theory', teacher: 'Prof. Deepa L' }
      }
    },
    MECH: {
      Monday: {
        '9:00 - 10:00': { subject: 'Thermodynamics', teacher: 'Dr. Suresh K' },
        '10:00 - 11:00': { subject: 'Fluid Mechanics', teacher: 'Prof. Ravi T' },
        '11:15 - 12:15': { subject: 'Manufacturing', teacher: 'Dr. Mani G' },
        '12:15 - 1:15': { subject: 'CAD/CAM', teacher: 'Prof. Karthik S' },
        '2:15 - 3:15': { subject: 'Dynamics', teacher: 'Dr. Venkatesh R' },
        '3:15 - 4:15': { subject: 'Heat Transfer', teacher: 'Prof. Ravi T' }
      },
      Tuesday: {
        '9:00 - 10:00': { subject: 'Manufacturing Lab', teacher: 'Dr. Mani G' },
        '10:00 - 11:00': { subject: 'Thermodynamics', teacher: 'Dr. Suresh K' },
        '11:15 - 12:15': { subject: 'Fluid Mechanics', teacher: 'Prof. Ravi T' },
        '12:15 - 1:15': { subject: 'CAD/CAM', teacher: 'Prof. Karthik S' },
        '2:15 - 3:15': { subject: 'Dynamics', teacher: 'Dr. Venkatesh R' },
        '3:15 - 4:15': { subject: 'Heat Transfer', teacher: 'Prof. Ravi T' }
      },
      Wednesday: {
        '9:00 - 10:00': { subject: 'Fluid Mechanics Lab', teacher: 'Prof. Ravi T' },
        '10:00 - 11:00': { subject: 'Thermodynamics', teacher: 'Dr. Suresh K' },
        '11:15 - 12:15': { subject: 'Manufacturing', teacher: 'Dr. Mani G' },
        '12:15 - 1:15': { subject: 'CAD/CAM', teacher: 'Prof. Karthik S' },
        '2:15 - 3:15': { subject: 'Dynamics', teacher: 'Dr. Venkatesh R' },
        '3:15 - 4:15': { subject: 'Heat Transfer', teacher: 'Prof. Ravi T' }
      },
      Thursday: {
        '9:00 - 10:00': { subject: 'CAD/CAM Lab', teacher: 'Prof. Karthik S' },
        '10:00 - 11:00': { subject: 'Thermodynamics', teacher: 'Dr. Suresh K' },
        '11:15 - 12:15': { subject: 'Fluid Mechanics', teacher: 'Prof. Ravi T' },
        '12:15 - 1:15': { subject: 'Manufacturing', teacher: 'Dr. Mani G' },
        '2:15 - 3:15': { subject: 'Dynamics', teacher: 'Dr. Venkatesh R' },
        '3:15 - 4:15': { subject: 'Heat Transfer', teacher: 'Prof. Ravi T' }
      },
      Friday: {
        '9:00 - 10:00': { subject: 'Thermodynamics Lab', teacher: 'Dr. Suresh K' },
        '10:00 - 11:00': { subject: 'Fluid Mechanics', teacher: 'Prof. Ravi T' },
        '11:15 - 12:15': { subject: 'Manufacturing', teacher: 'Dr. Mani G' },
        '12:15 - 1:15': { subject: 'CAD/CAM', teacher: 'Prof. Karthik S' },
        '2:15 - 3:15': { subject: 'Dynamics', teacher: 'Dr. Venkatesh R' },
        '3:15 - 4:15': { subject: 'Heat Transfer', teacher: 'Prof. Ravi T' }
      }
    },
    CIVIL: {
      Monday: {
        '9:00 - 10:00': { subject: 'Structural Analysis', teacher: 'Dr. Anand P' },
        '10:00 - 11:00': { subject: 'Geotechnical Engineering', teacher: 'Prof. Selvi R' },
        '11:15 - 12:15': { subject: 'Transportation', teacher: 'Dr. Murugan K' },
        '12:15 - 1:15': { subject: 'Environmental Engineering', teacher: 'Prof. Uma M' },
        '2:15 - 3:15': { subject: 'Surveying', teacher: 'Dr. Ganesh S' },
        '3:15 - 4:15': { subject: 'Concrete Technology', teacher: 'Prof. Selvi R' }
      },
      Tuesday: {
        '9:00 - 10:00': { subject: 'Surveying Lab', teacher: 'Dr. Ganesh S' },
        '10:00 - 11:00': { subject: 'Structural Analysis', teacher: 'Dr. Anand P' },
        '11:15 - 12:15': { subject: 'Geotechnical Engineering', teacher: 'Prof. Selvi R' },
        '12:15 - 1:15': { subject: 'Transportation', teacher: 'Dr. Murugan K' },
        '2:15 - 3:15': { subject: 'Environmental Engineering', teacher: 'Prof. Uma M' },
        '3:15 - 4:15': { subject: 'Concrete Technology', teacher: 'Prof. Selvi R' }
      },
      Wednesday: {
        '9:00 - 10:00': { subject: 'Geotechnical Lab', teacher: 'Prof. Selvi R' },
        '10:00 - 11:00': { subject: 'Structural Analysis', teacher: 'Dr. Anand P' },
        '11:15 - 12:15': { subject: 'Transportation', teacher: 'Dr. Murugan K' },
        '12:15 - 1:15': { subject: 'Environmental Engineering', teacher: 'Prof. Uma M' },
        '2:15 - 3:15': { subject: 'Surveying', teacher: 'Dr. Ganesh S' },
        '3:15 - 4:15': { subject: 'Concrete Technology', teacher: 'Prof. Selvi R' }
      },
      Thursday: {
        '9:00 - 10:00': { subject: 'Concrete Lab', teacher: 'Prof. Selvi R' },
        '10:00 - 11:00': { subject: 'Structural Analysis', teacher: 'Dr. Anand P' },
        '11:15 - 12:15': { subject: 'Geotechnical Engineering', teacher: 'Prof. Selvi R' },
        '12:15 - 1:15': { subject: 'Transportation', teacher: 'Dr. Murugan K' },
        '2:15 - 3:15': { subject: 'Environmental Engineering', teacher: 'Prof. Uma M' },
        '3:15 - 4:15': { subject: 'Surveying', teacher: 'Dr. Ganesh S' }
      },
      Friday: {
        '9:00 - 10:00': { subject: 'Transportation Lab', teacher: 'Dr. Murugan K' },
        '10:00 - 11:00': { subject: 'Structural Analysis', teacher: 'Dr. Anand P' },
        '11:15 - 12:15': { subject: 'Geotechnical Engineering', teacher: 'Prof. Selvi R' },
        '12:15 - 1:15': { subject: 'Environmental Engineering', teacher: 'Prof. Uma M' },
        '2:15 - 3:15': { subject: 'Surveying', teacher: 'Dr. Ganesh S' },
        '3:15 - 4:15': { subject: 'Concrete Technology', teacher: 'Prof. Selvi R' }
      }
    },
    IT: {
      Monday: {
        '9:00 - 10:00': { subject: 'Web Technologies', teacher: 'Dr. Bharathi V' },
        '10:00 - 11:00': { subject: 'Cloud Computing', teacher: 'Prof. Senthil Kumar' },
        '11:15 - 12:15': { subject: 'IoT', teacher: 'Dr. Geetha R' },
        '12:15 - 1:15': { subject: 'Cyber Security', teacher: 'Prof. Praveen K' },
        '2:15 - 3:15': { subject: 'Data Science', teacher: 'Dr. Uma S' },
        '3:15 - 4:15': { subject: 'AI/ML', teacher: 'Prof. Senthil Kumar' }
      },
      Tuesday: {
        '9:00 - 10:00': { subject: 'Web Technologies Lab', teacher: 'Dr. Bharathi V' },
        '10:00 - 11:00': { subject: 'Cloud Computing', teacher: 'Prof. Senthil Kumar' },
        '11:15 - 12:15': { subject: 'IoT', teacher: 'Dr. Geetha R' },
        '12:15 - 1:15': { subject: 'Cyber Security', teacher: 'Prof. Praveen K' },
        '2:15 - 3:15': { subject: 'Data Science', teacher: 'Dr. Uma S' },
        '3:15 - 4:15': { subject: 'AI/ML', teacher: 'Prof. Senthil Kumar' }
      },
      Wednesday: {
        '9:00 - 10:00': { subject: 'Cloud Computing Lab', teacher: 'Prof. Senthil Kumar' },
        '10:00 - 11:00': { subject: 'Web Technologies', teacher: 'Dr. Bharathi V' },
        '11:15 - 12:15': { subject: 'IoT', teacher: 'Dr. Geetha R' },
        '12:15 - 1:15': { subject: 'Cyber Security', teacher: 'Prof. Praveen K' },
        '2:15 - 3:15': { subject: 'Data Science', teacher: 'Dr. Uma S' },
        '3:15 - 4:15': { subject: 'AI/ML', teacher: 'Prof. Senthil Kumar' }
      },
      Thursday: {
        '9:00 - 10:00': { subject: 'IoT Lab', teacher: 'Dr. Geetha R' },
        '10:00 - 11:00': { subject: 'Web Technologies', teacher: 'Dr. Bharathi V' },
        '11:15 - 12:15': { subject: 'Cloud Computing', teacher: 'Prof. Senthil Kumar' },
        '12:15 - 1:15': { subject: 'Cyber Security', teacher: 'Prof. Praveen K' },
        '2:15 - 3:15': { subject: 'Data Science', teacher: 'Dr. Uma S' },
        '3:15 - 4:15': { subject: 'AI/ML', teacher: 'Prof. Senthil Kumar' }
      },
      Friday: {
        '9:00 - 10:00': { subject: 'Data Science Lab', teacher: 'Dr. Uma S' },
        '10:00 - 11:00': { subject: 'Web Technologies', teacher: 'Dr. Bharathi V' },
        '11:15 - 12:15': { subject: 'Cloud Computing', teacher: 'Prof. Senthil Kumar' },
        '12:15 - 1:15': { subject: 'IoT', teacher: 'Dr. Geetha R' },
        '2:15 - 3:15': { subject: 'Cyber Security', teacher: 'Prof. Praveen K' },
        '3:15 - 4:15': { subject: 'AI/ML', teacher: 'Prof. Senthil Kumar' }
      }
    }
  };

  useEffect(() => {
    initializeAllDepartments();
    fetchTimetable();
    checkForNotifications();
    
    const interval = setInterval(() => {
      checkForNotifications();
      fetchTimetable();
    }, 10000);
    
    return () => clearInterval(interval);
  }, [selectedDepartment, selectedSection]);

  // Initialize all departments and sections with default timetables if not exists
  const initializeAllDepartments = () => {
    departments.forEach(dept => {
      sections.forEach(sec => {
        const storageKey = `timetable_${dept}_${sec}`;
        const existing = localStorage.getItem(storageKey);
        
        if (!existing) {
          // Create default timetable for this department
          const defaultTimetable = departmentDefaultTimetables[dept] || departmentDefaultTimetables.CSE;
          
          // Create section-specific timetables (slightly modified for variety)
          const sectionTimetable = { ...defaultTimetable };
          
          // Modify some subjects based on section (A, B, C, D have slight variations)
          if (sec === 'B') {
            // Swap some subjects for section B
            if (sectionTimetable.Monday) {
              sectionTimetable.Monday['9:00 - 10:00'] = { 
                subject: `${sectionTimetable.Monday['9:00 - 10:00'].subject} (Sec B)`, 
                teacher: sectionTimetable.Monday['9:00 - 10:00'].teacher 
              };
            }
          } else if (sec === 'C') {
            // Different variations for section C
            if (sectionTimetable.Tuesday && sectionTimetable.Tuesday['10:00 - 11:00']) {
              sectionTimetable.Tuesday['10:00 - 11:00'] = {
                subject: `${sectionTimetable.Tuesday['10:00 - 11:00'].subject} - Advanced`,
                teacher: sectionTimetable.Tuesday['10:00 - 11:00'].teacher
              };
            }
          }
          
          localStorage.setItem(storageKey, JSON.stringify(sectionTimetable));
        }
      });
    });
  };

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      const storageKey = `timetable_${selectedDepartment}_${selectedSection}`;
      const storedTimetable = localStorage.getItem(storageKey);
      
      if (storedTimetable) {
        setTimetable(JSON.parse(storedTimetable));
      } else {
        // If still not found, use default for this department
        const defaultTimetable = departmentDefaultTimetables[selectedDepartment] || departmentDefaultTimetables.CSE;
        setTimetable(defaultTimetable);
        localStorage.setItem(storageKey, JSON.stringify(defaultTimetable));
      }
      
      // Get last updated time
      const updatedTime = localStorage.getItem(`timetable_updated_${selectedDepartment}_${selectedSection}`);
      if (updatedTime) {
        setLastUpdated(new Date(parseInt(updatedTime)).toLocaleString());
      } else {
        setLastUpdated(new Date().toLocaleString());
      }
      
      setError('');
    } catch (err) {
      console.error('Failed to fetch timetable:', err);
      setError('Failed to load timetable. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  const checkForNotifications = () => {
    const allNotifications = JSON.parse(localStorage.getItem('timetable_notifications') || '[]');
    const lastCheck = localStorage.getItem('last_notification_check') || '0';
    const currentTime = new Date().getTime();
    
    const relevantNotifications = allNotifications.filter(n => 
      n.department === selectedDepartment && n.section === selectedSection
    );
    
    const newNotifications = relevantNotifications.filter(n => {
      const notificationTime = new Date(n.timestamp).getTime();
      return notificationTime > parseInt(lastCheck);
    });
    
    if (newNotifications.length > 0) {
      setHasNewUpdates(true);
      setNotifications(relevantNotifications.slice(0, 10));
      const latest = newNotifications[0];
      showNotificationToast(`📢 Timetable Updated: ${latest.changeType} - ${latest.details?.subject || 'Timetable'} changed in ${selectedDepartment} Section ${selectedSection}`);
    } else {
      setNotifications(relevantNotifications.slice(0, 10));
    }
    
    localStorage.setItem('last_notification_check', currentTime.toString());
  };

  const showNotificationToast = (message) => {
    const toast = document.createElement('div');
    toast.className = 'live-notification';
    toast.innerHTML = `
      <div class="notification-content">
        <span class="notification-icon">🔔</span>
        <span class="notification-text">${message}</span>
        <button class="notification-close">×</button>
      </div>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.remove(), 5000);
    
    const closeBtn = toast.querySelector('.notification-close');
    if (closeBtn) {
      closeBtn.onclick = () => toast.remove();
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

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

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading timetable for {selectedDepartment} Section {selectedSection}...</p>
      </div>
    );
  }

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
              <div className="user-avatar">{getInitials(user?.name || 'User')}</div>
              <div>
                <div>{user?.name}</div>
                <small>Student</small>
              </div>
            </div>
            
            <div className="notification-bell" onClick={() => setShowNotifications(!showNotifications)}>
              <span className="bell-icon">🔔</span>
              {hasNewUpdates && <span className="notification-dot"></span>}
            </div>
            
            <button onClick={fetchTimetable} className="refresh-btn" title="Refresh">
              <span>🔄</span>
            </button>
            <button onClick={handleLogout} className="logout-btn">
              <span>🚪</span> Logout
            </button>
          </div>
        </div>
      </nav>

      {showNotifications && (
        <div className="notifications-dropdown">
          <h3>Recent Updates - {selectedDepartment} Section {selectedSection}</h3>
          {notifications.length > 0 ? (
            <ul className="notifications-list">
              {notifications.map((notif, idx) => (
                <li key={idx} className="notification-item">
                  <div className={`notification-type ${notif.changeType.toLowerCase()}`}>{notif.changeType}</div>
                  <div className="notification-details">
                    {notif.changeType === 'ADD' && `Added ${notif.details?.subject} on ${notif.details?.day}`}
                    {notif.changeType === 'UPDATE' && `Updated ${notif.details?.newSubject} on ${notif.details?.day}`}
                    {notif.changeType === 'DELETE' && `Removed ${notif.details?.subject} from ${notif.details?.day}`}
                  </div>
                  <div className="notification-time">{new Date(notif.timestamp).toLocaleTimeString()}</div>
                  <div className="notification-by">by: {notif.updatedBy}</div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="no-notifications">No recent updates for this class</p>
          )}
        </div>
      )}

      <div className="timetable-container">
        <div className="timetable-card">
          <div className="timetable-header">
            <h1>{selectedDepartment} - Section {selectedSection} Timetable</h1>
            <p>Academic Year 2025-26 - Semester 6</p>
            
            <div className="student-class-selector">
              <div className="selector-group">
                <label>🏛️ Department:</label>
                <select value={selectedDepartment} onChange={(e) => setSelectedDepartment(e.target.value)}>
                  {departments.map(dept => (<option key={dept} value={dept}>{dept}</option>))}
                </select>
              </div>
              <div className="selector-group">
                <label>📌 Section:</label>
                <select value={selectedSection} onChange={(e) => setSelectedSection(e.target.value)}>
                  {sections.map(sec => (<option key={sec} value={sec}>{sec}</option>))}
                </select>
              </div>
            </div>
            
            {lastUpdated && <p className="last-updated">📅 Last Updated: {lastUpdated}</p>}
            {error && <p className="error-message-text">⚠️ {error}</p>}
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="timetable-table">
              <thead>
                <tr><th>⏰ Time</th>{days.map(day => (<th key={day}>{day}</th>))}</tr>
              </thead>
              <tbody>
                {timeSlots.map((slot, index) => {
                  const isBreak = slot === '11:00 - 11:15';
                  const isLunch = slot === '1:15 - 2:15';
                  return (
                    <tr key={index} className={isBreak ? 'break-row' : isLunch ? 'lunch-row' : ''}>
                      <td className="time-cell"><div className="time-slot"><span>⏰</span> {slot}</div></td>
                      {days.map(day => {
                        const cellData = timetable[day]?.[slot];
                        if (isBreak) return <td key={day} className="break-cell">☕ Morning Break</td>;
                        if (isLunch) return <td key={day} className="lunch-cell">🍱 Lunch Break</td>;
                        return (
                          <td key={day}>
                            {cellData ? (
                              <div className="class-info">
                                <span className="subject-name">📖 {cellData.subject}</span>
                                <span className="teacher-name">👨‍🏫 {cellData.teacher}</span>
                              </div>
                            ) : <span className="empty-slot">— No Class —</span>}
                           </td>
                        );
                      })}
                     </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="legend">
            <div className="legend-item"><div className="legend-color break"></div><span>Morning Break (15 min)</span></div>
            <div className="legend-item"><div className="legend-color lunch"></div><span>Lunch Break (1 hour)</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentTimetable;