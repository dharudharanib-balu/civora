import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Info,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getComplaintsByUserId } from '../utils/api';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isCancelled = false;

    async function loadSummary() {
      if (user?.id == null) {
        setComplaints([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const data = await getComplaintsByUserId(user.id);
        if (!isCancelled) {
          setComplaints(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message || 'Unable to load complaint summary.');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    loadSummary();

    return () => {
      isCancelled = true;
    };
  }, [user?.id]);

  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;
  const activeCount = complaints.length - resolvedCount;

  const displayName = user?.fullName || user?.displayName || 'Citizen';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <span className="badge badge-teal">Citizen Account</span>
          <h1 className="dash-page-title" style={{ marginTop: 10 }}>
            Citizen Profile
          </h1>
          <p className="dash-page-subtitle">
            Account details and grievance activity for your CIVORA session.
          </p>
        </div>
      </div>

      <div className="profile-grid">
        <section className="card profile-card">
          <div className="profile-hero">
            <div className="profile-avatar-lg" aria-hidden="true">
              {initials}
            </div>
            <div>
              <h2 className="table-card-title" style={{ fontSize: '1.25rem' }}>
                {displayName}
              </h2>
              <p className="form-hint" style={{ marginTop: 2 }}>
                {user?.scope}
              </p>
              <span className="badge badge-navy" style={{ marginTop: 8 }}>
                <ShieldCheck size={14} aria-hidden="true" />
                {user?.role}
              </span>
            </div>
          </div>

          <div className="details-meta-grid">
            <div>
              <div className="details-meta-label">Email Address</div>
              <div className="details-meta-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Mail size={15} color="var(--color-teal-600)" aria-hidden="true" />
                {user?.email}
              </div>
            </div>

            <div>
              <div className="details-meta-label">Contact Number</div>
              <div className="details-meta-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Phone size={15} color="var(--color-teal-600)" aria-hidden="true" />
                {user?.mobile || user?.phone || 'Not provided'}
              </div>
            </div>

            <div>
              <div className="details-meta-label">Ward / Locality</div>
              <div className="details-meta-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={15} color="var(--color-teal-600)" aria-hidden="true" />
                {user?.address || user?.ward || 'Not provided'}
              </div>
            </div>

            <div>
              <div className="details-meta-label">Session Started</div>
              <div className="details-meta-value">{user?.signedInAt || 'Active'}</div>
            </div>
          </div>

          <div style={{ marginTop: 22 }}>
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              <LogOut size={16} aria-hidden="true" />
              Logout Session
            </button>
          </div>
        </section>

        <aside className="card profile-card">
          <h2 className="table-card-title">Grievance Activity Summary</h2>
          {error && (
            <div className="alert alert-error" role="alert" style={{ marginTop: 14 }}>
              <AlertCircle size={16} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          <div className="details-meta-grid" style={{ gridTemplateColumns: '1fr', marginTop: 16 }}>
            <div>
              <div className="details-meta-label">Total Complaints Logged</div>
              <div className="details-meta-value">
                {loading ? '—' : complaints.length}
              </div>
            </div>
            <div>
              <div className="details-meta-label">Active / In Progress</div>
              <div className="details-meta-value">
                {loading ? '—' : activeCount}
              </div>
            </div>
            <div>
              <div className="details-meta-label">Resolved Grievances</div>
              <div className="details-meta-value">
                {loading ? '—' : resolvedCount}
              </div>
            </div>
          </div>

          <div className="demo-box">
            <div className="demo-box-header">
              <span>CIVORA Citizen Portal</span>
              <Info size={15} aria-hidden="true" />
            </div>
            <p className="demo-box-copy">
              Your complaint submissions and resolution milestones are synced
              with the CIVORA backend service.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
