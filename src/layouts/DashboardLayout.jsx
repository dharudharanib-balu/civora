import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  RefreshCw,
  User,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';

const ROLE_NAV_MAP = {
  Citizen: {
    portalTitle: 'CIVORA Citizen Portal',
    demoBadge: 'Citizen Portal',
    items: [
      { label: 'Dashboard', to: '/citizen/dashboard', icon: LayoutDashboard },
      { label: 'Submit Complaint', to: '/citizen/submit', icon: PlusCircle },
      { label: 'My Complaints', to: '/citizen/complaints', icon: FileText },
      { label: 'Profile', to: '/citizen/profile', icon: User },
    ],
  },
  Admin: {
    portalTitle: 'CIVORA Admin Console',
    demoBadge: 'Admin Portal',
    items: [
      { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'All Complaints', to: '/admin/complaints', icon: FileText },
      { label: 'Assign Departments', to: '/admin/assign', icon: Building2 },
      { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
    ],
  },
  Officer: {
    portalTitle: 'CIVORA Officer Desk',
    demoBadge: 'Officer Portal',
    items: [
      { label: 'Dashboard', to: '/officer/dashboard', icon: LayoutDashboard },
      {
        label: 'Assigned Complaints',
        to: '/officer/complaints',
        icon: ClipboardCheck,
      },
      { label: 'Update Status', to: '/officer/update', icon: RefreshCw },
    ],
  },
};

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const roleConfig = ROLE_NAV_MAP[user?.role] || ROLE_NAV_MAP.Citizen;

  function handleLogout() {
    setSidebarOpen(false);
    logout();
    navigate('/');
  }

  const initials = (user?.displayName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <div className="dashboard-shell">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`dashboard-sidebar ${sidebarOpen ? 'is-open' : ''}`}
        aria-label={`${user?.role || 'User'} portal sidebar`}
      >
        <div className="sidebar-header">
          <BrandLogo to="/" />
          <button
            type="button"
            className="sidebar-close-btn"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-demo-pill">
          <span className="badge badge-teal">{roleConfig.demoBadge}</span>
        </div>

        <nav className="sidebar-nav" aria-label="Portal navigation">
          {roleConfig.items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'is-active' : ''}`
                }
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user-card">
            <div className="sidebar-avatar" aria-hidden="true">
              {initials}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.displayName}</div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={18} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main-wrap">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-left">
            <button
              type="button"
              className="dashboard-menu-btn"
              aria-label="Open sidebar navigation"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div>
              <span className="dashboard-topbar-title">
                {roleConfig.portalTitle}
              </span>
              <span className="dashboard-topbar-sub">
                Connected to Civora backend
              </span>
            </div>
          </div>

          <div className="dashboard-topbar-right">
            <span className="badge badge-navy">{user?.role} Portal</span>
            <span className="dashboard-topbar-user">{user?.email}</span>
          </div>
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
