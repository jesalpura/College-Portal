import React, { useContext, useState } from 'react';
import { MockDbContext } from '../context/MockDbContext';
import { 
  FileText, 
  CheckCircle, 
  XCircle, 
  Users, 
  BookOpen, 
  AlertTriangle, 
  FileSearch,
  Layers
} from 'lucide-react';

export default function HodDashboard() {
  const { 
    activeUser, 
    applications, 
    users, 
    subjects, 
    sessions, 
    updateApplicationStatus, 
    getStudentAttendanceStats 
  } = useContext(MockDbContext);

  const [remarksMap, setRemarksMap] = useState({});
  const [selectedApp, setSelectedApp] = useState(null);
  const [activeDocPreview, setActiveDocPreview] = useState(null);

  // Filter HOD's department details
  const dept = activeUser?.department || 'Computer Science';
  
  // Pending applications for this HOD's department
  const pendingApps = applications.filter(
    app => app.department === dept && app.currentStage === 'HOD Approval'
  );

  // Faculty in HOD's department
  const deptFaculty = users.filter(u => u.role === 'faculty' && u.department === dept);

  // Students in HOD's department
  const deptStudents = users.filter(u => u.role === 'student' && u.department === dept);

  const handleAction = (appId, action) => {
    const remarks = remarksMap[appId] || '';
    updateApplicationStatus(appId, action, `${activeUser.name} (HOD)`, remarks);
    setRemarksMap(prev => ({ ...prev, [appId]: '' }));
    setSelectedApp(null);
  };

  const handleRemarksChange = (appId, val) => {
    setRemarksMap(prev => ({ ...prev, [appId]: val }));
  };

  const studentStatsList = deptStudents.map(student => {
    return {
      student,
      stats: getStudentAttendanceStats(student.id)
    };
  });

  const totalOverallPercentage = studentStatsList.length > 0
    ? Math.round(studentStatsList.reduce((acc, curr) => acc + curr.stats.overallPercentage, 0) / studentStatsList.length)
    : 100;

  const lowAttendanceStudents = studentStatsList.filter(item => item.stats.overallPercentage < 75);

  return (
    <div className="space-y-8 bg-white text-zinc-900">
      
      {/* Title */}
      <div className="border-b border-zinc-200 pb-5">
        <h1 className="text-3xl font-extrabold text-black tracking-tight">HOD Dashboard</h1>
        <p className="text-zinc-500 text-sm mt-1">
          Department: <span className="text-red-650 font-bold">{dept}</span> | HOD: <span className="text-black font-bold">{activeUser?.name}</span>
        </p>
      </div>

      {/* Dept Summary Cards */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card p-5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center space-x-4">
          <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center text-red-600">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Pending Approvals</span>
            <h3 className="text-2xl font-extrabold text-black">{pendingApps.length} Requests</h3>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center space-x-4">
          <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center text-red-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Attendance Average</span>
            <h3 className="text-2xl font-extrabold text-black">{totalOverallPercentage}% Avg</h3>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center space-x-4">
          <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center text-red-600">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Department Faculty</span>
            <h3 className="text-2xl font-extrabold text-black">{deptFaculty.length} Members</h3>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center space-x-4">
          <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center text-red-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Low Attendance Alerts</span>
            <h3 className="text-2xl font-extrabold text-black">{lowAttendanceStudents.length} Students</h3>
          </div>
        </div>
      </section>

      {/* Main Approval Grid & Sidebar */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Approvals Queue */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-6">
          <div className="flex justify-between items-center border-b border-zinc-200 pb-4">
            <h2 className="text-lg font-bold text-black flex items-center space-x-2">
              <FileText className="w-5 h-5 text-red-600" />
              <span>Department Certificate Endorsements</span>
            </h2>
            <span className="bg-red-100 border border-red-300 text-red-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
              {pendingApps.length} Action Needed
            </span>
          </div>

          {pendingApps.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-zinc-300 rounded-xl">
              <CheckCircle className="w-12 h-12 text-emerald-600/40 mx-auto mb-3" />
              <p className="text-zinc-500 text-sm">All department applications have been reviewed. Clear queue!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingApps.map(app => (
                <div 
                  key={app.id} 
                  className={`p-4 rounded-xl border transition ${
                    selectedApp?.id === app.id 
                      ? 'bg-red-50/40 border-red-550' 
                      : 'bg-white border-zinc-200 hover:border-zinc-350'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-extrabold text-sm text-black">{app.studentName}</h4>
                      <div className="flex space-x-2 text-[11px] text-zinc-500 mt-0.5">
                        <span className="font-bold text-red-650">{app.serviceType}</span>
                        <span>•</span>
                        <span>Applied: {new Date(app.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => setSelectedApp(selectedApp?.id === app.id ? null : app)}
                      className="bg-zinc-800 hover:bg-zinc-950 text-white font-bold px-3 py-1.5 rounded text-[11px] transition"
                    >
                      {selectedApp?.id === app.id ? 'Collapse' : 'Inspect & Endorse'}
                    </button>
                  </div>

                  {selectedApp?.id === app.id && (
                    <div className="mt-4 pt-4 border-t border-zinc-200 space-y-4 animate-fade-in">
                      
                      {/* Document List */}
                      <div>
                        <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1.5">Submitted Attachments (Click View to inspect)</span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {app.documents.map(doc => (
                            <div key={doc.id} className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-zinc-200 hover:border-red-200 transition">
                              <div className="flex items-center space-x-2 min-w-0">
                                <FileSearch className="w-4 h-4 text-red-600 flex-shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-xs text-zinc-900 font-bold truncate" title={doc.name}>{doc.name}</p>
                                  <span className="text-[9px] text-zinc-400 font-semibold">{doc.size}</span>
                                </div>
                              </div>
                              <button 
                                type="button"
                                onClick={() => setActiveDocPreview({ name: doc.name, size: doc.size, studentName: app.studentName })}
                                className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-2 py-1 rounded text-[10px] font-black transition uppercase ml-2"
                              >
                                View
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Approval Remarks Input */}
                      <div>
                        <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1.5">Approval Remarks / Observations</label>
                        <input 
                          type="text"
                          value={remarksMap[app.id] || ''}
                          onChange={(e) => handleRemarksChange(app.id, e.target.value)}
                          placeholder="e.g. Recommended. Verified details and department compliance."
                          className="w-full glass-input rounded-lg p-2.5 text-xs focus:outline-none"
                        />
                      </div>

                      {/* Action buttons */}
                      <div className="flex justify-end space-x-2">
                        <button 
                          onClick={() => handleAction(app.id, 'reject')}
                          className="bg-red-50 hover:bg-red-100 border border-red-300 text-red-800 px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                        <button 
                          onClick={() => handleAction(app.id, 'approve')}
                          className="bg-red-600 hover:bg-red-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Approve & Forward</span>
                        </button>
                      </div>

                    </div>
                  )}

                </div>
              ))}
            </div>
          )}
        </div>

        {/* Workload Monitor / Defaulters List */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* Faculty workload */}
          <div className="glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-4">
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block border-b border-zinc-200 pb-2">Faculty Performance Log</span>
            <div className="space-y-3">
              {deptFaculty.map(fac => {
                const countSess = sessions.filter(s => s.facultyId === fac.id).length;
                return (
                  <div key={fac.id} className="flex justify-between items-center bg-white p-3 border border-zinc-200 rounded-xl">
                    <div>
                      <h4 className="font-bold text-xs text-black">{fac.name}</h4>
                      <span className="text-[10px] text-zinc-400 block truncate max-w-[150px]">{fac.rank}</span>
                    </div>
                    <span className="bg-red-50 border border-red-200 text-red-750 text-xs px-2.5 py-1 rounded-lg font-bold">
                      {countSess} classes
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Defaulter Alert list */}
          <div className="glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-4">
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block border-b border-zinc-200 pb-2">Low Attendance Alerts</span>
            {lowAttendanceStudents.length === 0 ? (
              <div className="text-center py-4 text-xs text-emerald-600 font-bold">
                Class attendance is nominal.
              </div>
            ) : (
              <div className="space-y-2">
                {lowAttendanceStudents.map(item => (
                  <div key={item.student.id} className="flex justify-between items-center p-2.5 rounded-lg border border-red-200 bg-white">
                    <div>
                      <h4 className="font-bold text-xs text-black">{item.student.name}</h4>
                      <span className="text-[10px] text-zinc-400 font-mono">{item.student.enrollment_no}</span>
                    </div>
                    <span className="text-xs font-black text-red-650">
                      {item.stats.overallPercentage}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </section>
      {/* Document Preview Lightbox Modal */}
      {activeDocPreview && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm no-print">
          <div className="bg-white w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl border border-zinc-300">
            <div className="flex justify-between items-center border-b border-zinc-200 p-4 bg-zinc-50">
              <div className="flex items-center space-x-2">
                <FileSearch className="w-5 h-5 text-red-650" />
                <div>
                  <span className="font-extrabold text-sm text-black block leading-none">{activeDocPreview.name}</span>
                  <span className="text-[10px] text-zinc-400 font-semibold mt-0.5 block">File size: {activeDocPreview.size} • Verified secure document</span>
                </div>
              </div>
              <button 
                onClick={() => setActiveDocPreview(null)} 
                className="text-zinc-400 hover:text-black font-extrabold text-lg px-2"
              >
                ✕
              </button>
            </div>
            
            {/* Mock PDF document viewport */}
            <div className="p-6 bg-zinc-100 flex justify-center overflow-y-auto max-h-[480px]">
              {activeDocPreview.name.toLowerCase().includes('receipt') ? (
                /* Fee Receipt Mock */
                <div className="bg-white w-full max-w-md p-6 border border-zinc-300 rounded shadow font-mono text-[10px] text-black leading-relaxed space-y-4">
                  <div className="text-center border-b-2 border-dashed border-zinc-300 pb-3">
                    <span className="font-black text-sm uppercase block tracking-wider">DSSAMS FEE RECEIPT</span>
                    <span className="text-zinc-500 font-semibold font-sans">COLLEGE ADMINISTRATION SYSTEM</span>
                  </div>
                  
                  <div className="space-y-1">
                    <div>Receipt Date: {new Date().toLocaleDateString()}</div>
                    <div>Transaction ID: TXN-98218042-CS</div>
                    <div>Payment Method: Unified NetBanking Portal</div>
                  </div>

                  <div className="border-t border-b border-zinc-300 py-3 space-y-2 font-sans">
                    <div className="grid grid-cols-2">
                      <span className="font-bold">STUDENT NAME:</span>
                      <span>{activeDocPreview.studentName}</span>
                    </div>
                    <div className="grid grid-cols-2">
                      <span className="font-bold">ENROLLMENT NO:</span>
                      <span>EN1001</span>
                    </div>
                    <div className="grid grid-cols-2">
                      <span className="font-bold">DEPARTMENT:</span>
                      <span>Computer Science</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between font-bold border-b border-zinc-200 pb-1 font-sans">
                      <span>Fee Component Description</span>
                      <span>Amount Paid</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Semester Tuition Fee</span>
                      <span>$1,200.00</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Lab & Infrastructure Fee</span>
                      <span>$150.00</span>
                    </div>
                    <div className="flex justify-between font-black text-sm border-t border-dashed border-zinc-300 pt-2 font-sans">
                      <span>TOTAL FEES PAID</span>
                      <span>$1,350.00</span>
                    </div>
                  </div>

                  <div className="text-center text-[8px] text-zinc-400 border-t border-zinc-200 pt-4 font-sans font-bold">
                    This is an official digitally generated receipt. No physical stamp required.
                  </div>
                </div>
              ) : activeDocPreview.name.toLowerCase().includes('id') ? (
                /* ID Card Mock */
                <div className="bg-red-700 text-white w-80 p-5 rounded-2xl border-2 border-red-800 shadow-md font-sans text-xs space-y-4">
                  <div className="text-center font-black border-b border-white/20 pb-2">
                    <span className="block tracking-widest text-[10px]">DSSAMS TECHNICAL CAMPUS</span>
                    <span className="text-[8px] text-white/70 block uppercase mt-0.5">Official Student ID Card</span>
                  </div>
                  
                  <div className="flex space-x-4 items-center">
                    <div className="w-16 h-20 bg-white/10 border border-white/20 rounded flex items-center justify-center text-[10px] text-white/50 text-center font-bold">
                      Student Photo
                    </div>
                    <div className="space-y-1 text-[10px]">
                      <div>Name: <span className="font-extrabold">{activeDocPreview.studentName}</span></div>
                      <div>Roll: <span className="font-extrabold">EN1001</span></div>
                      <div>Dept: <span className="font-semibold">Computer Science</span></div>
                      <div>Valid: <span className="font-semibold">2024 - 2028</span></div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Marksheet/Other Mock */
                <div className="bg-white w-full max-w-md p-6 border border-zinc-300 rounded shadow font-sans text-[10px] text-zinc-900 leading-relaxed space-y-4">
                  <div className="text-center border-b pb-3">
                    <span className="font-extrabold text-sm uppercase block tracking-wider text-black">OFFICIAL MARKSHEET REPORT CARD</span>
                    <span className="text-zinc-500 font-semibold">Semester Examination Results</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-zinc-650 font-semibold">
                    <div>Student: <span className="text-black font-extrabold">{activeDocPreview.studentName}</span></div>
                    <div>Enrollment No: <span className="text-black font-extrabold">EN1001</span></div>
                  </div>

                  <table className="w-full text-left mt-2">
                    <thead>
                      <tr className="border-b font-bold text-black text-[9px] uppercase">
                        <th className="pb-1">Subject Code & Title</th>
                        <th className="pb-1 text-center">Grade</th>
                        <th className="pb-1 text-right">Result</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-150">
                      <tr>
                        <td className="py-1">CS-301 Database Systems</td>
                        <td className="py-1 text-center font-bold">A+</td>
                        <td className="py-1 text-right text-emerald-600 font-bold">PASS</td>
                      </tr>
                      <tr>
                        <td className="py-1">CS-302 Software Engineering</td>
                        <td className="py-1 text-center font-bold">O</td>
                        <td className="py-1 text-right text-emerald-600 font-bold">PASS</td>
                      </tr>
                      <tr>
                        <td className="py-1">CS-303 Computer Networks</td>
                        <td className="py-1 text-center font-bold">A</td>
                        <td className="py-1 text-right text-emerald-600 font-bold">PASS</td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="flex justify-between items-center text-[9px] font-bold border-t pt-4">
                    <span>SEMESTER GPA: 9.2 / 10.0</span>
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-200 uppercase rounded text-[8px]">Passed</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end p-3 border-t border-zinc-200 bg-zinc-50">
              <button 
                onClick={() => setActiveDocPreview(null)}
                className="bg-zinc-800 hover:bg-zinc-950 text-white font-bold px-4 py-2 rounded-lg text-xs transition"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
