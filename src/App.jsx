import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import MainLayout from './layouts/MainLayout';
import AdminAnalyticsPage from './pages/AdminAnalyticsPage';
import AdminAssignPage from './pages/AdminAssignPage';
import AdminComplaintsPage from './pages/AdminComplaintsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import CitizenDashboardPage from './pages/CitizenDashboardPage';
import ComplaintDetailsPage from './pages/ComplaintDetailsPage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import MyComplaintsPage from './pages/MyComplaintsPage';
import NotFoundPage from './pages/NotFoundPage';
import OfficerComplaintsPage from './pages/OfficerComplaintsPage';
import OfficerDashboardPage from './pages/OfficerDashboardPage';
import OfficerUpdateStatusPage from './pages/OfficerUpdateStatusPage';
import ProfilePage from './pages/ProfilePage';
import RegisterPage from './pages/RegisterPage';
import SubmitComplaintPage from './pages/SubmitComplaintPage';
import { getDashboardPathForRole } from './utils/demoAuth';

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

function RoleDashboardRedirect() {
  const { user } = useAuth();
  return <Navigate to={getDashboardPathForRole(user?.role)} replace />;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <RoleDashboardRedirect />
            </ProtectedRoute>
          }
        />

        <Route
          path="/citizen"
          element={
            <ProtectedRoute allowedRoles={['Citizen']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/citizen/dashboard" replace />} />
          <Route path="dashboard" element={<CitizenDashboardPage />} />
          <Route path="submit" element={<SubmitComplaintPage />} />
          <Route path="complaints" element={<MyComplaintsPage />} />
          <Route path="complaints/:id" element={<ComplaintDetailsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="complaints" element={<AdminComplaintsPage />} />
          <Route path="complaints/:id" element={<ComplaintDetailsPage />} />
          <Route path="assign" element={<AdminAssignPage />} />
          <Route path="analytics" element={<AdminAnalyticsPage />} />
        </Route>

        <Route
          path="/officer"
          element={
            <ProtectedRoute allowedRoles={['Officer']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/officer/dashboard" replace />} />
          <Route path="dashboard" element={<OfficerDashboardPage />} />
          <Route path="complaints" element={<OfficerComplaintsPage />} />
          <Route path="complaints/:id" element={<ComplaintDetailsPage />} />
          <Route path="update" element={<OfficerUpdateStatusPage />} />
        </Route>
      </Routes>
    </>
  );
}
