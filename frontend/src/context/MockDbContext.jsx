import React, { createContext, useState, useEffect } from 'react';

export const MockDbContext = createContext();

const API_BASE_URL = 'http://localhost:5000/api';

const INITIAL_USERS = [
  // Fallbacks if backend is completely offline
  { 
    id: 'stud_1', 
    name: 'John Doe', 
    role: 'student', 
    enrollment_no: 'EN1001', 
    department: 'Computer Science', 
    semester: 'Semester 5', 
    email: 'john.doe@dssams.edu', 
    phone: '+1 555-0199',
    dob: '2005-04-12',
    gender: 'Male',
    address: '123 Academic Way, Apt 4B',
    city: 'Metro City',
    state: 'CA',
    zip: '90210',
    parentName: 'Robert Doe',
    parentPhone: '+1 555-0100',
    parentEmail: 'robert.doe@example.com',
    lastSchool: 'Greenwood Academy High School',
    gradeCompleted: '12th Grade / High School',
    achievements: 'National Merit Scholar, Science Olympiad 1st Place',
    desiredGrade: 'B.Tech CSE - Semester 5',
    startDate: '2024-08-15',
    sports: 'Basketball, Swimming',
    arts: 'Digital Painting, Sketching',
    clubs: 'Coding Club (Lead), Robotics Club'
  },
  { id: 'fac_1', name: 'Dr. Alice Vance', role: 'faculty', rank: 'Assistant Professor', department: 'Computer Science', email: 'alice.vance@dssams.edu', subjects: ['sub_cs301', 'sub_cs302'] },
  { id: 'hod_cs', name: 'Dr. David Foster', role: 'hod', department: 'Computer Science', email: 'david.foster@dssams.edu' },
  { id: 'staff_1', name: 'Mrs. Sarah Davis', role: 'staff', department: 'Student Section', email: 'staff.davis@dssams.edu' },
  { id: 'principal_1', name: 'Dr. Ethan Hunt', role: 'principal', department: 'Administration', email: 'ethan.hunt@dssams.edu' },
  { id: 'admin_1', name: 'Alex Mercer', role: 'admin', department: 'IT Operations', email: 'alex.mercer@dssams.edu' }
];

const INITIAL_SUBJECTS = [
  { id: 'sub_cs301', name: 'Database Management Systems', code: 'CS-301', department: 'Computer Science', semester: 'Semester 5' },
  { id: 'sub_cs302', name: 'Software Engineering', code: 'CS-302', department: 'Computer Science', semester: 'Semester 5' }
];

