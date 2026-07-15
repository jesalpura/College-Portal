import React, { useContext, useState } from 'react';
import { MockDbContext } from '../context/MockDbContext';
import { 
  Calendar, 
  CheckCircle, 
  Users, 
  AlertTriangle, 
  BarChart3, 
  UserCheck, 
  CalendarCheck,
  XCircle,
  Clock,
  CheckCircle2
} from 'lucide-react';

export default function FacultyDashboard() {
  const { 
    activeUserId, 
    activeUser, 
    subjects, 
    users, 
    sessions, 
    markAttendance,
    getStudentAttendanceStats,
    appointments,
    updateAppointmentStatus
  } = useContext(MockDbContext);

  const [activeTab, setActiveTab] = useState('mark'); // 'mark' | 'appointments' | 'reports'
  
  // Mark Attendance Form State
  const [selectedSubjectId, setSelectedSubjectId] = useState(() => activeUser?.subjects?.[0] || 'sub_cs301');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [lectureNo, setLectureNo] = useState(1);
  
  const currentSubject = subjects.find(s => s.id === selectedSubjectId);
  const deptStudents = users.filter(
    u => u.role === 'student' && u.department === (currentSubject?.department || activeUser?.department)
  );

  const [attendanceMap, setAttendanceMap] = useState({});

  // Sync attendance map if student list changes
  React.useEffect(() => {
    const initialMap = {};
    deptStudents.forEach(s => {
      initialMap[s.id] = 'PRESENT';
    });
    setAttendanceMap(initialMap);
  }, [selectedSubjectId, users]);

  const toggleAttendance = (studentId) => {
    setAttendanceMap(prev => ({
      ...prev,
      [studentId]: prev[studentId] === 'PRESENT' ? 'ABSENT' : 'PRESENT'
    }));
  };

  const handleMarkAll = (status) => {
    const updated = {};
    deptStudents.forEach(s => {
      updated[s.id] = status;
    });
    setAttendanceMap(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const recordsArray = Object.keys(attendanceMap).map(studentId => ({
      studentId,
      status: attendanceMap[studentId]
    }));

    markAttendance(selectedSubjectId, activeUserId, date, lectureNo, recordsArray);
    alert('Attendance submitted successfully to simulated database!');
  };

  // Appointments mapping
  const myAppts = appointments.filter(a => a.facultyId === activeUserId);
  const pendingAppts = myAppts.filter(a => a.status === 'PENDING');
  const allowedAppts = myAppts.filter(a => a.status === 'ALLOWED');

  const facultySubjects = subjects.filter(s => activeUser?.subjects?.includes(s.id));
  
  const studentReports = deptStudents.map(student => {
    const studentStats = getStudentAttendanceStats(student.id);
    const facultySubStats = studentStats.subjects.filter(s => activeUser?.subjects?.includes(s.id));
    return {
      id: student.id,
      name: student.name,
      enrollment: student.enrollment_no,
      subjects: facultySubStats
    };
  });

  return (
    <div className="space-y-8 bg-white text-zinc-900">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0 border-b border-zinc-200 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-black tracking-tight">Faculty Dashboard</h1>
          <p className="text-zinc-500 text-sm mt-1">
            Faculty: <span className="text-red-600 font-bold">{activeUser?.name} ({activeUser?.rank})</span>
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex space-x-2 bg-zinc-150 p-1.5 rounded-xl border border-zinc-200">
          <button 
            onClick={() => setActiveTab('mark')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'mark' 
                ? 'bg-red-600 text-white shadow' 
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Mark Attendance</span>
          </button>

          <button 
            onClick={() => setActiveTab('appointments')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'appointments' 
                ? 'bg-red-600 text-white shadow' 
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Appointments ({pendingAppts.length})</span>
          </button>
          
          {(activeUser?.rank === 'Associate Professor' || activeUser?.rank === 'Professor') && (
            <button 
              onClick={() => setActiveTab('reports')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 ${
                activeTab === 'reports' 
                  ? 'bg-red-600 text-white shadow' 
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Attendance Reports</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab: Mark Attendance */}
      {activeTab === 'mark' && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Settings Sidebar */}
          <div className="lg:col-span-1 glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 h-fit space-y-6">
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block">Session Details</span>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-500 font-bold uppercase mb-2">Subject / Course</label>
                <select 
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full glass-input rounded-xl p-3 text-xs font-bold focus:outline-none"
                >
                  {facultySubjects.map(sub => (
                    <option key={sub.id} value={sub.id}>{sub.code} - {sub.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-zinc-500 font-bold uppercase mb-2">Date</label>
                <input 
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full glass-input rounded-xl p-3 text-xs font-bold focus:outline-none text-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-500 font-bold uppercase mb-2">Lecture Number</label>
                <select 
                  value={lectureNo}
                  onChange={(e) => setLectureNo(Number(e.target.value))}
                  className="w-full glass-input rounded-xl p-3 text-xs font-bold focus:outline-none"
                >
                  <option value={1}>Lecture 1 (09:00 AM - 10:00 AM)</option>
                  <option value={2}>Lecture 2 (10:00 AM - 11:00 AM)</option>
                  <option value={3}>Lecture 3 (11:30 AM - 12:30 PM)</option>
                  <option value={4}>Lecture 4 (12:30 PM - 01:30 PM)</option>
                </select>
              </div>

              <div className="border-t border-zinc-200 pt-4 flex space-x-2">
                <button 
                  type="button" 
                  onClick={() => handleMarkAll('PRESENT')}
                  className="flex-1 bg-white border border-zinc-300 hover:bg-zinc-100 text-zinc-800 font-bold py-2 rounded-lg text-xs transition"
                >
                  All Present
                </button>
                <button 
                  type="button" 
                  onClick={() => handleMarkAll('ABSENT')}
                  className="flex-1 bg-white border border-zinc-300 hover:bg-zinc-100 text-zinc-800 font-bold py-2 rounded-lg text-xs transition"
                >
                  All Absent
                </button>
              </div>

              <button 
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl shadow transition mt-4 text-xs"
              >
                Submit Session Attendance
              </button>
            </form>
          </div>

          {/* Student Toggle Grid */}
          <div className="lg:col-span-2 glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200">
            <div className="flex justify-between items-center mb-6">
              <div>
                <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold">Student Registry Rollcall</span>
                <p className="text-xs text-zinc-500 mt-0.5">Toggle student presence for class recording</p>
              </div>
              <div className="flex items-center space-x-2 text-xs bg-white border border-zinc-200 px-3 py-1.5 rounded-lg">
                <Users className="w-4 h-4 text-red-650" />
                <span className="font-bold text-black">{deptStudents.length} Students listed</span>
              </div>
            </div>

            <div className="divide-y divide-zinc-200">
              {deptStudents.map(student => {
                const isPresent = attendanceMap[student.id] === 'PRESENT';
                return (
                  <div 
                    key={student.id} 
                    className="py-4 flex justify-between items-center hover:bg-zinc-100/40 px-2 rounded-xl transition"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 rounded-full bg-red-50 border border-red-200 flex items-center justify-center font-bold text-xs text-red-650">
                        {student.name.split(' ').map(n=>n[0]).join('')}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-black">{student.name}</h4>
                        <span className="text-[11px] text-zinc-400 font-mono">{student.enrollment_no}</span>
                      </div>
                    </div>

                    <button 
                      onClick={() => toggleAttendance(student.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border flex items-center space-x-1.5 ${
                        isPresent 
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800' 
                          : 'bg-red-50 border-red-300 text-red-800'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${isPresent ? 'bg-emerald-500' : 'bg-red-600'}`}></span>
                      <span>{isPresent ? 'Present' : 'Absent'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Tab: Appointments Section */}
      {activeTab === 'appointments' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Pending requests */}
          <div className="glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-4">
            <div className="flex justify-between items-center border-b border-zinc-200 pb-2">
              <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold flex items-center space-x-2">
                <Clock className="w-4 h-4 text-amber-500" />
                <span>Pending Meeting Requests</span>
              </span>
              <span className="bg-amber-100 border border-amber-300 text-amber-800 text-xs px-2 py-0.5 rounded-full font-bold">
                {pendingAppts.length} Needs Review
              </span>
            </div>

            {pendingAppts.length === 0 ? (
              <div className="text-center py-12 text-zinc-400 text-xs">
                No pending appointment requests.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingAppts.map(appt => (
                  <div key={appt.id} className="p-4 bg-white border border-zinc-200 rounded-xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-extrabold text-sm text-black">{appt.purpose}</h4>
                        <p className="text-[11px] text-zinc-500 mt-0.5">
                          Student: <span className="text-red-700 font-bold">{appt.studentName} ({appt.studentDept})</span>
                        </p>
                        <p className="text-[10px] text-zinc-400 font-semibold font-mono mt-0.5">
                          Requested Slot: {appt.date} at {appt.time}
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2 pt-2 border-t border-zinc-100">
                      <button 
                        onClick={() => updateAppointmentStatus(appt.id, 'DECLINED')}
                        className="bg-red-50 hover:bg-red-100 border border-red-300 text-red-800 px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Decline</span>
                      </button>
                      <button 
                        onClick={() => updateAppointmentStatus(appt.id, 'ALLOWED')}
                        className="bg-red-600 hover:bg-red-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Allow meeting</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Confirmed meetings */}
          <div className="glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-4">
            <div className="flex justify-between items-center border-b border-zinc-200 pb-2">
              <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Confirmed Meeting Schedule</span>
              </span>
              <span className="bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs px-2 py-0.5 rounded-full font-bold">
                {allowedAppts.length} Approved
              </span>
            </div>

            {allowedAppts.length === 0 ? (
              <div className="text-center py-12 text-zinc-400 text-xs">
                No confirmed meetings scheduled today.
              </div>
            ) : (
              <div className="space-y-2">
                {allowedAppts.map(appt => (
                  <div key={appt.id} className="p-3 bg-white border border-zinc-200 rounded-xl text-xs space-y-1">
                    <div className="flex justify-between font-bold text-black">
                      <span>{appt.purpose}</span>
                      <span className="text-red-650">{appt.time} ({appt.date})</span>
                    </div>
                    <p className="text-zinc-500 font-medium">Student: {appt.studentName} ({appt.studentDept})</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Tab: Reports */}
      {activeTab === 'reports' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center space-x-4">
              <div className="w-12 h-12 bg-red-100 border border-red-200 rounded-xl flex items-center justify-center text-red-600">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Dept Class Strength</span>
                <h3 className="text-2xl font-extrabold text-black">{deptStudents.length} Students</h3>
              </div>
            </div>
            <div className="glass-card p-5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center space-x-4">
              <div className="w-12 h-12 bg-red-100 border border-red-200 rounded-xl flex items-center justify-center text-red-600">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Recorded Sessions</span>
                <h3 className="text-2xl font-extrabold text-black">
                  {sessions.filter(s => activeUser?.subjects?.includes(s.subjectId)).length} Lectures
                </h3>
              </div>
            </div>
            <div className="glass-card p-5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center space-x-4">
              <div className="w-12 h-12 bg-red-100 border border-red-200 rounded-xl flex items-center justify-center text-red-600">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Attendance Defaulters</span>
                <h3 className="text-2xl font-extrabold text-black">
                  {studentReports.filter(rep => rep.subjects.some(s => s.percentage < 75)).length} Flags
                </h3>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200">
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block mb-4">Course Enrollment Attendance Sheet</span>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-650 font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Enrollment No</th>
                    {facultySubjects.map(sub => (
                      <th key={sub.id} className="py-3 px-4 text-center">{sub.code}</th>
                    ))}
                    <th className="py-3 px-4 text-right">Warnings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {studentReports.map(rep => (
                    <tr key={rep.id} className="hover:bg-zinc-100/50 transition">
                      <td className="py-4 px-4 font-bold text-black">{rep.name}</td>
                      <td className="py-4 px-4 text-zinc-500 font-mono">{rep.enrollment}</td>
                      {facultySubjects.map(sub => {
                        const subStat = rep.subjects.find(s => s.id === sub.id) || { percentage: 100, present: 0, total: 0 };
                        const isShortage = subStat.percentage < 75;
                        return (
                          <td key={sub.id} className="py-4 px-4 text-center">
                            <div className="flex flex-col items-center">
                              <span className={`font-bold ${isShortage ? 'text-red-650 font-extrabold' : 'text-zinc-800'}`}>
                                {subStat.percentage}%
                              </span>
                              <span className="text-[9px] text-zinc-400">({subStat.present}/{subStat.total})</span>
                            </div>
                          </td>
                        );
                      })}
                      <td className="py-4 px-4 text-right">
                        {rep.subjects.some(s => s.percentage < 75) ? (
                          <span className="bg-red-100 border border-red-300 text-red-800 px-2 py-0.5 rounded text-[9px] font-bold uppercase">Defaulter</span>
                        ) : (
                          <span className="bg-emerald-100 border border-emerald-300 text-emerald-800 px-2 py-0.5 rounded text-[9px] font-bold uppercase">Clear</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
