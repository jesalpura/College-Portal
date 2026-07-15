const bcrypt = require('bcryptjs');
const { query, dbType } = require('../config/db');

const tablesSql = [
  // Users Table
  `CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(30) NOT NULL,
    department VARCHAR(100),
    enrollment_no VARCHAR(50),
    semester VARCHAR(50),
    phone VARCHAR(30),
    dob VARCHAR(30),
    gender VARCHAR(30),
    address VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(50),
    zip VARCHAR(30),
    parentName VARCHAR(100),
    parentPhone VARCHAR(30),
    parentEmail VARCHAR(100),
    lastSchool VARCHAR(255),
    gradeCompleted VARCHAR(100),
    achievements TEXT,
    desiredGrade VARCHAR(100),
    startDate VARCHAR(30),
    sports VARCHAR(255),
    arts VARCHAR(255),
    clubs VARCHAR(255),
    password_hash VARCHAR(255) NOT NULL,
    rank VARCHAR(100)
  )`,

  // Subjects Table
  `CREATE TABLE IF NOT EXISTS subjects (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(30) UNIQUE NOT NULL,
    department VARCHAR(100) NOT NULL,
    semester VARCHAR(50) NOT NULL
  )`,

  // Applications Table
  `CREATE TABLE IF NOT EXISTS applications (
    id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    student_name VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    service_type VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL,
    current_stage VARCHAR(50) NOT NULL,
    created_at VARCHAR(50) NOT NULL,
    remarks TEXT
  )`,

  // Documents Table
  `CREATE TABLE IF NOT EXISTS documents (
    id VARCHAR(50) PRIMARY KEY,
    application_id VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    path VARCHAR(255) NOT NULL,
    size VARCHAR(30) NOT NULL
  )`,

  // History Table
  `CREATE TABLE IF NOT EXISTS history (
    id VARCHAR(50) PRIMARY KEY,
    application_id VARCHAR(50) NOT NULL,
    step VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL,
    date VARCHAR(50) NOT NULL,
    actor VARCHAR(100) NOT NULL,
    remarks TEXT
  )`,

  // Attendance Sessions Table
  `CREATE TABLE IF NOT EXISTS attendance_sessions (
    id VARCHAR(50) PRIMARY KEY,
    subject_id VARCHAR(50) NOT NULL,
    faculty_id VARCHAR(50) NOT NULL,
    date VARCHAR(30) NOT NULL,
    lecture_no INT NOT NULL
  )`,

  // Attendance Records Table
  `CREATE TABLE IF NOT EXISTS attendance_records (
    id VARCHAR(50) PRIMARY KEY,
    session_id VARCHAR(50) NOT NULL,
    student_id VARCHAR(50) NOT NULL,
    status VARCHAR(30) NOT NULL
  )`,

  // Appointments Table
  `CREATE TABLE IF NOT EXISTS appointments (
    id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    student_name VARCHAR(100) NOT NULL,
    student_dept VARCHAR(100) NOT NULL,
    student_enrol VARCHAR(50) NOT NULL,
    faculty_id VARCHAR(50) NOT NULL,
    faculty_name VARCHAR(100) NOT NULL,
    purpose TEXT NOT NULL,
    date VARCHAR(30) NOT NULL,
    time VARCHAR(30) NOT NULL,
    status VARCHAR(30) NOT NULL
  )`,

  // Boardroom Meetings Table
  `CREATE TABLE IF NOT EXISTS meetings (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    attendees TEXT NOT NULL,
    date VARCHAR(30) NOT NULL,
    time VARCHAR(30) NOT NULL,
    status VARCHAR(30) NOT NULL
  )`,

  // Seminars Table
  `CREATE TABLE IF NOT EXISTS seminars (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    speaker VARCHAR(100) NOT NULL,
    date VARCHAR(30) NOT NULL,
    description TEXT,
    attending_principal BOOLEAN DEFAULT 1
  )`,

  // PDF Templates Table
  `CREATE TABLE IF NOT EXISTS pdf_templates (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    size VARCHAR(30) NOT NULL,
    uploaded_at VARCHAR(50) NOT NULL,
    uploaded_by VARCHAR(100) NOT NULL,
    is_active INT DEFAULT 0
  )`,

  // Notifications Table
  `CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(30) NOT NULL,
    created_at VARCHAR(50) NOT NULL
  )`,

  // Audit Logs Table
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(50) PRIMARY KEY,
    timestamp VARCHAR(50) NOT NULL,
    action VARCHAR(100) NOT NULL,
    details TEXT
  )`
];

const seedDb = async () => {
  console.log('Starting DSSAMS Database Seeding...');
  
  try {
    // 1. Create Tables
    for (const sql of tablesSql) {
      await query(sql);
    }
    console.log('✓ All database tables created successfully.');

    // 2. Hash Password
    const passwordHash = await bcrypt.hash('password123', 10);

    // 3. Clear existing seed data (optional, but good for clean prototyping)
    await query(`DELETE FROM users`);
    await query(`DELETE FROM subjects`);
    await query(`DELETE FROM pdf_templates`);

    // 4. Seed Users
    const users = [
      // Students
      ['stud_1', 'John Doe', 'john.doe@dssams.edu', 'student', 'Computer Science', 'EN1001', 'Semester 5', '+1 555-0199', '2005-04-12', 'Male', '123 Academic Way, Apt 4B', 'Metro City', 'CA', '90210', 'Robert Doe', '+1 555-0100', 'robert.doe@example.com', 'Greenwood Academy High School', '12th Grade / High School', 'National Merit Scholar, Science Olympiad 1st Place', 'B.Tech CSE - Semester 5', '2024-08-15', 'Basketball, Swimming', 'Digital Painting, Sketching', 'Coding Club (Lead), Robotics Club', passwordHash, null],
      ['stud_2', 'Jane Smith', 'jane.smith@dssams.edu', 'student', 'Computer Science', 'EN1002', 'Semester 5', '+1 555-0188', '2005-09-21', 'Female', '456 University Avenue, Apt 2C', 'Silicon Valley', 'CA', '94025', 'Alice Smith', '+1 555-0200', 'alice.smith@example.com', 'Silicon Valley High', '12th Grade / AP Scholar', "Dean's List, Hackathon Winner", 'B.Tech CSE - Semester 5', '2024-08-15', 'Tennis, Volleyball', 'Photography, Piano', 'Women In Tech (Co-Founder), Chess Club', passwordHash, null],
      ['stud_3', 'Bob Johnson', 'bob.johnson@dssams.edu', 'student', 'Information Technology', 'EN1003', 'Semester 3', '+1 555-0177', '2006-02-14', 'Male', '789 Oak Lane', 'Oakland', 'CA', '94607', 'Arthur Johnson', '+1 555-0300', 'arthur.j@example.com', 'Oakland Tech High School', '12th Grade', 'Robotics Regional Champion', 'B.Tech IT - Semester 3', '2025-08-15', 'Soccer, Cross Country', 'Drama, Pottery', 'AI Guild, Gaming League', passwordHash, null],
      
      // Faculty
      ['fac_1', 'Dr. Alice Vance', 'alice.vance@dssams.edu', 'faculty', 'Computer Science', null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, passwordHash, 'Assistant Professor'],
      ['fac_2', 'Dr. Bob Carter', 'bob.carter@dssams.edu', 'faculty', 'Computer Science', null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, passwordHash, 'Associate Professor'],
      ['fac_3', 'Prof. Charlie Miller', 'charlie.miller@dssams.edu', 'faculty', 'Computer Science', null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, passwordHash, 'Professor'],
      ['fac_4', 'Dr. Sarah Connor', 'sarah.connor@dssams.edu', 'faculty', 'Information Technology', null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, passwordHash, 'Assistant Professor'],

      // HOD
      ['hod_cs', 'Dr. David Foster', 'david.foster@dssams.edu', 'hod', 'Computer Science', null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, passwordHash, null],
      ['hod_it', 'Dr. Emily Watson', 'emily.watson@dssams.edu', 'hod', 'Information Technology', null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, passwordHash, null],

      // Registrar Staff
      ['staff_1', 'Mrs. Sarah Davis', 'staff.davis@dssams.edu', 'staff', 'Student Section', null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, passwordHash, null],

      // Principal
      ['principal_1', 'Dr. Ethan Hunt', 'ethan.hunt@dssams.edu', 'principal', 'Administration', null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, passwordHash, null],

      // Admin
      ['admin_1', 'Alex Mercer', 'alex.mercer@dssams.edu', 'admin', 'IT Operations', null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, passwordHash, null]
    ];

    for (const u of users) {
      await query(
        `INSERT INTO users (
          id, name, email, role, department, enrollment_no, semester, phone, 
          dob, gender, address, city, state, zip, parentName, parentPhone, parentEmail, 
          lastSchool, gradeCompleted, achievements, desiredGrade, startDate, 
          sports, arts, clubs, password_hash, rank
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        u
      );
    }
    console.log(`✓ Seeded ${users.length} simulation accounts (Password hash: "password123").`);

    // 5. Seed Subjects
    const subjects = [
      ['sub_cs301', 'Database Management Systems', 'CS-301', 'Computer Science', 'Semester 5'],
      ['sub_cs302', 'Software Engineering', 'CS-302', 'Computer Science', 'Semester 5'],
      ['sub_cs303', 'Computer Networks', 'CS-303', 'Computer Science', 'Semester 5'],
      ['sub_cs304', 'Web Technologies', 'CS-304', 'Computer Science', 'Semester 5'],
      ['sub_it301', 'Object Oriented Programming', 'IT-301', 'Information Technology', 'Semester 3']
    ];

    for (const s of subjects) {
      await query(`INSERT INTO subjects (id, name, code, department, semester) VALUES (?, ?, ?, ?, ?)`, s);
    }
    console.log(`✓ Seeded ${subjects.length} academic courses.`);

    // 6. Seed Deployed PDF template
    await query(
      `INSERT INTO pdf_templates (id, name, size, uploaded_at, uploaded_by, is_active) VALUES (?, ?, ?, ?, ?, ?)`,
      ['pdf_1', 'Student_Application_School_Form_v1.pdf', '1.4 MB', new Date().toISOString(), 'Alex Mercer (Admin)', 1]
    );
    console.log('✓ Seeded active PDF template layout configuration.');

    // 7. Seed Appointments
    await query(`DELETE FROM appointments`);
    await query(
      `INSERT INTO appointments (id, student_id, student_name, student_dept, student_enrol, faculty_id, faculty_name, purpose, date, time, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['appt_1', 'stud_1', 'John Doe', 'Computer Science', 'EN1001', 'fac_1', 'Dr. Alice Vance', 'Discussion regarding semester project guidelines', '2026-06-29', '10:30', 'PENDING']
    );
    await query(
      `INSERT INTO appointments (id, student_id, student_name, student_dept, student_enrol, faculty_id, faculty_name, purpose, date, time, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['appt_2', 'stud_2', 'Jane Smith', 'Computer Science', 'EN1002', 'fac_1', 'Dr. Alice Vance', 'Syllabus doubt clarification', '2026-06-29', '11:00', 'ALLOWED']
    );

    // 8. Seed meetings & seminars
    await query(`DELETE FROM meetings`);
    await query(`DELETE FROM seminars`);
    await query(
      `INSERT INTO meetings (id, title, attendees, date, time, status) VALUES (?, ?, ?, ?, ?, ?)`,
      ['meet_1', 'Department Curriculum Audit', 'Dr. David Foster (CS HOD), Prof. Charlie Miller', '2026-06-30', '15:00', 'SCHEDULED']
    );
    await query(
      `INSERT INTO seminars (id, title, speaker, date, description, attending_principal) VALUES (?, ?, ?, ?, ?, ?)`,
      ['sem_1', 'National Seminar on AI in Higher Education', 'Dr. Ramesh Kumar (IIT B)', '2026-07-05', 'Exploring the impact of AI tools in engineering education.', 1]
    );

    console.log('✓ Mock database fully initialized and seeded successfully!');
  } catch (err) {
    console.error('Seeding process failed with error:', err.message);
  }
};

if (require.main === module) {
  seedDb();
}

module.exports = { seedDb };
