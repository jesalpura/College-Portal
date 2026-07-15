import React, { useContext } from 'react';
import { MockDbProvider, MockDbContext } from './context/MockDbContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import StudentDashboard from './pages/StudentDashboard';
import FacultyDashboard from './pages/FacultyDashboard';
import HodDashboard from './pages/HodDashboard';
import StaffDashboard from './pages/StaffDashboard';
import PrincipalDashboard from './pages/PrincipalDashboard';
import AdminDashboard from './pages/AdminDashboard';

function DashboardSwitcher() {
  const { activeRole } = useContext(MockDbContext);

  return (
    <Layout>
      {activeRole === 'student' && <StudentDashboard />}
      {activeRole === 'faculty' && <FacultyDashboard />}
      {activeRole === 'hod' && <HodDashboard />}
      {activeRole === 'staff' && <StaffDashboard />}
      {activeRole === 'principal' && <PrincipalDashboard />}
      {activeRole === 'admin' && <AdminDashboard />}
    </Layout>
  );
}

function MainAppContent() {
  const { isLoggedIn } = useContext(MockDbContext);

  if (!isLoggedIn) {
    return <LoginPage />;
  }

  return <DashboardSwitcher />;
}

export default function App() {
  return (
    <MockDbProvider>
      <MainAppContent />
    </MockDbProvider>
  );
}
