import React, { useContext, useState } from 'react';
import { MockDbContext } from '../context/MockDbContext';
import { 
  FileText, 
  Plus, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Download, 
  QrCode,
  X,
  FileCheck,
  Printer,
  CalendarCheck,
  UserCheck
} from 'lucide-react';

export default function StudentDashboard() {
  const { 
    activeUserId, 
    activeUser, 
    applications, 
    submitApplication, 
    getStudentAttendanceStats,
    users,
    appointments,
    requestAppointment,
    pdfTemplate
  } = useContext(MockDbContext);

  const [activeSubSection, setActiveSubSection] = useState('certificates'); // 'certificates' | 'appointments'

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [serviceType, setServiceType] = useState('Bonafide Certificate');
  const [remarks, setRemarks] = useState('');
  const [attachedFiles, setAttachedFiles] = useState([]);
  
  // Appt state
  const [facultyId, setFacultyId] = useState(() => users.filter(u => u.role === 'faculty')[0]?.id || '');
  const [apptPurpose, setApptPurpose] = useState('');
  const [apptDate, setApptDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [apptTime, setApptTime] = useState('10:00');

  // Modal display states
  const [selectedApp, setSelectedApp] = useState(null);
  const [showCertificate, setShowCertificate] = useState(null);
  const [showPrintableForm, setShowPrintableForm] = useState(null);

  // Fetch current student attendance data
  const stats = getStudentAttendanceStats(activeUserId);

  // Filter student applications and appointments
  const myApps = applications.filter(app => app.studentId === activeUserId);
  const myAppts = appointments.filter(a => a.studentId === activeUserId);

  const handleApplySubmit = (e) => {
    e.preventDefault();
    if (attachedFiles.length === 0) {
      alert('Please attach at least one supporting document.');
      return;
    }
    submitApplication(activeUserId, serviceType, remarks, attachedFiles);
    setRemarks('');
    setAttachedFiles([]);
    setShowApplyModal(false);
  };

  const handleApptSubmit = (e) => {
    e.preventDefault();
    if (!apptPurpose) return;
    requestAppointment(activeUserId, facultyId, apptPurpose, apptDate, apptTime);
    setApptPurpose('');
    alert('Appointment request submitted to faculty member successfully!');
  };

  const addMockFile = (fileName) => {
    if (!attachedFiles.includes(fileName)) {
      setAttachedFiles([...attachedFiles, fileName]);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
      case 'ALLOWED':
        return <span className="bg-emerald-100 border border-emerald-300 text-emerald-800 px-2.5 py-0.5 rounded-full text-xs font-bold">Approved</span>;
      case 'Pending HOD Approval':
      case 'Pending Staff Verification':
      case 'Pending Principal Approval':
      case 'PENDING':
        return <span className="bg-amber-100 border border-amber-300 text-amber-800 px-2.5 py-0.5 rounded-full text-xs font-bold">{status}</span>;
      case 'Rejected':
      case 'DECLINED':
      case 'Rejected by HOD':
      case 'Rejected by Student Section':
      case 'Rejected by Principal':
        return <span className="bg-red-100 border border-red-300 text-red-800 px-2.5 py-0.5 rounded-full text-xs font-bold">{status}</span>;
      default:
        return <span className="bg-zinc-100 border border-zinc-300 text-zinc-600 px-2.5 py-0.5 rounded-full text-xs font-bold">{status}</span>;
    }
  };

  return (
    <div className="space-y-8 text-zinc-900 bg-white">
      
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0 border-b border-zinc-200 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-black tracking-tight">Student Hub</h1>
          <p className="text-zinc-500 text-sm mt-1">
            Welcome back, student <span className="text-red-600 font-bold">{activeUser?.name} ({activeUser?.enrollment_no})</span>.
          </p>
        </div>
        
        <div className="flex space-x-2">
          <button 
            onClick={() => setActiveSubSection(activeSubSection === 'certificates' ? 'appointments' : 'certificates')}
            className="bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-300 font-bold px-4 py-2.5 rounded-xl transition flex items-center space-x-2"
          >
            {activeSubSection === 'certificates' ? (
              <>
                <CalendarCheck className="w-5 h-5" />
                <span>Manage Appointments</span>
              </>
            ) : (
              <>
                <FileText className="w-5 h-5" />
                <span>Academic Certificates</span>
              </>
            )}
          </button>

          <button 
            onClick={() => setShowApplyModal(true)}
            className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2.5 rounded-xl shadow transition flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Apply for Certificate</span>
          </button>
        </div>
      </div>

      {/* Attendance Stats Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Overall Percentage Card */}
        <div className="lg:col-span-1 glass-card p-6 rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden bg-zinc-50 border border-zinc-200">
          <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold mb-4">Overall Attendance</span>
          
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* SVG Progress Ring */}
            <svg className="w-full h-full transform -rotate-90">
              <circle 
                cx="72" cy="72" r="62" 
                className="text-zinc-200" 
                strokeWidth="8" 
                stroke="currentColor" 
                fill="transparent" 
              />
              <circle 
                cx="72" cy="72" r="62" 
                className={`${stats.overallPercentage >= 75 ? 'text-red-600' : 'text-zinc-800'}`} 
                strokeWidth="10" 
                strokeDasharray={389.5} 
                strokeDashoffset={389.5 - (389.5 * stats.overallPercentage) / 100}
                strokeLinecap="round" 
                stroke="currentColor" 
                fill="transparent" 
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-extrabold text-black">{stats.overallPercentage}%</span>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Goal: 75%</span>
            </div>
          </div>

          <div className="mt-4 text-xs font-bold">
            {stats.overallPercentage >= 75 ? (
              <span className="text-emerald-700 flex items-center space-x-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> <span>Attendance Status Safe</span>
              </span>
            ) : (
              <span className="text-red-700 flex items-center space-x-1">
                <AlertTriangle className="w-4 h-4 text-red-650" /> <span>Attendance Defaulter Warning</span>
              </span>
            )}
          </div>
        </div>

        {/* Subject wise stats */}
        <div className="lg:col-span-3 glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200">
          <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block mb-4">Subject Attendance Breakup</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stats.subjects.map(sub => (
              <div 
                key={sub.id} 
                className={`p-4 rounded-xl border transition bg-white ${
                  sub.percentage >= 75 
                    ? 'border-zinc-200' 
                    : 'border-red-300 bg-red-50/20'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="text-xs text-zinc-400 font-bold">{sub.code}</span>
                    <h4 className="text-sm font-bold text-zinc-950 truncate max-w-[200px]" title={sub.name}>{sub.name}</h4>
                  </div>
                  <span className={`text-base font-black ${sub.percentage >= 75 ? 'text-zinc-900' : 'text-red-600'}`}>
                    {sub.percentage}%
                  </span>
                </div>
                
                {/* Horizontal Progress Bar */}
                <div className="w-full bg-zinc-200 h-2 rounded-full overflow-hidden mb-2">
                  <div 
                    className={`h-full rounded-full ${sub.percentage >= 75 ? 'bg-zinc-800' : 'bg-red-600'}`}
                    style={{ width: `${sub.percentage}%` }}
                  ></div>
                </div>

                <div className="flex justify-between text-[11px] text-zinc-500 font-medium">
                  <span>Present: {sub.present} / {sub.total} classes</span>
                  {sub.percentage < 75 && (
                    <span className="text-red-600 font-bold flex items-center space-x-0.5">
                      <AlertTriangle className="w-3 h-3" /> <span>Shortage</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* Main Switchable Section: Certificate Requests OR Appointments */}
      {activeSubSection === 'certificates' ? (
        <section className="glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200">
          <div className="flex justify-between items-center mb-6 border-b border-zinc-200 pb-3">
            <div className="flex items-center space-x-2">
              <FileText className="w-5 h-5 text-red-600" />
              <h2 className="text-xl font-bold text-black">Certificate Registry Log</h2>
            </div>
            <span className="text-xs text-zinc-500 font-bold">{myApps.length} applications logged</span>
          </div>

          {myApps.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-zinc-300 rounded-xl">
              <FileText className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <p className="text-zinc-500 text-sm">No applications requested yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-600 font-bold">
                    <th className="py-3 px-4">Date Applied</th>
                    <th className="py-3 px-4">Certificate Service</th>
                    <th className="py-3 px-4">Process Stage</th>
                    <th className="py-3 px-4">Verification Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-150">
                  {myApps.map(app => (
                    <tr key={app.id} className="hover:bg-zinc-100/50 transition">
                      <td className="py-4 px-4 text-zinc-500">{new Date(app.createdAt).toLocaleDateString()}</td>
                      <td className="py-4 px-4 text-zinc-950 font-bold">{app.serviceType}</td>
                      <td className="py-4 px-4 text-zinc-700 font-semibold">{app.currentStage}</td>
                      <td className="py-4 px-4">{getStatusBadge(app.status)}</td>
                      <td className="py-4 px-4 text-right space-x-1.5 flex justify-end">
                        <button 
                          onClick={() => setSelectedApp(app)}
                          className="bg-zinc-800 hover:bg-zinc-900 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition"
                        >
                          Track Stage
                        </button>
                        
                        {/* Printable form button for manual workflow */}
                        <button 
                          onClick={() => setShowPrintableForm(app)}
                          className="bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-300 font-bold px-3 py-1.5 rounded-lg text-xs transition flex items-center space-x-1"
                          title="Generate auto-filled printable form for manual signatures"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Print Form</span>
                        </button>

                        {app.status === 'Approved' ? (
                          <button 
                            onClick={() => setShowCertificate(app)}
                            className="bg-red-650 hover:bg-red-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition flex items-center space-x-1"
                          >
                            <FileCheck className="w-3.5 h-3.5" />
                            <span>View Digital Cert</span>
                          </button>
                        ) : (
                          <button 
                            disabled 
                            className="bg-zinc-100 text-zinc-400 border border-zinc-200 font-bold px-3 py-1.5 rounded-lg text-xs cursor-not-allowed"
                          >
                            Cert Locked
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        /* APPOINTMENTS SECTION */
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Request Appointment Form */}
          <div className="lg:col-span-1 glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 h-fit space-y-4">
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block border-b border-zinc-200 pb-2">Request Faculty Meeting</span>
            
            <form onSubmit={handleApptSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">Select Professor</label>
                <select 
                  value={facultyId}
                  onChange={(e) => setFacultyId(e.target.value)}
                  className="w-full glass-input rounded-xl p-3 text-xs focus:outline-none"
                  required
                >
                  {users.filter(u => u.role === 'faculty').map(fac => (
                    <option key={fac.id} value={fac.id}>{fac.name} ({fac.department} - {fac.rank})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">Meeting Agenda / Purpose</label>
                <input 
                  type="text"
                  value={apptPurpose}
                  onChange={(e) => setApptPurpose(e.target.value)}
                  placeholder="e.g. Review minor project report"
                  className="w-full glass-input rounded-xl p-3 text-xs focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">Proposed Date</label>
                  <input 
                    type="date"
                    value={apptDate}
                    onChange={(e) => setApptDate(e.target.value)}
                    className="w-full glass-input rounded-xl p-3 text-xs focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">Proposed Time</label>
                  <input 
                    type="time"
                    value={apptTime}
                    onChange={(e) => setApptTime(e.target.value)}
                    className="w-full glass-input rounded-xl p-3 text-xs focus:outline-none"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-lg text-xs transition shadow-md"
              >
                Submit Meeting Request
              </button>
            </form>
          </div>

          {/* Requested appointments log */}
          <div className="lg:col-span-2 glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-4">
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block border-b border-zinc-200 pb-2">Faculty Appointments Schedule</span>
            
            {myAppts.length === 0 ? (
              <div className="text-center py-12 text-zinc-400 text-xs">
                No appointments requested yet.
              </div>
            ) : (
              <div className="space-y-3">
                {myAppts.map(appt => (
                  <div key={appt.id} className="p-4 bg-white border border-zinc-200 rounded-xl flex justify-between items-center hover:border-zinc-300 transition">
                    <div className="space-y-1">
                      <h4 className="font-extrabold text-sm text-black">{appt.purpose}</h4>
                      <div className="flex space-x-2 text-[11px] text-zinc-500">
                        <span className="font-semibold text-red-650">Professor: {appt.facultyName}</span>
                        <span>•</span>
                        <span>Schedule: {appt.date} at {appt.time}</span>
                      </div>
                    </div>
                    <div>
                      {getStatusBadge(appt.status)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </section>
      )}

      {/* Apply For Service Modal (Auto-filled form) */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-zinc-200 animate-fade-in">
            <div className="flex justify-between items-center border-b border-zinc-200 p-5 bg-zinc-50">
              <h3 className="text-xl font-bold text-black">Apply for Student Certificate</h3>
              <button onClick={() => setShowApplyModal(false)} className="text-zinc-400 hover:text-black">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleApplySubmit} className="p-6 space-y-5">
              
              {/* Auto-filled Student Details Header */}
              <div className="bg-zinc-50 border border-zinc-200 p-4 rounded-xl space-y-2 text-xs">
                <span className="text-[10px] font-extrabold text-red-650 uppercase tracking-widest block mb-1">Applicant Profile (Verified Auto-fill)</span>
                <div className="grid grid-cols-2 gap-2 text-zinc-700 font-medium">
                  <div><span className="text-zinc-400">Name:</span> <strong className="text-black">{activeUser.name}</strong></div>
                  <div><span className="text-zinc-400">Enrollment:</span> <strong className="text-black">{activeUser.enrollment_no}</strong></div>
                  <div><span className="text-zinc-400">Department:</span> <strong className="text-black">{activeUser.department}</strong></div>
                  <div><span className="text-zinc-400">Semester:</span> <strong className="text-black">{activeUser.semester}</strong></div>
                  <div className="col-span-2"><span className="text-zinc-400">Email:</span> <strong className="text-black">{activeUser.email}</strong></div>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-500 font-bold mb-2">Service Required</label>
                <select 
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full glass-input rounded-xl p-3 text-xs font-bold focus:outline-none"
                >
                  <option value="Bonafide Certificate">Bonafide Certificate</option>
                  <option value="Transfer Certificate">Transfer Certificate (TC)</option>
                  <option value="Migration Certificate">Migration Certificate</option>
                  <option value="Character Certificate">Character Certificate</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-500 font-bold mb-2">Purpose / Remarks</label>
                <textarea 
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="e.g. Applying for passport, internship approval, university migration"
                  rows="3"
                  className="w-full glass-input rounded-xl p-3 text-xs focus:outline-none"
                  required
                ></textarea>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-500 font-bold mb-2">Upload Required Documents</label>
                <div className="border border-dashed border-zinc-300 rounded-xl p-4 text-center hover:border-zinc-400 transition bg-zinc-50">
                  <p className="text-xs text-zinc-500 mb-3">Simulate attaching required documents (e.g. Fee Receipt, Marksheet)</p>
                  
                  {/* Fake Attachment Clickables */}
                  <div className="flex flex-wrap gap-2 justify-center">
                    <button 
                      type="button"
                      onClick={() => addMockFile('Fee_Receipt.pdf')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                        attachedFiles.includes('Fee_Receipt.pdf')
                          ? 'bg-red-50 border-red-500 text-red-700'
                          : 'bg-white border-zinc-300 text-zinc-600 hover:text-black'
                      }`}
                    >
                      + Fee Receipt.pdf
                    </button>
                    <button 
                      type="button"
                      onClick={() => addMockFile('No_Dues_Library.pdf')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                        attachedFiles.includes('No_Dues_Library.pdf')
                          ? 'bg-red-50 border-red-500 text-red-700'
                          : 'bg-white border-zinc-300 text-zinc-600 hover:text-black'
                      }`}
                    >
                      + Library No Dues.pdf
                    </button>
                    <button 
                      type="button"
                      onClick={() => addMockFile('Marksheet_Sem4.pdf')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                        attachedFiles.includes('Marksheet_Sem4.pdf')
                          ? 'bg-red-50 border-red-500 text-red-700'
                          : 'bg-white border-zinc-300 text-zinc-600 hover:text-black'
                      }`}
                    >
                      + Sem 4 Marksheet.pdf
                    </button>
                  </div>

                  {attachedFiles.length > 0 && (
                    <div className="mt-4 text-left border-t border-zinc-200 pt-3">
                      <span className="text-[10px] text-zinc-400 font-extrabold uppercase">Attached Files:</span>
                      <ul className="mt-1 space-y-1">
                        {attachedFiles.map(file => (
                          <li key={file} className="text-xs text-red-700 flex items-center space-x-1.5 justify-between">
                            <span>{file} (Mocked)</span>
                            <button 
                              type="button" 
                              onClick={() => setAttachedFiles(prev => prev.filter(f=>f!==file))}
                              className="text-zinc-800 hover:text-red-700 text-xs font-extrabold underline"
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-zinc-200">
                <button 
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="bg-white border border-zinc-300 text-zinc-800 font-bold px-4 py-2 rounded-lg text-xs transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2 rounded-lg text-xs transition"
                >
                  Submit Application
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Auto-filled Printable Offline PDF Application Form Modal */}
      {showPrintableForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl border border-zinc-200 my-8">
            <div className="flex justify-between items-center border-b border-zinc-200 p-4 no-print bg-zinc-50 sticky top-0 z-10">
              <span className="font-extrabold text-red-650 text-xs tracking-wider uppercase">Auto-filled School Request Form (Printable Preview)</span>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => window.print()}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition flex items-center space-x-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Form</span>
                </button>
                <button onClick={() => setShowPrintableForm(null)} className="text-zinc-400 hover:text-black">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* School Application Form Paper Layout */}
            <div className="p-10 md:p-12 bg-white text-black font-sans m-4 border border-zinc-350 shadow-sm print-shadow-none leading-relaxed">
              
              {/* PDF Active Header Info */}
              <div className="mb-6 bg-red-50 border border-red-200 text-red-850 text-[10px] font-bold p-3 rounded-lg flex justify-between items-center no-print">
                <span>ACTIVE PDF TEMPLATE: <strong className="font-mono text-black">{pdfTemplate?.name}</strong></span>
                <span className="text-zinc-500 font-semibold">Simulated Auto-fill: Active</span>
              </div>

              {/* Header Box (Centred title with purple-ish bar) */}
              <div className="text-center mb-8">
                <span className="bg-[#e9d5ff] text-[#701a75] font-black text-2xl px-6 py-2.5 tracking-wide inline-block shadow-sm rounded-sm">
                  Student Application Form for School
                </span>
              </div>

              {/* 1. Student Information */}
              <div className="mb-6">
                <h4 className="font-bold text-sm text-purple-600 uppercase mb-3">1. Student Information</h4>
                <ul className="space-y-3.5 pl-2">
                  <li className="flex items-baseline text-xs text-zinc-900">
                    <span className="font-bold text-black flex-shrink-0">• &nbsp; Full Name:</span>
                    <span className="flex-1 border-b border-black pl-2 font-medium">{activeUser.name}</span>
                  </li>
                  <li className="flex items-baseline text-xs text-zinc-900">
                    <span className="font-bold text-black flex-shrink-0">• &nbsp; Date of Birth:</span>
                    <span className="flex-1 border-b border-black pl-2 font-mono font-medium">{activeUser.dob}</span>
                  </li>
                  <li className="flex items-baseline text-xs text-zinc-900">
                    <span className="font-bold text-black flex-shrink-0">• &nbsp; Gender:</span>
                    <div className="flex-1 border-b border-black pl-2 font-medium flex items-center space-x-4">
                      <div className="flex items-center space-x-1.5">
                        <span className="border border-black px-1.5 py-0.5 text-[9px] leading-none font-bold">
                          {activeUser.gender === 'Male' ? '✓' : ' '}
                        </span>
                        <span>Male</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <span className="border border-black px-1.5 py-0.5 text-[9px] leading-none font-bold">
                          {activeUser.gender === 'Female' ? '✓' : ' '}
                        </span>
                        <span>Female</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <span className="border border-black px-1.5 py-0.5 text-[9px] leading-none font-bold">
                          {!['Male', 'Female'].includes(activeUser.gender) ? '✓' : ' '}
                        </span>
                        <span>Other</span>
                      </div>
                    </div>
                  </li>
                  <li className="flex items-baseline text-xs text-zinc-900">
                    <span className="font-bold text-black flex-shrink-0">• &nbsp; Home Address:</span>
                    <span className="flex-1 border-b border-black pl-2 font-medium">{activeUser.address}</span>
                  </li>
                  
                  <li className="w-full grid grid-cols-3 gap-2">
                    <div className="flex items-baseline text-xs text-zinc-900 col-span-1">
                      <span className="font-bold text-black flex-shrink-0">• &nbsp; City:</span>
                      <span className="flex-1 border-b border-black pl-2 font-medium">{activeUser.city}</span>
                    </div>
                    <div className="flex items-baseline text-xs text-zinc-900 col-span-1">
                      <span className="font-bold text-black flex-shrink-0">• &nbsp; State:</span>
                      <span className="flex-1 border-b border-black pl-2 font-medium">{activeUser.state}</span>
                    </div>
                    <div className="flex items-baseline text-xs text-zinc-900 col-span-1">
                      <span className="font-bold text-black flex-shrink-0">• &nbsp; Zip Code:</span>
                      <span className="flex-1 border-b border-black pl-2 font-mono font-medium">{activeUser.zip}</span>
                    </div>
                  </li>

                  <li className="flex items-baseline text-xs text-zinc-900">
                    <span className="font-bold text-black flex-shrink-0">• &nbsp; Parent/Guardian Name:</span>
                    <span className="flex-1 border-b border-black pl-2 font-medium">{activeUser.parentName}</span>
                  </li>
                  
                  <li className="w-full grid grid-cols-2 gap-4">
                    <div className="flex items-baseline text-xs text-zinc-900">
                      <span className="font-bold text-black flex-shrink-0">• &nbsp; Parent/Guardian Phone Number:</span>
                      <span className="flex-1 border-b border-black pl-2 font-medium">{activeUser.parentPhone}</span>
                    </div>
                    <div className="flex items-baseline text-xs text-zinc-900">
                      <span className="font-bold text-black flex-shrink-0">• &nbsp; Parent/Guardian Email:</span>
                      <span className="flex-1 border-b border-black pl-2 font-medium font-mono">{activeUser.parentEmail}</span>
                    </div>
                  </li>
                </ul>
              </div>

              {/* 2. Previous Education */}
              <div className="mb-6">
                <h4 className="font-bold text-sm text-purple-600 uppercase mb-3">2. Previous Education</h4>
                <ul className="space-y-3.5 pl-2">
                  <li className="flex items-baseline text-xs text-zinc-900">
                    <span className="font-bold text-black flex-shrink-0">• &nbsp; Last School Attended:</span>
                    <span className="flex-1 border-b border-black pl-2 font-medium">{activeUser.lastSchool}</span>
                  </li>
                  <li className="flex items-baseline text-xs text-zinc-900">
                    <span className="font-bold text-black flex-shrink-0">• &nbsp; Grade Completed:</span>
                    <span className="flex-1 border-b border-black pl-2 font-medium">{activeUser.gradeCompleted}</span>
                  </li>
                  <li className="flex items-baseline text-xs text-zinc-900">
                    <span className="font-bold text-black flex-shrink-0">• &nbsp; Academic Achievements:</span>
                    <span className="flex-1 border-b border-black pl-2 font-medium">{activeUser.achievements}</span>
                  </li>
                </ul>
              </div>

              {/* 3. Enrollment Details */}
              <div className="mb-6">
                <h4 className="font-bold text-sm text-purple-600 uppercase mb-3">3. Enrollment Details</h4>
                <ul className="space-y-3.5 pl-2">
                  <li className="flex items-baseline text-xs text-zinc-900">
                    <span className="font-bold text-black flex-shrink-0">• &nbsp; Desired Grade Level:</span>
                    <span className="flex-1 border-b border-black pl-2 font-medium">{activeUser.desiredGrade}</span>
                  </li>
                  <li className="flex items-baseline text-xs text-zinc-900">
                    <span className="font-bold text-black flex-shrink-0">• &nbsp; Preferred Start Date:</span>
                    <span className="flex-1 border-b border-black pl-2 font-mono font-medium">{activeUser.startDate}</span>
                  </li>
                </ul>
              </div>

              {/* 4. Activities and Interests */}
              <div className="mb-6">
                <h4 className="font-bold text-sm text-purple-600 uppercase mb-3">4. Activities and Interests</h4>
                <ul className="space-y-3.5 pl-2">
                  <li className="flex items-baseline text-xs text-zinc-900">
                    <span className="font-bold text-black flex-shrink-0">• &nbsp; Sports:</span>
                    <span className="flex-1 border-b border-black pl-2 font-medium">{activeUser.sports}</span>
                  </li>
                  <li className="flex items-baseline text-xs text-zinc-900">
                    <span className="font-bold text-black flex-shrink-0">• &nbsp; Arts:</span>
                    <span className="flex-1 border-b border-black pl-2 font-medium">{activeUser.arts}</span>
                  </li>
                  <li className="flex items-baseline text-xs text-zinc-900">
                    <span className="font-bold text-black flex-shrink-0">• &nbsp; Clubs:</span>
                    <span className="flex-1 border-b border-black pl-2 font-medium">{activeUser.clubs}</span>
                  </li>
                </ul>
              </div>

              {/* Copyright notice matching image */}
              <div className="text-right text-[10px] text-zinc-400 mt-12 pt-4 font-sans font-medium select-none no-print">
                Copyright @ <span className="text-emerald-600 underline font-bold cursor-pointer">SampleForms.com</span>
              </div>

            </div>

            {/* Bottom Actions Bar (no-print) */}
            <div className="p-4 bg-zinc-50 border-t border-zinc-200 flex justify-end space-x-3 no-print">
              <button 
                onClick={() => setShowPrintableForm(null)}
                className="bg-zinc-800 hover:bg-zinc-950 text-white font-bold px-4 py-2 rounded-lg text-xs transition"
              >
                Back to Student Portal
              </button>
              <button 
                onClick={() => window.print()}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-lg text-xs transition flex items-center space-x-1"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Form</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Track Progress Modal */}
      {selectedApp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-zinc-200">
            <div className="flex justify-between items-center border-b border-zinc-200 p-5 bg-zinc-50">
              <div>
                <h3 className="text-lg font-bold text-black">{selectedApp.serviceType}</h3>
                <span className="text-xs text-zinc-500 font-mono">ID: {selectedApp.id}</span>
              </div>
              <button onClick={() => setSelectedApp(null)} className="text-zinc-400 hover:text-black">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              
              <div>
                <span className="text-xs uppercase tracking-wider text-zinc-400 font-bold block mb-4">Approval Stepper Timeline</span>
                <div className="relative border-l-2 border-zinc-200 pl-6 ml-4 space-y-6">
                  
                  {/* Step 1: Submission */}
                  <div className="relative">
                    <div className="absolute -left-[31px] w-4.5 h-4.5 rounded-full bg-red-600 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-black">Application Submitted</h4>
                      <p className="text-xs text-zinc-500 mt-0.5">By student on {new Date(selectedApp.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>

                  {/* Step 2: HOD Approval */}
                  {(() => {
                    const hodStep = selectedApp.history.find(h => h.step === 'HOD Approval');
                    const isDone = !!hodStep;
                    const isRejected = hodStep?.status === 'Rejected';
                    const isStageHOD = selectedApp.currentStage === 'HOD Approval';

                    return (
                      <div className="relative">
                        <div className={`absolute -left-[31px] w-4.5 h-4.5 rounded-full flex items-center justify-center ${
                          isDone ? (isRejected ? 'bg-red-650' : 'bg-red-600') : isStageHOD ? 'bg-amber-500 animate-pulse' : 'bg-zinc-200'
                        }`}>
                          {isDone && <div className="w-2 h-2 rounded-full bg-white"></div>}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-black">HOD Department Recommendation</h4>
                          {isDone ? (
                            <>
                              <p className="text-xs text-emerald-700 font-bold mt-0.5">{hodStep.status} by {hodStep.actor}</p>
                              {hodStep.remarks && <p className="text-xs italic text-zinc-500 mt-1">"{hodStep.remarks}"</p>}
                            </>
                          ) : isStageHOD ? (
                            <p className="text-xs text-amber-600 font-bold mt-0.5">Pending evaluation</p>
                          ) : (
                            <p className="text-xs text-zinc-400 mt-0.5">Upcoming approval step</p>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Step 3: Student Section Verification */}
                  {(() => {
                    const staffStep = selectedApp.history.find(h => h.step === 'Student Section Verification');
                    const isDone = !!staffStep;
                    const isRejected = staffStep?.status === 'Rejected';
                    const isStageStaff = selectedApp.currentStage === 'Student Section Verification';

                    return (
                      <div className="relative">
                        <div className={`absolute -left-[31px] w-4.5 h-4.5 rounded-full flex items-center justify-center ${
                          isDone ? (isRejected ? 'bg-red-650' : 'bg-red-600') : isStageStaff ? 'bg-amber-500 animate-pulse' : 'bg-zinc-200'
                        }`}>
                          {isDone && <div className="w-2 h-2 rounded-full bg-white"></div>}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-black">Student Section Document Verification</h4>
                          {isDone ? (
                            <>
                              <p className="text-xs text-emerald-700 font-bold mt-0.5">{staffStep.status} by {staffStep.actor}</p>
                              {staffStep.remarks && <p className="text-xs italic text-zinc-500 mt-1">"{staffStep.remarks}"</p>}
                            </>
                          ) : isStageStaff ? (
                            <p className="text-xs text-amber-600 font-bold mt-0.5">Pending document checks</p>
                          ) : (
                            <p className="text-xs text-zinc-400 mt-0.5">Upcoming step</p>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Step 4: Principal Final Approval */}
                  {(selectedApp.serviceType === 'Transfer Certificate' || selectedApp.serviceType === 'Migration Certificate') && (() => {
                    const princStep = selectedApp.history.find(h => h.step === 'Principal Approval');
                    const isDone = !!princStep;
                    const isRejected = princStep?.status === 'Rejected';
                    const isStagePrinc = selectedApp.currentStage === 'Principal Approval';

                    return (
                      <div className="relative">
                        <div className={`absolute -left-[31px] w-4.5 h-4.5 rounded-full flex items-center justify-center ${
                          isDone ? (isRejected ? 'bg-red-650' : 'bg-red-600') : isStagePrinc ? 'bg-amber-500 animate-pulse' : 'bg-zinc-200'
                        }`}>
                          {isDone && <div className="w-2 h-2 rounded-full bg-white"></div>}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-black">Principal Final Approval</h4>
                          {isDone ? (
                            <>
                              <p className="text-xs text-emerald-700 font-bold mt-0.5">{princStep.status} by {princStep.actor}</p>
                              {princStep.remarks && <p className="text-xs italic text-zinc-500 mt-1">"{princStep.remarks}"</p>}
                            </>
                          ) : isStagePrinc ? (
                            <p className="text-xs text-amber-600 font-bold mt-0.5">Pending final sign-off</p>
                          ) : (
                            <p className="text-xs text-zinc-400 mt-0.5">Upcoming final step</p>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Certificate Viewer Modal */}
      {showCertificate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl border border-zinc-300">
            <div className="flex justify-between items-center border-b border-zinc-200 p-4 no-print bg-zinc-50">
              <span className="font-bold text-zinc-950 text-xs tracking-wider uppercase">Digital Document Verified</span>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => window.print()}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition flex items-center space-x-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Print Document</span>
                </button>
                <button onClick={() => setShowCertificate(null)} className="text-zinc-400 hover:text-black">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Certificate Print-Out */}
            <div className="p-10 bg-white text-zinc-800 font-serif border-[12px] border-zinc-150 m-4 relative shadow-inner">
              <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-red-650"></div>
              <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-red-650"></div>
              <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-red-650"></div>
              <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-red-650"></div>

              <div className="text-center space-y-1 mb-8">
                <h2 className="text-xl font-extrabold tracking-wider uppercase text-black">Digital University College</h2>
                <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-sans font-bold">Affiliated Institution Registry</p>
                <div className="w-32 h-0.5 bg-red-600 mx-auto my-2"></div>
                <h3 className="text-2xl font-black text-zinc-900 italic mt-3">{showCertificate.serviceType}</h3>
              </div>

              <div className="space-y-6 text-sm leading-relaxed text-zinc-700 mb-8 font-sans px-4">
                <p>
                  This is to certify that Mr./Ms. <span className="font-bold text-black border-b border-zinc-400 pb-0.5">{showCertificate.studentName}</span>, 
                  Enrolment No: <span className="font-bold text-black border-b border-zinc-400 pb-0.5">{activeUser?.enrollment_no}</span>, 
                  is/was a bonafide student of this college studying in <span className="font-bold text-black border-b border-zinc-400 pb-0.5">{activeUser?.semester}</span> of the 
                  Department of <span className="font-bold text-black border-b border-zinc-400 pb-0.5">{showCertificate.department}</span>.
                </p>
                <p>
                  This certificate is generated electronically upon approval of academic requirements, with active record audits on {new Date(showCertificate.history[showCertificate.history.length - 1].date).toLocaleDateString()}.
                </p>
              </div>

              <div className="mt-12 flex justify-between items-end px-4 font-sans text-xs">
                
                <div className="flex flex-col items-center space-y-1">
                  <div className="w-20 h-20 bg-zinc-50 border border-zinc-300 p-1 flex items-center justify-center relative">
                    <QrCode className="w-full h-full text-zinc-900" />
                    <div className="absolute inset-0 border border-red-600/30 rounded-sm"></div>
                  </div>
                  <span className="text-[9px] text-zinc-500 font-mono">{showCertificate.certificateNumber}</span>
                </div>

                <div className="text-center">
                  <span className="block border-b border-zinc-300 w-24 mx-auto pb-1 text-black font-bold">
                    {new Date(showCertificate.history[showCertificate.history.length - 1].date).toLocaleDateString()}
                  </span>
                  <span className="text-[10px] text-zinc-400 block mt-1">Date of Issue</span>
                </div>

                <div className="text-center">
                  <div className="h-8 flex items-center justify-center">
                    <span className="font-serif italic text-red-600 font-extrabold text-sm">Dr. Ethan Hunt</span>
                  </div>
                  <span className="block border-t border-zinc-300 w-32 mx-auto pt-1 text-[10px] text-zinc-400">Principal Signature</span>
                </div>

              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
