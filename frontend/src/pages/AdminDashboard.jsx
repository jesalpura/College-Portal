import React, { useContext, useState } from 'react';
import { MockDbContext } from '../context/MockDbContext';
import { 
  Users, 
  Database, 
  Plus, 
  Trash2,
  Clock,
  FileText,
  Upload,
  CheckCircle2,
  FileDown
} from 'lucide-react';

export default function AdminDashboard() {
  const { 
    users, 
    setUsers, 
    applications, 
    sessions, 
    records, 
    auditLogs, 
    resetDatabase,
    pdfTemplate,
    uploadPdfTemplate,
    addLog
  } = useContext(MockDbContext);

  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'pdf_uploader' | 'database' | 'logs'
  const [dbInspectTab, setDbInspectTab] = useState('users'); // 'users' | 'applications' | 'sessions' | 'records'
  
  // New User Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('student');
  const [dept, setDept] = useState('Computer Science');
  const [showAddForm, setShowAddForm] = useState(false);

  // Simulated drag-and-drop state
  const [dragOver, setDragOver] = useState(false);

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!name || !email) {
      alert('Please fill out all fields.');
      return;
    }

    const newUser = {
      id: `user_${Date.now()}`,
      name,
      email,
      role,
      department: dept,
      ...(role === 'student' ? {
        enrollment_no: `EN${Math.floor(1000 + Math.random() * 9000)}`,
        semester: 'Semester 1',
        phone: '+1 555-0000'
      } : {
        rank: 'Assistant Professor',
        subjects: ['sub_cs301']
      })
    };

    setUsers(prev => [...prev, newUser]);
    addLog('User Created', `Administrator added new ${role}: ${name} (${email})`);

    setName('');
    setEmail('');
    setShowAddForm(false);
    alert('User created successfully in mock database!');
  };

  const handleDeleteUser = (userId, userName) => {
    if (window.confirm(`Are you sure you want to delete ${userName}?`)) {
      setUsers(prev => prev.filter(u => u.id !== userId));
      addLog('User Deleted', `Administrator removed user: ${userName} (${userId})`);
    }
  };

  const simulateTemplateUpload = (fileName, fileSize) => {
    uploadPdfTemplate(fileName, fileSize);
    alert(`File "${fileName}" uploaded successfully and configured as default PDF template!`);
  };

  return (
    <div className="space-y-8 bg-white text-zinc-900">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0 border-b border-zinc-200 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-black tracking-tight">System Admin Panel</h1>
          <p className="text-zinc-500 text-sm mt-1">
            System configuration, user accounts, and PDF template management.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex space-x-2 bg-zinc-150 p-1.5 rounded-xl border border-zinc-200">
          <button 
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'users' 
                ? 'bg-red-600 text-white shadow' 
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Manage Users</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('pdf_uploader')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'pdf_uploader' 
                ? 'bg-red-600 text-white shadow' 
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>PDF Form Uploader</span>
          </button>

          <button 
            onClick={() => setActiveTab('database')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'database' 
                ? 'bg-red-600 text-white shadow' 
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Database Monitor</span>
          </button>

          <button 
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'logs' 
                ? 'bg-red-600 text-white shadow' 
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Security Logs</span>
          </button>
        </div>
      </div>

      {/* Tab: Users */}
      {activeTab === 'users' && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Add user form */}
          <div className="lg:col-span-1 glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 h-fit space-y-4">
            <div className="flex justify-between items-center border-b border-zinc-200 pb-2">
              <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold">Account Actions</span>
              <button 
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-zinc-850 hover:bg-zinc-950 text-white font-bold px-2.5 py-1 rounded text-xs transition"
              >
                {showAddForm ? 'Close Form' : 'Add User'}
              </button>
            </div>

            {showAddForm ? (
              <form onSubmit={handleAddUser} className="space-y-4 pt-2">
                <div>
                  <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">Full Name</label>
                  <input 
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Samuel Jackson"
                    className="w-full glass-input rounded-lg p-2.5 text-xs focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">Email Address</label>
                  <input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. sam@dssams.edu"
                    className="w-full glass-input rounded-lg p-2.5 text-xs focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">System Role</label>
                  <select 
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full glass-input rounded-lg p-2.5 text-xs focus:outline-none font-bold"
                  >
                    <option value="student">Student</option>
                    <option value="faculty">Faculty Member</option>
                    <option value="hod">HOD (Head of Department)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-500 font-bold uppercase mb-1">Department</label>
                  <select 
                    value={dept}
                    onChange={(e) => setDept(e.target.value)}
                    className="w-full glass-input rounded-lg p-2.5 text-xs focus:outline-none font-bold"
                  >
                    <option value="Computer Science">Computer Science (CS)</option>
                    <option value="Information Technology">Information Technology (IT)</option>
                  </select>
                </div>
                <button 
                  type="submit"
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-lg text-xs transition"
                >
                  Create Account
                </button>
              </form>
            ) : (
              <div className="space-y-4 pt-2">
                <p className="text-xs text-zinc-500 leading-normal">
                  You can register new mock student or faculty accounts to verify permission boundaries. All records persist within your browser local simulator database.
                </p>
                <button 
                  onClick={resetDatabase}
                  className="w-full bg-red-50 hover:bg-red-100 border border-red-200 text-red-750 font-bold py-2.5 rounded-lg text-xs transition"
                >
                  Factory Reset Database State
                </button>
              </div>
            )}
          </div>

          {/* User Account Registry List */}
          <div className="lg:col-span-2 glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200">
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block mb-4 border-b border-zinc-200 pb-2">User Directory Registry</span>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500 font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">User Details</th>
                    <th className="py-3 px-4">Role Tag</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4 text-right">Settings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-zinc-100/40 transition">
                      <td className="py-3.5 px-4 font-bold text-black">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-red-50 border border-red-200 flex items-center justify-center font-bold text-[10px] text-red-650">
                            {u.name.split(' ').map(n=>n[0]).join('')}
                          </div>
                          <div>
                            <span className="block font-bold text-black">{u.name}</span>
                            <span className="text-[10px] text-zinc-400 font-mono block">{u.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-red-100 text-red-800 border border-red-200">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-zinc-700 font-bold">{u.department}</td>
                      <td className="py-3.5 px-4 text-right">
                        {u.role !== 'admin' && (
                          <button 
                            onClick={() => handleDeleteUser(u.id, u.name)}
                            className="text-zinc-650 hover:text-red-700 font-bold transition-transform active:scale-95"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4 inline" />
                          </button>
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

      {/* Tab: Form PDF Template Uploader */}
      {activeTab === 'pdf_uploader' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Uploader Box */}
          <div className="glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-black flex items-center space-x-2">
                <Upload className="w-5 h-5 text-red-650" />
                <span>Form PDF Template Uploader</span>
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">Upload a blank PDF file to replace the student registration and certificate application templates.</p>
            </div>

            {/* Drag Zone */}
            <div 
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                simulateTemplateUpload('school_form_registration_custom.pdf', '1.8 MB');
              }}
              className={`border-2 border-dashed rounded-2xl p-10 text-center transition flex flex-col items-center justify-center space-y-3 cursor-pointer bg-white ${
                dragOver ? 'border-red-600 bg-red-50/50' : 'border-zinc-300 hover:border-red-600'
              }`}
              onClick={() => simulateTemplateUpload('school_application_form_v2.pdf', '2.1 MB')}
            >
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-650">
                <Upload className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <span className="font-extrabold text-sm text-black block">Drag & Drop Form PDF here</span>
                <span className="text-zinc-500 text-xs mt-1 block">or click to browse local files (PDF only, max 10MB)</span>
              </div>
            </div>

            {/* Quick Presets Selectors */}
            <div className="space-y-2">
              <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-wide block">Or deploy a quick form preset:</span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => simulateTemplateUpload('Student_Registration_Form_2026.pdf', '1.5 MB')}
                  className="bg-white border border-zinc-200 hover:border-red-600 p-3 rounded-xl text-left text-xs font-bold transition flex items-center space-x-2.5"
                >
                  <FileText className="w-4 h-4 text-red-600" />
                  <div>
                    <span className="block text-black">Registration 2026</span>
                    <span className="text-[10px] text-zinc-400 block font-normal">Size: 1.5 MB</span>
                  </div>
                </button>
                <button
                  onClick={() => simulateTemplateUpload('Bonafide_Application_Template.pdf', '1.1 MB')}
                  className="bg-white border border-zinc-200 hover:border-red-600 p-3 rounded-xl text-left text-xs font-bold transition flex items-center space-x-2.5"
                >
                  <FileText className="w-4 h-4 text-red-600" />
                  <div>
                    <span className="block text-black">Bonafide Template</span>
                    <span className="text-[10px] text-zinc-400 block font-normal">Size: 1.1 MB</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Currently Deployed Template Metadata card */}
            <div className="bg-white border border-zinc-200 p-4 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-650">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider leading-none block">Active Form PDF</span>
                  <span className="font-extrabold text-sm text-black block mt-0.5">{pdfTemplate.name}</span>
                  <span className="text-[10px] font-semibold text-zinc-500 block">Size: {pdfTemplate.size} • Uploaded by {pdfTemplate.uploadedBy}</span>
                </div>
              </div>
              <span className="bg-emerald-100 border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase select-none">
                Deployed
              </span>
            </div>

          </div>

          {/* PDF Previewer container */}
          <div className="glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 flex flex-col h-full space-y-4">
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block border-b border-zinc-200 pb-2">Active PDF Live Canvas Preview</span>
            
            <div className="flex-1 bg-zinc-800 rounded-xl p-4 flex items-center justify-center border border-zinc-700 min-h-[360px] relative overflow-hidden shadow-inner select-none">
              <div className="absolute top-3 left-3 bg-zinc-900/80 backdrop-blur text-white text-[10px] font-mono px-2 py-1 rounded">
                PAGE 1 / 1 (PDF VIEWER CANVAS)
              </div>
              
              {/* Paper representation */}
              <div className="bg-white w-full max-w-sm rounded border border-zinc-400 p-6 shadow-md flex flex-col justify-between aspect-[3/4]">
                <div>
                  <div className="h-6 bg-zinc-150 rounded w-3/4 mx-auto mb-6"></div>
                  
                  {/* Lines to represent text */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="h-2 bg-zinc-200 rounded w-1/3"></div>
                      <div className="h-3 bg-zinc-100 rounded w-full"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-zinc-200 rounded w-1/4"></div>
                      <div className="h-3 bg-zinc-100 rounded w-full"></div>
                      <div className="h-3 bg-zinc-100 rounded w-5/6"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-zinc-200 rounded w-2/5"></div>
                      <div className="h-3 bg-zinc-100 rounded w-full"></div>
                    </div>
                  </div>
                </div>
                
                {/* PDF Stamp */}
                <div className="border border-emerald-300 bg-emerald-50 text-emerald-800 p-2 rounded text-[10px] font-bold text-center">
                  DSSAMS Auto-fill Form Schema Deployed ({pdfTemplate.name})
                </div>
              </div>
            </div>
          </div>

        </section>
      )}

      {/* Tab: Database Inspector */}
      {activeTab === 'database' && (
        <section className="glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0 border-b border-zinc-200 pb-4">
            <div>
              <h2 className="text-lg font-bold text-black flex items-center space-x-2">
                <Database className="w-5 h-5 text-red-650" />
                <span>Simulated MySQL Table Records Inspector</span>
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">Observe live database arrays updating in LocalStorage state.</p>
            </div>

            <div className="flex space-x-2 bg-white p-1 rounded-lg border border-zinc-250">
              {['users', 'applications', 'sessions', 'records'].map(tab => (
                <button 
                  key={tab}
                  onClick={() => setDbInspectTab(tab)}
                  className={`px-3 py-1 rounded text-[10px] font-bold uppercase transition ${
                    dbInspectTab === tab ? 'bg-red-650 text-white' : 'text-zinc-500 hover:text-black'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 overflow-x-auto max-h-[500px]">
            <pre className="text-[11px] font-mono text-zinc-800 leading-relaxed font-semibold">
              {dbInspectTab === 'users' && JSON.stringify(users, null, 2)}
              {dbInspectTab === 'applications' && JSON.stringify(applications, null, 2)}
              {dbInspectTab === 'sessions' && JSON.stringify(sessions, null, 2)}
              {dbInspectTab === 'records' && JSON.stringify(records, null, 2)}
            </pre>
          </div>
        </section>
      )}

      {/* Tab: System Logs */}
      {activeTab === 'logs' && (
        <section className="glass-card p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-4">
          <span className="text-xs uppercase tracking-widest text-zinc-500 font-extrabold block border-b border-zinc-200 pb-2">Full System Transactions Ledger</span>
          <div className="space-y-3">
            {auditLogs.map(log => (
              <div key={log.id} className="p-4 bg-white border border-zinc-200 rounded-xl flex items-start justify-between text-xs hover:border-zinc-300 transition">
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2.5">
                    <span className="bg-red-100 border border-red-200 text-red-800 px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold">
                      {log.action}
                    </span>
                    <span className="text-zinc-400 font-mono text-[10px]">{log.id}</span>
                  </div>
                  <p className="text-zinc-800 font-bold">{log.details}</p>
                </div>
                <span className="text-zinc-400 font-mono text-[10px] shrink-0 ml-4 font-semibold">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
