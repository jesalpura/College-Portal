import React, { useContext, useState } from 'react';
import { MockDbContext } from '../context/MockDbContext';
import { 
  User, 
  Bell, 
  Settings, 
  LogOut, 
  FileText, 
  Calendar, 
  CheckCircle, 
  Users, 
  ShieldAlert, 
  Database, 
  BookOpen, 
  Layers, 
  Sparkles,
  ClipboardList
} from 'lucide-react';

export default function Layout({ children }) {
  const { 
    activeRole, 
    activeUserId, 
    activeUser, 
    notifications, 
    setNotifications,
    logout
  } = useContext(MockDbContext);

  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  // Filter notifications for active user
  const userNotifications = notifications.filter(n => n.studentId === activeUserId);
  const unreadCount = userNotifications.filter(n => n.status === 'unread').length;

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => n.studentId === activeUserId ? { ...n, status: 'read' } : n));
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'student': return <User className="w-5 h-5 text-white" />;
      case 'faculty': return <BookOpen className="w-5 h-5 text-white" />;
      case 'hod': return <Layers className="w-5 h-5 text-white" />;
      case 'staff': return <ClipboardList className="w-5 h-5 text-white" />;
      case 'principal': return <CheckCircle className="w-5 h-5 text-white" />;
      case 'admin': return <ShieldAlert className="w-5 h-5 text-white" />;
      default: return <User className="w-5 h-5 text-white" />;
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'student': return 'bg-red-800 text-white border border-red-500/30';
      case 'faculty': return 'bg-red-800 text-white border border-red-500/30';
      case 'hod': return 'bg-red-800 text-white border border-red-500/30';
      case 'staff': return 'bg-red-800 text-white border border-red-500/30';
      case 'principal': return 'bg-red-800 text-white border border-red-500/30';
      case 'admin': return 'bg-red-850 text-white border border-red-500/30';
      default: return 'bg-red-800 text-white border border-red-500/30';
    }
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col font-sans">
      


      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row relative">
        
        {/* Sidebar (Red background, white text) */}
        <aside className="w-full md:w-64 bg-red-700 text-white border-r border-red-800 flex flex-col p-4 space-y-6 no-print">
          {/* Logo */}
          <div className="flex items-center space-x-3 px-2 py-3 border-b border-red-650/40">
            <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center font-black text-lg text-red-700 shadow-md">
              DS
            </div>
            <div>
              <h1 className="font-black text-white tracking-tight leading-none text-base">DSSAMS</h1>
              <span className="text-[9px] text-red-200 uppercase tracking-widest font-bold">Portal System</span>
            </div>
          </div>

          {/* User Profile Card */}
          <div className={`p-4 rounded-xl flex items-center space-x-3 ${getRoleBadgeColor(activeRole)}`}>
            <div className="w-10 h-10 rounded-full bg-white border border-red-300/30 flex items-center justify-center font-black text-red-700">
              {activeUser?.name?.split(' ').map(n=>n[0]).join('')}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-extrabold text-sm truncate">{activeUser?.name}</h2>
              <p className="text-xs text-red-200 truncate capitalize font-semibold">
                {activeRole === 'faculty' ? activeUser?.rank : activeRole.toUpperCase()}
              </p>
              {activeUser?.department && (
                <p className="text-[10px] text-red-300 truncate font-medium">{activeUser.department}</p>
              )}
            </div>
          </div>

          {/* Navigation Links based on active role */}
          <nav className="flex-1 flex flex-col space-y-1">
            <span className="text-[10px] text-red-200 uppercase tracking-wider font-extrabold px-2 mb-2">Portal Navigation</span>
            
            {activeRole === 'student' && (
              <div className="flex items-center space-x-3 px-3 py-2 text-red-700 bg-white border-l-4 border-black rounded-r-lg font-extrabold text-sm">
                <User className="w-4 h-4 text-red-700" />
                <span>Student Hub</span>
              </div>
            )}

            {activeRole === 'faculty' && (
              <div className="flex items-center space-x-3 px-3 py-2 text-red-700 bg-white border-l-4 border-black rounded-r-lg font-extrabold text-sm">
                <BookOpen className="w-4 h-4 text-red-700" />
                <span>Faculty Hub</span>
              </div>
            )}

            {activeRole === 'hod' && (
              <div className="flex items-center space-x-3 px-3 py-2 text-red-700 bg-white border-l-4 border-black rounded-r-lg font-extrabold text-sm">
                <Layers className="w-4 h-4 text-red-700" />
                <span>HOD Console</span>
              </div>
            )}

            {activeRole === 'staff' && (
              <div className="flex items-center space-x-3 px-3 py-2 text-red-700 bg-white border-l-4 border-black rounded-r-lg font-extrabold text-sm">
                <ClipboardList className="w-4 h-4 text-red-700" />
                <span>Student Section</span>
              </div>
            )}

            {activeRole === 'principal' && (
              <div className="flex items-center space-x-3 px-3 py-2 text-red-700 bg-white border-l-4 border-black rounded-r-lg font-extrabold text-sm">
                <CheckCircle className="w-4 h-4 text-red-700" />
                <span>Principal Suite</span>
              </div>
            )}

            {activeRole === 'admin' && (
              <div className="flex items-center space-x-3 px-3 py-2 text-red-700 bg-white border-l-4 border-black rounded-r-lg font-extrabold text-sm">
                <ShieldAlert className="w-4 h-4 text-red-700" />
                <span>System Administration</span>
              </div>
            )}
          </nav>

          {/* Logout Action */}
          <div className="pt-2 border-t border-red-650/40">
            <button
              onClick={logout}
              className="flex items-center space-x-3 px-3 py-2 text-red-100 hover:text-white hover:bg-red-800 rounded-lg text-xs font-bold transition w-full"
            >
              <LogOut className="w-4 h-4 text-red-200" />
              <span>Sign Out Portal</span>
            </button>
          </div>

          {/* System Footer info */}
          <div className="border-t border-red-650/40 pt-4 text-center">
            <span className="text-[10px] text-red-200 font-extrabold uppercase tracking-wider block">DSSAMS v2.0</span>
            <span className="text-[9px] text-red-300 block mt-0.5">Local Development Server</span>
          </div>
        </aside>

        {/* Content Wrapper */}
        <div className="flex-1 flex flex-col overflow-x-hidden">
          
          {/* Header (Red background, white text) */}
          <header className="h-16 border-b border-red-800 px-6 flex items-center justify-between bg-red-600 text-white z-40 no-print">
            <div className="flex items-center space-x-2">
              {getRoleIcon(activeRole)}
              <span className="font-extrabold text-white text-lg capitalize">{activeRole} Workspace</span>
            </div>

            {/* Header Right Actions */}
            <div className="flex items-center space-x-4">
              
              {/* Notification Popover Trigger */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                  className="w-10 h-10 rounded-full bg-red-700 hover:bg-red-800 text-white flex items-center justify-center transition border border-red-850 relative"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-white text-red-700 rounded-full flex items-center justify-center text-[9px] font-black border-2 border-red-600">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown (White panel, dark text) */}
                {showNotifDropdown && (
                  <div className="absolute right-0 mt-2 w-80 rounded-xl glass-panel shadow-2xl p-4 z-50 text-sm text-zinc-900 border border-zinc-200 bg-white">
                    <div className="flex justify-between items-center border-b border-zinc-150 pb-2 mb-2">
                      <h4 className="font-bold text-zinc-900">Notifications</h4>
                      {unreadCount > 0 && (
                        <button 
                          onClick={handleMarkAllRead}
                          className="text-xs text-red-600 hover:text-red-500 font-bold"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto space-y-2 py-1 pr-1">
                      {userNotifications.length === 0 ? (
                        <div className="text-center text-zinc-400 py-6 text-xs">
                          No new alerts.
                        </div>
                      ) : (
                        userNotifications.map(notif => (
                          <div 
                            key={notif.id} 
                            className={`p-2.5 rounded-lg border text-xs transition ${
                              notif.status === 'unread' 
                                ? 'bg-red-50 border-red-200 text-red-950 font-medium' 
                                : 'bg-zinc-50 border-zinc-100 text-zinc-500'
                            }`}
                          >
                            <p>{notif.message}</p>
                            <span className="text-[9px] text-zinc-400 block mt-1">
                              {new Date(notif.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Dropdown Simulation */}
              <div className="relative">
                <button 
                  onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                  className="flex items-center space-x-2 focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-full bg-white border border-red-300 flex items-center justify-center font-black text-xs text-red-700">
                    {activeUser?.name?.[0]}
                  </div>
                  <span className="text-sm font-bold text-white hover:text-red-100 hidden sm:block truncate max-w-[120px]">
                    {activeUser?.name}
                  </span>
                </button>

                {showProfileDropdown && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl glass-panel shadow-2xl p-2 z-50 text-xs text-zinc-900 bg-white border border-zinc-200">
                    <div className="px-3 py-2 border-b border-zinc-100 mb-1">
                      <span className="font-bold text-zinc-950 block">{activeUser?.name}</span>
                      <span className="text-zinc-500 block truncate">{activeUser?.email}</span>
                    </div>
                    <button 
                      onClick={() => {
                        setShowProfileDropdown(false);
                        logout();
                      }}
                      className="w-full text-left px-3 py-2 rounded hover:bg-red-50 text-red-650 flex items-center space-x-2 transition font-bold"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out Portal</span>
                    </button>
                  </div>
                )}
              </div>

            </div>
          </header>

          {/* Page Content Body (White background, black font) */}
          <main className="flex-1 p-6 md:p-8 bg-white overflow-y-auto">
            {children}
          </main>
        </div>

      </div>
    </div>
  );
}
