import React, { useContext, useState } from 'react';
import { MockDbContext } from '../context/MockDbContext';
import { 
  User, 
  BookOpen, 
  Layers, 
  ClipboardList, 
  CheckCircle2, 
  ShieldAlert, 
  Lock, 
  Mail, 
  Sparkles,
  Database
} from 'lucide-react';

export default function LoginPage() {
  const { login, isUsingApi, users } = useContext(MockDbContext);
  
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('john.doe@dssams.edu');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const presets = [
    { role: 'student', name: 'John Doe (Student)', email: 'john.doe@dssams.edu', icon: <User className="w-3.5 h-3.5" /> },
    { role: 'faculty', name: 'Dr. Alice Vance (Faculty)', email: 'alice.vance@dssams.edu', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { role: 'hod', name: 'Dr. David Foster (HOD)', email: 'david.foster@dssams.edu', icon: <Layers className="w-3.5 h-3.5" /> },
    { role: 'staff', name: 'Mrs. Sarah Davis (Staff)', email: 'staff.davis@dssams.edu', icon: <ClipboardList className="w-3.5 h-3.5" /> },
    { role: 'principal', name: 'Dr. Ethan Hunt (Principal)', email: 'ethan.hunt@dssams.edu', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    { role: 'admin', name: 'Alex Mercer (Admin)', email: 'alex.mercer@dssams.edu', icon: <ShieldAlert className="w-3.5 h-3.5" /> }
  ];

  const handlePresetSelect = (p) => {
    setRole(p.role);
    setEmail(p.email);
    setPassword('password123');
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const success = await login(email, password, role);
      if (!success) {
        setError('Authentication failed. Please verify credentials.');
      }
    } catch (err) {
      setError('Unable to reach authentication server.');
    } finally {
      setLoading(false);
    }
  };

  const getRoleIcon = (roleName) => {
    switch (roleName) {
      case 'student': return <User className="w-5 h-5" />;
      case 'faculty': return <BookOpen className="w-5 h-5" />;
      case 'hod': return <Layers className="w-5 h-5" />;
      case 'staff': return <ClipboardList className="w-5 h-5" />;
      case 'principal': return <CheckCircle2 className="w-5 h-5" />;
      case 'admin': return <ShieldAlert className="w-5 h-5" />;
      default: return <User className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4 font-sans text-zinc-900">
      <div className="w-full max-w-4xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 grid grid-cols-1 md:grid-cols-12 min-h-[580px]">
        
        {/* Left Side: Brand Banner (Red, White text) */}
        <div className="col-span-1 md:col-span-5 bg-red-600 p-8 flex flex-col justify-between text-white relative overflow-hidden">
          {/* Subtle background graphics */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-700 rounded-full filter blur-3xl opacity-50 -mr-20 -mt-20"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-red-800 rounded-full filter blur-3xl opacity-50 -ml-20 -mb-20"></div>
          
          <div className="relative z-10 space-y-2">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center font-black text-2xl text-red-600 shadow">
              DS
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight">DSSAMS Portal</h1>
              <span className="text-[10px] text-red-200 uppercase tracking-widest font-bold">University Administration</span>
            </div>
          </div>

          <div className="relative z-10 space-y-4 my-8 md:my-0">
            <h2 className="text-2xl font-extrabold leading-tight">Digital Student Service & Attendance Management System</h2>
            <p className="text-xs text-red-100 leading-relaxed font-medium">
              Seamlessly processing credentials verification, roll call registers, boardroom agendas, and document review queues in one full-stack terminal portal.
            </p>
          </div>

          <div className="relative z-10 flex items-center space-x-2 text-[10px] bg-red-700/60 border border-red-500/20 px-3 py-2 rounded-xl w-fit">
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-bold text-red-100">
              Database: {isUsingApi ? 'SQLite Active (Real API)' : 'Mock Browser Storage'}
            </span>
          </div>
        </div>

        {/* Right Side: Login Form Fields */}
        <div className="col-span-1 md:col-span-7 p-8 md:p-12 flex flex-col justify-center space-y-6">
          <div className="space-y-1.5">
            <h3 className="text-2xl font-black text-black tracking-tight">Account Login</h3>
            <p className="text-xs text-zinc-500 font-semibold">Select your simulation department role to authenticate</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-xl text-xs font-bold animate-pulse">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* 1. Role Selector Tab Row */}
            <div>
              <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-2">Login Role</label>
              <div className="grid grid-cols-3 gap-2">
                {['student', 'faculty', 'hod', 'staff', 'principal', 'admin'].map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRole(r);
                      // Auto update matching preset email
                      const match = presets.find(p => p.role === r);
                      if (match) setEmail(match.email);
                    }}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center justify-center space-y-1.5 transition ${
                      role === r
                        ? 'border-red-600 bg-red-50 text-red-650 shadow-sm'
                        : 'border-zinc-200 hover:border-zinc-300 text-zinc-600 bg-white'
                    }`}
                  >
                    {getRoleIcon(r)}
                    <span className="capitalize text-[10px] tracking-wide">{r}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Email Address Input */}
            <div className="space-y-1.5">
              <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. name@dssams.edu"
                  className="w-full pl-10 pr-4 py-3 border border-zinc-200 rounded-xl text-xs focus:outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100 transition"
                  required
                />
              </div>
            </div>

            {/* 3. Password Input */}
            <div className="space-y-1.5">
              <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Secret Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter access password"
                  className="w-full pl-10 pr-4 py-3 border border-zinc-200 rounded-xl text-xs focus:outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100 transition"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-xs shadow-md transition flex items-center justify-center space-x-2"
            >
              <span>{loading ? 'Authenticating...' : `Login as ${role.toUpperCase()}`}</span>
            </button>
          </form>

          {/* Quick Preset Login Helpers */}
          <div className="border-t border-zinc-150 pt-4 space-y-2">
            <div className="flex items-center space-x-1">
              <Sparkles className="w-3.5 h-3.5 text-red-600" />
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Quick Preset simulation Autoclick</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5">
              {presets.map(p => (
                <button
                  key={p.email}
                  type="button"
                  onClick={() => handlePresetSelect(p)}
                  className="p-2 bg-zinc-100 hover:bg-zinc-200/80 border border-zinc-200 rounded-lg text-[10px] text-left text-zinc-800 font-bold flex items-center space-x-1.5 transition truncate"
                  title={`Select ${p.name}`}
                >
                  <span className="text-red-650 flex-shrink-0">{p.icon}</span>
                  <span className="truncate">{p.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
