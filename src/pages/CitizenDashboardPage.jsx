import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Hourglass,
  Loader2,
  PlusCircle,
  RotateCcw,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { formatComplaintDate, getComplaintsByUserId } from '../utils/api';

export default function CitizenDashboardPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    async function loadComplaints() {
      if (user?.id == null) {
        setComplaints([]);
        setError('Unable to identify your user session. Please sign in again.');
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
          setError(
            err.message || 'Failed to load your complaints from the server.'
          );
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    loadComplaints();

    return () => {
      isCancelled = true;
    };
  }, [user?.id, reloadKey]);

  const totalCount = complaints.length;
  const pendingCount = complaints.filter((c) =>
    ['Submitted', 'Verified', 'Assigned'].includes(c.status)
  ).length;
  const inProgressCount = complaints.filter(
    (c) => c.status === 'In Progress'
  ).length;
  const resolvedCount = complaints.filter(
    (c) => c.status === 'Resolved'
  ).length;

  const recentComplaints = [...complaints]
    .sort((a, b) =>
      String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
    )
    .slice(0, 5);

  const statCards = [
    {
      label: 'Total Complaints',
      value: loading ? '—' : totalCount,
      hint: 'All grievances logged',
      icon: FileText,
      tone: 'navy',
    },
    {
      label: 'Awaiting Action',
      value: loading ? '—' : pendingCount,
      hint: 'Submitted, Verified & Assigned',
      icon: Hourglass,
      tone: 'amber',
    },
    {
      label: 'In Progress',
      value: loading ? '—' : inProgressCount,
      hint: 'Active field resolution',
      icon: Clock,
      tone: 'teal',
    },
    {
      label: 'Resolved',
      value: loading ? '—' : resolvedCount,
      hint: 'Completed tickets',
      icon: CheckCircle2,
      tone: 'green',
    },
  ];

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <span className="badge badge-teal">Citizen Dashboard</span>
          <h1 className="dash-page-title" style={{ marginTop: 10 }}>
            Welcome, {user?.fullName || user?.displayName || 'Citizen'}
          </h1>
          <p className="dash-page-subtitle">
            Track your civic grievances and submit new reports to your municipality.
          </p>
        </div>

        <Link to="/citizen/submit" className="btn btn-secondary">
          <PlusCircle size={18} aria-hidden="true" />
          Submit Complaint
        </Link>
      </div>

      {error && (
        <div
          className="alert alert-error"
          role="alert"
          style={{
            marginBottom: 20,
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertCircle size={18} aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setReloadKey((prev) => prev + 1)}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      <section className="dash-stats-grid" aria-label="Complaint summary statistics">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className="card dash-stat-card">
              <div>
                <div className="dash-stat-label">{card.label}</div>
                <div className="dash-stat-value">{card.value}</div>
                <div className="dash-stat-hint">{card.hint}</div>
              </div>
              <span className={`dash-stat-icon ${card.tone}`} aria-hidden="true">
                <Icon size={20} />
              </span>
            </article>
          );
        })}
      </section>

      <section className="card table-card" aria-label="Recent complaints">
        <div className="table-card-header">
          <div>
            <h2 className="table-card-title">Recent Complaints</h2>
          </div>
          <Link to="/citizen/complaints" className="btn btn-outline btn-sm">
            View All Complaints
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="empty-state" role="status" aria-live="polite">
            <Loader2
              size={28}
              className="spin"
              style={{ marginInline: 'auto', color: 'var(--color-teal-600)' }}
              aria-hidden="true"
            />
            <p style={{ marginTop: 12, fontWeight: 600, color: 'var(--color-navy-900)' }}>
              Loading your complaints...
            </p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <p style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>
              Unable to display recent complaints.
            </p>
            <p style={{ marginTop: 6 }}>
              Please verify the backend server is running and try again.
            </p>
          </div>
        ) : recentComplaints.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>
              You have not submitted any complaints yet.
            </p>
            <p style={{ marginTop: 6 }}>
              Report a local civic issue to begin tracking its resolution status.
            </p>
            <Link
              to="/citizen/submit"
              className="btn btn-secondary btn-sm"
              style={{ marginTop: 14 }}
            >
              <PlusCircle size={15} aria-hidden="true" />
              Submit Your First Complaint
            </Link>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="complaints-table">
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Title &amp; Location</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentComplaints.map((complaint) => {
                  const complaintRef = complaint.complaintCode || complaint.id;
                  return (
                    <tr key={complaint.id ?? complaintRef}>
                      <td className="complaint-id-cell">{complaintRef}</td>
                      <td>
                        <div className="complaint-title-cell">{complaint.title}</div>
                        <div className="complaint-loc-sub">{complaint.location}</div>
                      </td>
                      <td>{complaint.category}</td>
                      <td>{formatComplaintDate(complaint.createdAt)}</td>
                      <td>
                        <StatusBadge status={complaint.status} />
                      </td>
                      <td>
                        <Link
                          to={`/citizen/complaints/${complaintRef}`}
                          className="btn btn-ghost btn-sm"
                        >
                          <Eye size={15} aria-hidden="true" />
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
