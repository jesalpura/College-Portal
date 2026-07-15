import React, { useContext, useState } from 'react';
import { MockDbContext } from '../context/MockDbContext';
import { 
  FileText, 
  CheckSquare, 
  Square, 
  Search, 
  FolderLock, 
  ThumbsUp, 
  ThumbsDown, 
  CheckCircle,
  AlertCircle,
  FileSearch
} from 'lucide-react';

export default function StaffDashboard() {
  const { 
    applications, 
    activeUser, 
    updateApplicationStatus 
  } = useContext(MockDbContext);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  
  const [checkboxesMap, setCheckboxesMap] = useState({});
  const [remarksMap, setRemarksMap] = useState({});
  const [activeDocPreview, setActiveDocPreview] = useState(null);

  const staffQueue = applications.filter(app => app.currentStage === 'Student Section Verification');

  const toggleCheckbox = (appId, docId) => {
    setCheckboxesMap(prev => {
      const current = prev[appId] || {};
      return {
        ...prev,
        [appId]: {
          ...current,
          [docId]: !current[docId]
        }
      };
    });
  };

  const handleAction = (appId, action) => {
    const remarks = remarksMap[appId] || '';
    updateApplicationStatus(appId, action, `${activeUser.name} (Student Section Staff)`, remarks);
    setRemarksMap(prev => ({ ...prev, [appId]: '' }));
    setCheckboxesMap(prev => ({ ...prev, [appId]: {} }));
    setSelectedApp(null);
  };

  const handleRemarksChange = (appId, val) => {
    setRemarksMap(prev => ({ ...prev, [appId]: val }));
  };

  const areAllDocsChecked = (app) => {
    const verifiedObj = checkboxesMap[app.id] || {};
    return app.documents.every(doc => verifiedObj[doc.id]);
  };

  const filteredApps = applications.filter(app => {
    const term = searchQuery.toLowerCase();
    return (
      app.studentName.toLowerCase().includes(term) ||
      app.id.toLowerCase().includes(term) ||
      app.serviceType.toLowerCase().includes(term) ||
      app.status.toLowerCase().includes(term) ||
      app.department.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-8 bg-white text-zinc-900">
      
      {/* Title */}
      <div className="border-b border-zinc-200 pb-5">
        <h1 className="text-3xl font-extrabold text-black tracking-tight">Student Section Staff</h1>
        <p className="text-zinc-500 text-sm mt-1">
          Authorized Registrar: <span className="text-red-650 font-bold">{activeUser?.name}</span>
        </p>
      </div>

      {/* Verification Queue Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Verification Queue list */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-6">
          <div className="flex justify-between items-center border-b border-zinc-200 pb-4">
            <h2 className="text-lg font-bold text-black flex items-center space-x-2">
              <FolderLock className="w-5 h-5 text-red-650" />
              <span>Incoming Verification Requests</span>
            </h2>
            <span className="bg-red-100 border border-red-300 text-red-800 text-xs px-2.5 py-1 rounded-full font-bold">
              {staffQueue.length} Pending Verification
            </span>
          </div>

          {staffQueue.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-zinc-300 rounded-xl">
              <CheckCircle className="w-12 h-12 text-emerald-600/40 mx-auto mb-3" />
              <p className="text-zinc-500 text-sm">No documents pending verification. Registry is clear.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {staffQueue.map(app => {
                const isSelected = selectedApp?.id === app.id;
                const checkedCount = Object.values(checkboxesMap[app.id] || {}).filter(Boolean).length;
                const allDocsChecked = areAllDocsChecked(app);

                return (
                  <div 
                    key={app.id} 
                    className={`p-4 rounded-xl border transition ${
                      isSelected 
                        ? 'bg-red-50/20 border-red-300 shadow-sm' 
                        : 'bg-white border-zinc-200 hover:border-zinc-350'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0">
                      <div>
                        <h4 className="font-extrabold text-sm text-black">{app.studentName}</h4>
                        <div className="flex space-x-2 text-[11px] text-zinc-500 mt-0.5">
                          <span className="text-red-700 font-bold">{app.serviceType}</span>
                          <span>•</span>
                          <span className="font-semibold text-zinc-800">{app.department}</span>
                          <span>•</span>
                          <span>{new Date(app.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => setSelectedApp(isSelected ? null : app)}
                        className="bg-zinc-800 hover:bg-zinc-950 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition"
                      >
                        {isSelected ? 'Collapse inspector' : 'Verify & Process'}
                      </button>
                    </div>

                    {isSelected && (
                      <div className="mt-4 pt-4 border-t border-zinc-200 space-y-5 animate-fade-in">
                        
                        {/* HOD Endorsement Alert */}
                        <div className="bg-red-50/40 border border-red-200 text-red-950 p-3 rounded-lg text-xs space-y-1">
                          <span className="font-bold block uppercase tracking-wider text-[9px] text-red-700">Department Recommendation:</span>
                          <p>"{app.history.find(h => h.step === 'HOD Approval')?.remarks || 'HOD recommended.'}"</p>
                        </div>

                        {/* Interactive Checkboxes */}
                        <div className="space-y-2.5">
                          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Verify Documents ({checkedCount}/{app.documents.length})</span>
                          
                          <div className="space-y-2">
                            {app.documents.map(doc => {
                              const isChecked = !!checkboxesMap[app.id]?.[doc.id];
                              return (
                                <div 
                                  key={doc.id}
                                  className={`flex items-center justify-between p-3 rounded-lg border text-xs bg-white transition ${
                                    isChecked ? 'border-emerald-400' : 'border-zinc-200'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => toggleCheckbox(app.id, doc.id)}
                                    className="flex items-center space-x-3 text-left min-w-0 flex-1 hover:text-black transition"
                                  >
                                    {isChecked ? (
                                      <CheckSquare className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                                    ) : (
                                      <Square className="w-5 h-5 text-zinc-400 flex-shrink-0" />
                                    )}
                                    <div className="min-w-0">
                                      <p className={`font-bold truncate ${isChecked ? 'text-black' : 'text-zinc-500'}`}>{doc.name}</p>
                                      <span className="text-[10px] text-zinc-400">{doc.size}</span>
                                    </div>
                                  </button>
                                  
                                  <div className="flex items-center space-x-2">
                                    <button 
                                      type="button"
                                      onClick={() => setActiveDocPreview({ name: doc.name, size: doc.size, studentName: app.studentName })}
                                      className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-2.5 py-1 rounded text-[10px] font-black uppercase transition"
                                    >
                                      View File
                                    </button>
                                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                                      isChecked ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-100 text-zinc-400'
                                    }`}>
                                      {isChecked ? 'Verified' : 'Pending'}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Remarks Input */}
                        <div>
                          <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1.5">Verification Remarks</label>
                          <input 
                            type="text"
                            value={remarksMap[app.id] || ''}
                            onChange={(e) => handleRemarksChange(app.id, e.target.value)}
                            placeholder="e.g. Verified Fee receipts match statements."
                            className="w-full glass-input rounded-lg p-2.5 text-xs focus:outline-none"
                          />
                        </div>

                        {!allDocsChecked && (
                          <div className="flex items-center space-x-2 text-xs text-red-700 font-bold bg-red-50 border border-red-200 p-2.5 rounded-lg">
                            <AlertCircle className="w-4 h-4 flex-shrink-0 animate-pulse text-red-600" />
                            <span>Must verify all attachments before granting approval.</span>
                          </div>
                        )}

                        {/* Action buttons */}
                        <div className="flex justify-end space-x-2">
                          <button 
                            onClick={() => handleAction(app.id, 'reject')}
                            className="bg-red-50 hover:bg-red-100 border border-red-300 text-red-800 px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1"
                          >
                            <ThumbsDown className="w-3.5 h-3.5" />
                            <span>Reject & Send Back</span>
                          </button>
                          
                          <button 
                            disabled={!allDocsChecked}
                            onClick={() => handleAction(app.id, 'approve')}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1 text-white shadow ${
                              allDocsChecked
                                ? 'bg-red-600 hover:bg-red-700 cursor-pointer'
                                : 'bg-zinc-200 text-zinc-400 cursor-not-allowed border border-zinc-300/50'
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                            <span>{app.serviceType === 'Transfer Certificate' || app.serviceType === 'Migration Certificate' ? 'Verify & Forward to Principal' : 'Approve & Issue Certificate'}</span>
                          </button>
                        </div>

                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Global Registry Finder Search Panel */}
        <div className="lg:col-span-1 glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 h-fit space-y-6">
          <div>
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block">Search Student Registry</span>
            <p className="text-[11px] text-zinc-400 mt-0.5">Lookup past and present applications</p>
          </div>

          <div className="relative">
            <input 
              type="text"
              placeholder="ID, Name, Status, Dept..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full glass-input rounded-xl p-3 pl-10 text-xs focus:outline-none"
            />
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3.5" />
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {filteredApps.length === 0 ? (
              <p className="text-xs text-zinc-400 text-center py-4">No matches.</p>
            ) : (
              filteredApps.map(app => (
                <div key={app.id} className="p-3 bg-white rounded-xl border border-zinc-200 text-[11px] flex justify-between items-center hover:border-zinc-300 transition">
                  <div className="min-w-0">
                    <span className="text-zinc-400 font-mono block leading-none mb-1">{app.id}</span>
                    <span className="font-bold text-black block truncate">{app.studentName}</span>
                    <span className="text-zinc-500 block truncate">{app.serviceType}</span>
                  </div>
                  <div className="text-right">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold block ${
                      app.status === 'Approved' 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : app.status.startsWith('Pending')
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-zinc-100 text-zinc-500'
                    }`}>
                      {app.status === 'Approved' ? 'Issued' : app.status.replace('Pending ', '')}
                    </span>
                  </div>
                </div>
              ))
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
