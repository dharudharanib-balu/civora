import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDashboardPathForRole } from '../utils/demoAuth';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const userDashboardPath = getDashboardPathForRole(user.role);

    return (
      <div className="container not-found-wrap">
        <div className="card not-found-card">
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '14px',
              marginInline: 'auto',
              backgroundColor: 'var(--color-navy-50)',
              color: 'var(--color-navy-900)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ShieldAlert size={26} aria-hidden="true" />
          </div>
          <h1 className="not-found-title">
            Role Access Restricted
          </h1>
          <p className="not-found-copy">
            You are signed in as <strong>{user.role}</strong>,
            which does not have access to this portal route.
          </p>
          <div className="not-found-actions" style={{ flexWrap: 'wrap' }}>
            <Link to={userDashboardPath} className="btn btn-secondary">
              Go to {user.role} Dashboard
            </Link>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => logout()}
            >
              Switch Account
            </button>
            <Link to="/" className="btn btn-ghost">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
