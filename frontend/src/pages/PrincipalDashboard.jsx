import React, { useContext, useState } from 'react';
import { MockDbContext } from '../context/MockDbContext';
import { 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  LineChart, 
  History, 
  XCircle, 
  ShieldCheck, 
  Award,
  TrendingUp,
  FileCheck,
  CalendarCheck,
  Briefcase,
  Layers,
  GraduationCap
} from 'lucide-react';

export default function PrincipalDashboard() {
  const { 
    applications, 
    activeUser, 
    auditLogs, 
    updateApplicationStatus, 
    users,
    meetings,
    schedulePrincipalMeeting,
    seminars,
    scheduleSeminar,
    toggleSeminarAttendance
  } = useContext(MockDbContext);

  const [activeTab, setActiveTab] = useState('approvals'); // 'approvals' | 'scheduler' | 'seminars' | 'logs'
  const [remarksMap, setRemarksMap] = useState({});
  const [selectedApp, setSelectedApp] = useState(null);

  // Meeting scheduler state variables
  const [meetTitle, setMeetTitle] = useState('');
  const [selectedFacultyIds, setSelectedFacultyIds] = useState([]);
  const [meetDate, setMeetDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [meetTime, setMeetTime] = useState('14:00');

  // Seminar scheduler state variables
  const [semTitle, setSemTitle] = useState('');
  const [semSpeaker, setSemSpeaker] = useState('');
  const [semDate, setSemDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [semDesc, setSemDesc] = useState('');

  const principalQueue = applications.filter(app => app.currentStage === 'Principal Approval');

  const handleAction = (appId, action) => {
    const remarks = remarksMap[appId] || '';
    updateApplicationStatus(appId, action, `${activeUser.name} (Principal)`, remarks);
    setRemarksMap(prev => ({ ...prev, [appId]: '' }));
    setSelectedApp(null);
  };

  const handleRemarksChange = (appId, val) => {
    setRemarksMap(prev => ({ ...prev, [appId]: val }));
  };

  const handleFacultySelectToggle = (id, name) => {
    if (selectedFacultyIds.includes(name)) {
      setSelectedFacultyIds(prev => prev.filter(n => n !== name));
    } else {
      setSelectedFacultyIds(prev => [...prev, name]);
    }
  };

  const handleScheduleMeeting = (e) => {
    e.preventDefault();
    if (!meetTitle || selectedFacultyIds.length === 0) {
      alert('Please fill out the meeting title and select at least one faculty member.');
      return;
    }
    schedulePrincipalMeeting(meetTitle, selectedFacultyIds, meetDate, meetTime);
    setMeetTitle('');
    setSelectedFacultyIds([]);
    alert('Faculty Board meeting scheduled and logged!');
  };

  const handleScheduleSeminar = (e) => {
    e.preventDefault();
    if (!semTitle || !semSpeaker) return;
    scheduleSeminar(semTitle, semSpeaker, semDate, semDesc);
    setSemTitle('');
    setSemSpeaker('');
    setSemDesc('');
    alert('Academic seminar created successfully!');
  };

  // Mock Institution analytics
  const totalStudents = users.filter(u => u.role === 'student').length;
  const pendingCount = applications.filter(app => app.status.startsWith('Pending')).length;
  const approvedCount = applications.filter(app => app.status === 'Approved').length;

  const facultyMembers = users.filter(u => u.role === 'faculty');

  return (
    <div className="space-y-8 bg-white text-zinc-900">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0 border-b border-zinc-200 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-black tracking-tight">Principal Executive Console</h1>
          <p className="text-zinc-500 text-sm mt-1">
            Principal Administrator: <span className="text-red-650 font-bold">{activeUser?.name}</span>
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex space-x-2 bg-zinc-150 p-1.5 rounded-xl border border-zinc-200">
          <button 
            onClick={() => setActiveTab('approvals')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'approvals' 
                ? 'bg-red-600 text-white shadow' 
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Executive Approvals ({principalQueue.length})</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('scheduler')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'scheduler' 
                ? 'bg-red-600 text-white shadow' 
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Faculty Boardroom ({meetings.length})</span>
          </button>

          <button 
            onClick={() => setActiveTab('seminars')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'seminars' 
                ? 'bg-red-600 text-white shadow' 
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Seminars Tracker</span>
          </button>

          <button 
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'logs' 
                ? 'bg-red-600 text-white shadow' 
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <History className="w-4 h-4" />
            <span>System Logs</span>
          </button>
        </div>
      </div>

      {/* Institutional Stats */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card p-5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center space-x-4">
          <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center text-red-600">
            <LineChart className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Institution Size</span>
            <h3 className="text-2xl font-extrabold text-black">{totalStudents} Students</h3>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center space-x-4">
          <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center text-red-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Active Pipeline</span>
            <h3 className="text-2xl font-extrabold text-black">{pendingCount} Requests</h3>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center space-x-4">
          <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center text-red-600">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Certificates Issued</span>
            <h3 className="text-2xl font-extrabold text-black">{approvedCount} Issued</h3>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center space-x-4">
          <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center text-red-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Avg Attendance</span>
            <h3 className="text-2xl font-extrabold text-black">82%</h3>
          </div>
        </div>
      </section>

      {/* Tab Content: Approvals Queue */}
      {activeTab === 'approvals' && (
        <section className="glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-6">
          <div className="flex justify-between items-center border-b border-zinc-200 pb-4">
            <h2 className="text-lg font-bold text-black flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-red-650" />
              <span>Executive Approvals (Transfer & Migration)</span>
            </h2>
            <span className="bg-red-100 border border-red-300 text-red-800 text-xs px-2.5 py-1 rounded-full font-bold">
              {principalQueue.length} Sign-off Pending
            </span>
          </div>

          {principalQueue.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-zinc-300 rounded-xl bg-white">
              <CheckCircle className="w-12 h-12 text-emerald-600/40 mx-auto mb-3" />
              <p className="text-zinc-500 text-sm">All high-level certificates are cleared.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {principalQueue.map(app => (
                <div 
                  key={app.id} 
                  className={`p-4 rounded-xl border transition ${
                    selectedApp?.id === app.id 
                      ? 'bg-red-50/20 border-red-300' 
                      : 'bg-white border-zinc-200 hover:border-zinc-350'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-extrabold text-sm text-black">{app.studentName}</h4>
                      <div className="flex space-x-2 text-[11px] text-zinc-500 mt-0.5">
                        <span className="text-red-750 font-bold">{app.serviceType}</span>
                        <span>•</span>
                        <span className="font-semibold text-zinc-800">{app.department}</span>
                        <span>•</span>
                        <span>{new Date(app.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => setSelectedApp(selectedApp?.id === app.id ? null : app)}
                      className="bg-zinc-800 hover:bg-zinc-950 text-white font-bold px-2.5 py-1.5 rounded text-[11px] transition"
                    >
                      {selectedApp?.id === app.id ? 'Hide Details' : 'Review & Sign'}
                    </button>
                  </div>

                  {selectedApp?.id === app.id && (
                    <div className="mt-4 pt-4 border-t border-zinc-200 space-y-4 animate-fade-in text-xs bg-white p-3 rounded-lg">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-red-50/20 border border-red-200 p-3 rounded-lg text-xs space-y-1">
                          <span className="font-extrabold text-[9px] uppercase tracking-wider text-red-700">1. HOD Endorsement</span>
                          <p className="text-zinc-800">"{app.history.find(h => h.step === 'HOD Approval')?.remarks || 'Approved.'}"</p>
                          <span className="text-[9px] text-zinc-400 block font-semibold">Actor: {app.history.find(h => h.step === 'HOD Approval')?.actor}</span>
                        </div>
                        
                        <div className="bg-zinc-50 border border-zinc-200 p-3 rounded-lg text-xs space-y-1">
                          <span className="font-extrabold text-[9px] uppercase tracking-wider text-zinc-500">2. Registrar Verification</span>
                          <p className="text-zinc-800">"{app.history.find(h => h.step === 'Student Section Verification')?.remarks || 'Verified.'}"</p>
                          <span className="text-[9px] text-zinc-400 block font-semibold">Actor: {app.history.find(h => h.step === 'Student Section Verification')?.actor}</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1.5">Executive Review Remarks</label>
                        <input 
                          type="text"
                          value={remarksMap[app.id] || ''}
                          onChange={(e) => handleRemarksChange(app.id, e.target.value)}
                          placeholder="e.g. Verified clearance folders. Final approval granted."
                          className="w-full glass-input rounded-lg p-2.5 text-xs focus:outline-none"
                        />
                      </div>

                      <div className="flex justify-end space-x-2">
                        <button 
                          onClick={() => handleAction(app.id, 'reject')}
                          className="bg-red-50 hover:bg-red-100 border border-red-300 text-red-800 px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject Request</span>
                        </button>
                        <button 
                          onClick={() => handleAction(app.id, 'approve')}
                          className="bg-red-600 hover:bg-red-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1"
                        >
                          <FileCheck className="w-3.5 h-3.5" />
                          <span>Grant Approval & Issue</span>
                        </button>
                      </div>

                    </div>
                  )}

                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab Content: Faculty Boardroom Meetings Scheduler */}
      {activeTab === 'scheduler' && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Schedule Meeting Form */}
          <div className="lg:col-span-1 glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 h-fit space-y-4">
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block border-b border-zinc-200 pb-2">Schedule Faculty Boardroom Meeting</span>
            
            <form onSubmit={handleScheduleMeeting} className="space-y-4">
              <div>
                <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">Meeting Title</label>
                <input 
                  type="text"
                  value={meetTitle}
                  onChange={(e) => setMeetTitle(e.target.value)}
                  placeholder="e.g. Semester Evaluation Meeting"
                  className="w-full glass-input rounded-xl p-3 text-xs focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-2">Select Attendees</label>
                <div className="space-y-2 max-h-40 overflow-y-auto bg-white p-2 border border-zinc-200 rounded-xl">
                  {facultyMembers.map(fac => (
                    <label key={fac.id} className="flex items-center space-x-2 text-xs font-medium cursor-pointer p-1 hover:bg-zinc-50 rounded">
                      <input 
                        type="checkbox"
                        checked={selectedFacultyIds.includes(fac.name)}
                        onChange={() => handleFacultySelectToggle(fac.id, fac.name)}
                        className="rounded border-zinc-300 text-red-600 focus:ring-red-500"
                      />
                      <span>{fac.name} ({fac.department})</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">Date</label>
                  <input 
                    type="date"
                    value={meetDate}
                    onChange={(e) => setMeetDate(e.target.value)}
                    className="w-full glass-input rounded-xl p-3 text-xs focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">Time</label>
                  <input 
                    type="time"
                    value={meetTime}
                    onChange={(e) => setMeetTime(e.target.value)}
                    className="w-full glass-input rounded-xl p-3 text-xs focus:outline-none"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-lg text-xs transition"
              >
                Schedule Board Meeting
              </button>
            </form>
          </div>

          {/* Board Meetings Agenda list */}
          <div className="lg:col-span-2 glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-4">
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block border-b border-zinc-200 pb-2">Principal Boardroom Agenda Ledger</span>
            
            {meetings.length === 0 ? (
              <div className="text-center py-12 text-zinc-400 text-xs bg-white border rounded-xl">
                No boardroom meetings scheduled.
              </div>
            ) : (
              <div className="space-y-3">
                {meetings.map(meet => (
                  <div key={meet.id} className="p-4 bg-white border border-zinc-200 rounded-xl space-y-2">
                    <div className="flex justify-between items-center border-b border-zinc-100 pb-1">
                      <h4 className="font-extrabold text-sm text-black">{meet.title}</h4>
                      <span className="bg-red-100 border border-red-300 text-red-800 text-[10px] px-2 py-0.5 rounded font-bold">
                        {meet.date} at {meet.time}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-500 font-medium">
                      <span className="font-bold text-zinc-800 block">Invited Faculty Coordinates:</span>
                      <p className="mt-1">{meet.attendees.join(', ')}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </section>
      )}

      {/* Tab Content: Seminars & Conferences tracker */}
      {activeTab === 'seminars' && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Add Seminar Form */}
          <div className="lg:col-span-1 glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 h-fit space-y-4">
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block border-b border-zinc-200 pb-2">Schedule New Academic Seminar</span>
            
            <form onSubmit={handleScheduleSeminar} className="space-y-4">
              <div>
                <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">Seminar Topic / Title</label>
                <input 
                  type="text"
                  value={semTitle}
                  onChange={(e) => setSemTitle(e.target.value)}
                  placeholder="e.g. Advancements in Quantum Networks"
                  className="w-full glass-input rounded-xl p-3 text-xs focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">Guest Keynote Speaker</label>
                <input 
                  type="text"
                  value={semSpeaker}
                  onChange={(e) => setSemSpeaker(e.target.value)}
                  placeholder="e.g. Dr. Rajesh Vance (IISc)"
                  className="w-full glass-input rounded-xl p-3 text-xs focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">Date</label>
                <input 
                  type="date"
                  value={semDate}
                  onChange={(e) => setSemDate(e.target.value)}
                  className="w-full glass-input rounded-xl p-3 text-xs focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">Seminar Synopsis / Description</label>
                <textarea 
                  value={semDesc}
                  onChange={(e) => setSemDesc(e.target.value)}
                  placeholder="Summary of scope..."
                  rows="3"
                  className="w-full glass-input rounded-xl p-3 text-xs focus:outline-none"
                  required
                ></textarea>
              </div>

              <button 
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-lg text-xs transition"
              >
                Publish Academic Seminar
              </button>
            </form>
          </div>

          {/* Seminars List tracker */}
          <div className="lg:col-span-2 glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-4">
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block border-b border-zinc-200 pb-2">Academic Seminars Ledger</span>
            
            <div className="space-y-4">
              {seminars.map(sem => (
                <div key={sem.id} className="p-4 bg-white border border-zinc-200 rounded-xl space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-extrabold text-sm text-black">{sem.title}</h4>
                      <p className="text-xs text-zinc-500 font-medium">Speaker: <strong className="text-zinc-950 font-bold">{sem.speaker}</strong> on {sem.date}</p>
                    </div>
                    
                    <button 
                      onClick={() => toggleSeminarAttendance(sem.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                        sem.attendingPrincipal
                          ? 'bg-red-600 text-white border-red-700 shadow-sm'
                          : 'bg-white border-zinc-300 text-zinc-650 hover:text-black'
                      }`}
                    >
                      {sem.attendingPrincipal ? '✓ Attending Seminar' : 'Mark Attending'}
                    </button>
                  </div>
                  <p className="text-[11px] text-zinc-500 leading-normal italic">
                    "{sem.description}"
                  </p>
                </div>
              ))}
            </div>
          </div>

        </section>
      )}

      {/* Tab Content: Logs */}
      {activeTab === 'logs' && (
        <section className="glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-4">
          <div className="flex items-center space-x-2 border-b border-zinc-200 pb-2">
            <History className="w-5 h-5 text-zinc-500" />
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block">System Transaction Ledger</span>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {auditLogs.map(log => (
              <div key={log.id} className="p-3 bg-white border border-zinc-200 rounded-xl space-y-1 text-[10px]">
                <div className="flex justify-between items-center text-zinc-500 font-mono">
                  <span>{log.action}</span>
                  <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="text-zinc-800 font-semibold">{log.details}</p>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