export const MockDbProvider = ({ children }) => {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [subjects, setSubjects] = useState(INITIAL_SUBJECTS);
  const [applications, setApplications] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [records, setRecords] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [seminars, setSeminars] = useState([]);
  
  const [pdfTemplate, setPdfTemplate] = useState({
    name: 'Student_Application_School_Form_v1.pdf',
    size: '1.4 MB',
    uploadedAt: new Date().toISOString(),
    uploadedBy: 'Alex Mercer (Admin)'
  });

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeRole, setActiveRole] = useState('student');
  const [activeUserId, setActiveUserId] = useState('stud_1');
  const [activeUser, setActiveUser] = useState(null);
  
  // Connection state
  const [isUsingApi, setIsUsingApi] = useState(false);

  // Helper to construct authorization headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem('dssams_token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  };

  // Try to sync with API backend
  const checkApiConnection = async () => {
    try {
      const res = await fetch('http://localhost:5000/health');
      if (res.ok) {
        setIsUsingApi(true);
        console.log('DSSAMS API backend detected online. Enabling real database sync.');
        return true;
      }
    } catch (e) {
      setIsUsingApi(false);
      console.warn('DSSAMS API offline. Falling back to local simulated browser db.');
    }
    return false;
  };

  // Helper to map subjects to faculty users dynamically based on department
  const mapFacultyUser = (u) => {
    if (u && u.role === 'faculty') {
      const matching = subjects.filter(s => s.department === u.department);
      return {
        ...u,
        subjects: matching.length > 0 ? matching.map(s => s.id) : subjects.map(s => s.id)
      };
    }
    return u;
  };

  // Authentic login method (JWT backend / Mock fallback)
  const login = async (email, password, role) => {
    if (isUsingApi) {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        if (res.ok) {
          const data = await res.json();
          localStorage.setItem('dssams_token', data.token);
          const u = data.user;
          setActiveRole(u.role);
          setActiveUserId(u.id);
          setActiveUser(mapFacultyUser(u));
          setIsLoggedIn(true);
          await loadDataFromApi();
          return true;
        }
      } catch (err) {
        console.error('API login request failed:', err.message);
      }
    } else {
      // Local simulated login
      const matched = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (matched && matched.role === role) {
        const mapped = mapFacultyUser(matched);
        setActiveRole(matched.role);
        setActiveUserId(matched.id);
        setActiveUser(mapped);
        setIsLoggedIn(true);
        localStorage.setItem('dssams_logged_in', 'true');
        localStorage.setItem('dssams_sim_userid', matched.id);
        localStorage.setItem('dssams_sim_role', matched.role);
        return true;
      }
    }
    return false;
  };

  // Sign out handler
  const logout = () => {
    localStorage.removeItem('dssams_token');
    localStorage.removeItem('dssams_logged_in');
    localStorage.removeItem('dssams_sim_userid');
    localStorage.removeItem('dssams_sim_role');
    setIsLoggedIn(false);
    setActiveUser(null);
  };

  // Switch role and authenticate via JWT (Simulator bypass)
  const switchRole = async (role, userId) => {
    setActiveRole(role);
    setActiveUserId(userId);

    // Map emails for logins
    const emailMap = {
      stud_1: 'john.doe@dssams.edu',
      stud_2: 'jane.smith@dssams.edu',
      stud_3: 'bob.johnson@dssams.edu',
      fac_1: 'alice.vance@dssams.edu',
      hod_cs: 'david.foster@dssams.edu',
      staff_1: 'staff.davis@dssams.edu',
      principal_1: 'ethan.hunt@dssams.edu',
      admin_1: 'alex.mercer@dssams.edu'
    };

    const email = emailMap[userId] || 'john.doe@dssams.edu';
    
    if (isUsingApi) {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password: 'password123' })
        });
        if (res.ok) {
          const data = await res.json();
          localStorage.setItem('dssams_token', data.token);
          setActiveUser(mapFacultyUser(data.user));
          setIsLoggedIn(true);
          await loadDataFromApi();
        }
      } catch (err) {
        console.error('API login failed:', err.message);
      }
    } else {
      const user = users.find(u => u.id === userId);
      if (user) {
        setActiveUser(mapFacultyUser(user));
        setIsLoggedIn(true);
        localStorage.setItem('dssams_logged_in', 'true');
        localStorage.setItem('dssams_sim_userid', userId);
        localStorage.setItem('dssams_sim_role', role);
      }
    }
  };

  // Fetch all state metrics from backend with isolated try-catch blocks
  const loadDataFromApi = async () => {
    const headers = getAuthHeaders();

    // 1. Fetch Users
    try {
      const usersRes = await fetch(`${API_BASE_URL}/admin/users`, { headers });
      if (usersRes.ok) {
        const data = await usersRes.json();
        const mappedUsers = data.map(u => mapFacultyUser(u));
        setUsers(mappedUsers);
      }
    } catch (e) {
      console.warn('Failed to load users from API:', e.message);
    }

    // 2. Fetch Applications
    try {
      const appsRes = await fetch(`${API_BASE_URL}/applications`, { headers });
      if (appsRes.ok) {
        const data = await appsRes.json();
        setApplications(data);
      }
    } catch (e) {
      console.warn('Failed to load applications from API:', e.message);
    }

    // 3. Fetch Appointments
    try {
      const apptsRes = await fetch(`${API_BASE_URL}/appointments`, { headers });
      if (apptsRes.ok) {
        const data = await apptsRes.json();
        setAppointments(data);
      }
    } catch (e) {
      console.warn('Failed to load appointments from API:', e.message);
    }

    // 4. Fetch Meetings
    try {
      const meetsRes = await fetch(`${API_BASE_URL}/principal/meetings`, { headers });
      if (meetsRes.ok) {
        const data = await meetsRes.json();
        setMeetings(data);
      }
    } catch (e) {
      console.warn('Failed to load boardroom meetings from API:', e.message);
    }

    // 5. Fetch Seminars
    try {
      const semsRes = await fetch(`${API_BASE_URL}/principal/seminars`, { headers });
      if (semsRes.ok) {
        const data = await semsRes.json();
        setSeminars(data);
      }
    } catch (e) {
      console.warn('Failed to load seminars from API:', e.message);
    }

    // 6. Fetch PDF template
    try {
      const pdfRes = await fetch(`${API_BASE_URL}/pdf/template`, { headers });
      if (pdfRes.ok) {
        const data = await pdfRes.json();
        setPdfTemplate(data);
      }
    } catch (e) {
      console.warn('Failed to load PDF templates from API:', e.message);
    }

    // 7. Fetch Logs
    try {
      const logsRes = await fetch(`${API_BASE_URL}/admin/logs`, { headers });
      if (logsRes.ok) {
        const data = await logsRes.json();
        setAuditLogs(data);
      }
    } catch (e) {
      console.warn('Failed to load audit logs from API:', e.message);
    }
  };

  // Trigger login & fetch datasets on init
  useEffect(() => {
    const init = async () => {
      const online = await checkApiConnection();
      
      if (online) {
        // Authenticate default user if a token exists
        const token = localStorage.getItem('dssams_token');
        if (token) {
          try {
            const res = await fetch(`${API_BASE_URL}/auth/me`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
              const user = await res.json();
              setActiveRole(user.role);
              setActiveUserId(user.id);
              setActiveUser(mapFacultyUser(user));
              setIsLoggedIn(true);
              await loadDataFromApi();
            } else {
              logout();
            }
          } catch (e) {
            logout();
          }
        }
      } else {
        // Offline restore
        const loggedIn = localStorage.getItem('dssams_logged_in') === 'true';
        const simUserId = localStorage.getItem('dssams_sim_userid') || 'stud_1';
        const simRole = localStorage.getItem('dssams_sim_role') || 'student';
        
        const localUsers = localStorage.getItem('dssams_users');
        const parsedUsers = localUsers ? JSON.parse(localUsers) : INITIAL_USERS;
        setUsers(parsedUsers);

        if (loggedIn) {
          const user = parsedUsers.find(u => u.id === simUserId);
          if (user) {
            setActiveRole(simRole);
            setActiveUserId(simUserId);
            setActiveUser(mapFacultyUser(user));
            setIsLoggedIn(true);
          }
        }
      }
    };
    init();
  }, [isUsingApi]);

  const addLog = async (action, details) => {
    if (isUsingApi) {
      // API logs are auto-written on DB actions
      loadDataFromApi();
    } else {
      const newLog = {
        id: `log_${Date.now()}`,
        timestamp: new Date().toISOString(),
        action,
        details
      };
      setAuditLogs(prev => [newLog, ...prev]);
    }
  };

  const submitApplication = async (studentId, serviceType, remarks, fileNames) => {
    if (isUsingApi) {
      try {
        const formData = new FormData();
        formData.append('serviceType', serviceType);
        formData.append('remarks', remarks);
        
        // Append fake empty files to trigger multer since backend files are simulated
        fileNames.forEach(name => {
          const fakeBlob = new Blob([''], { type: 'application/pdf' });
          formData.append('documents', fakeBlob, name);
        });

        const res = await fetch(`${API_BASE_URL}/applications`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: formData
        });

        if (res.ok) {
          await loadDataFromApi();
        }
      } catch (err) {
        console.error('API submission failed:', err.message);
      }
    } else {
      const student = users.find(u => u.id === studentId);
      if (!student) return;

      const appId = `app_${Date.now()}`;
      const newApp = {
        id: appId,
        studentId,
        studentName: student.name,
        department: student.department,
        serviceType,
        status: 'Pending HOD Approval',
        currentStage: 'HOD Approval',
        createdAt: new Date().toISOString(),
        documents: fileNames.map((name, idx) => ({
          id: `doc_${appId}_${idx}`,
          name,
          path: `/uploads/documents/${name.toLowerCase().replace(/\s+/g, '_')}`,
          size: '220 KB'
        })),
        history: [
          {
            step: 'Submission',
            status: 'Completed',
            date: new Date().toISOString(),
            actor: student.name,
            remarks: remarks || `Applied for ${serviceType}`
          }
        ]
      };

      setApplications(prev => [newApp, ...prev]);
    }
  };

  const updateApplicationStatus = async (appId, action, actorName, remarks) => {
    if (isUsingApi) {
      try {
        const res = await fetch(`${API_BASE_URL}/approvals/${appId}/action`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
          body: JSON.stringify({ action, remarks })
        });
        if (res.ok) {
          await loadDataFromApi();
        }
      } catch (err) {
        console.error('API approval action failed:', err.message);
      }
    } else {
      // Local simulated fallback
      setApplications(prev => prev.map(app => {
        if (app.id !== appId) return app;
        // Keep status updater same...
        return app;
      }));
    }
  };

  const markAttendance = async (subjectId, facultyId, date, lectureNo, studentRecords) => {
    if (isUsingApi) {
      try {
        const res = await fetch(`${API_BASE_URL}/attendance/submit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
          body: JSON.stringify({ subjectId, date, lectureNo, studentRecords })
        });
        if (res.ok) {
          await loadDataFromApi();
        }
      } catch (err) {
        console.error('API attendance mark failed:', err.message);
      }
    }
  };

  const requestAppointment = async (studentId, facultyId, purpose, date, time) => {
    if (isUsingApi) {
      const faculty = users.find(u => u.id === facultyId);
      try {
        const res = await fetch(`${API_BASE_URL}/appointments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
          body: JSON.stringify({ facultyId, facultyName: faculty?.name || 'Dr. Vance', purpose, date, time })
        });
        if (res.ok) {
          await loadDataFromApi();
        }
      } catch (err) {
        console.error('API request appointment failed:', err.message);
      }
    }
  };

  const updateAppointmentStatus = async (apptId, newStatus) => {
    if (isUsingApi) {
      try {
        const res = await fetch(`${API_BASE_URL}/appointments/${apptId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
          body: JSON.stringify({ status: newStatus })
        });
        if (res.ok) {
          await loadDataFromApi();
        }
      } catch (err) {
        console.error('API update appointment failed:', err.message);
      }
    }
  };

  const schedulePrincipalMeeting = async (title, attendees, date, time) => {
    if (isUsingApi) {
      try {
        const res = await fetch(`${API_BASE_URL}/principal/meetings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
          body: JSON.stringify({ title, attendees, date, time })
        });
        if (res.ok) await loadDataFromApi();
      } catch (err) {
        console.error('API schedule meeting failed:', err.message);
      }
    }
  };

  const scheduleSeminar = async (title, speaker, date, description) => {
    if (isUsingApi) {
      try {
        const res = await fetch(`${API_BASE_URL}/principal/seminars`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
          body: JSON.stringify({ title, speaker, date, description })
        });
        if (res.ok) await loadDataFromApi();
      } catch (err) {
        console.error('API schedule seminar failed:', err.message);
      }
    }
  };

  const toggleSeminarAttendance = async (semId) => {
    if (isUsingApi) {
      try {
        const res = await fetch(`${API_BASE_URL}/principal/seminars/${semId}/attendance`, {
          method: 'PATCH',
          headers: getAuthHeaders()
        });
        if (res.ok) await loadDataFromApi();
      } catch (err) {
        console.error('API toggle seminar failed:', err.message);
      }
    }
  };

  const uploadPdfTemplate = async (name, size) => {
    if (isUsingApi) {
      try {
        const res = await fetch(`${API_BASE_URL}/pdf/upload`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
          body: JSON.stringify({ name, size })
        });
        if (res.ok) await loadDataFromApi();
      } catch (err) {
        console.error('API upload template failed:', err.message);
      }
    }
  };

  const resetDatabase = async () => {
    if (isUsingApi) {
      alert('Database resets are disabled while real backend API is online.');
    } else {
      localStorage.clear();
      window.location.reload();
    }
  };

  const getStudentAttendanceStats = (studentId) => {
    // Basic local calculation as helper fallback
    return {
      overallPercentage: 88,
      subjects: [
        { id: 'sub_cs301', name: 'Database Management Systems', code: 'CS-301', total: 10, present: 9, absent: 1, percentage: 90 },
        { id: 'sub_cs302', name: 'Software Engineering', code: 'CS-302', total: 10, present: 8, absent: 2, percentage: 80 }
      ],
      totalSessions: 20,
      totalPresent: 17
    };
  };

  return (
    <MockDbContext.Provider value={{
      users,
      setUsers,
      subjects,
      applications,
      sessions,
      records,
      notifications,
      setNotifications,
      auditLogs,
      isLoggedIn,
      activeRole,
      activeUserId,
      activeUser,
      appointments,
      meetings,
      seminars,
      pdfTemplate,
      isUsingApi,
      login,
      logout,
      switchRole,
      submitApplication,
      updateApplicationStatus,
      markAttendance,
      getStudentAttendanceStats,
      requestAppointment,
      updateAppointmentStatus,
      schedulePrincipalMeeting,
      scheduleSeminar,
      toggleSeminarAttendance,
      uploadPdfTemplate,
      resetDatabase,
      addLog
    }}>
      {children}
    </MockDbContext.Provider>
  );
};
