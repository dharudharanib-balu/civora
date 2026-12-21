import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Hourglass,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import ComplaintsFilterTable from '../components/ComplaintsFilterTable';
import { useAuth } from '../context/AuthContext';
import { getComplaints } from '../utils/api';

const OFFICER_STATUSES = ['Assigned', 'In Progress', 'Resolved'];

export default function OfficerDashboardPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await getComplaints();
        if (!isCancelled) {
          setComplaints(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(
            err.message || 'Failed to load assigned complaints from the server.'
          );
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      isCancelled = true;
    };
  }, [reloadKey]);

  const assignedList = complaints.filter((c) =>
    OFFICER_STATUSES.includes(c.status)
  );

  const assignedCount = assignedList.length;
  const pendingCount = assignedList.filter(
    (c) => c.status === 'Assigned'
  ).length;
  const inProgressCount = assignedList.filter(
    (c) => c.status === 'In Progress'
  ).length;
  const resolvedCount = assignedList.filter(
    (c) => c.status === 'Resolved'
  ).length;

  const statCards = [
    {
      label: 'Assigned',
      value: loading ? '—' : assignedCount,
      hint: 'Total in officer queue',
      icon: ClipboardCheck,
      tone: 'navy',
    },
    {
      label: 'Pending',
      value: loading ? '—' : pendingCount,
      hint: 'Awaiting field start',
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
      hint: 'Completed by officers',
      icon: CheckCircle2,
      tone: 'green',
    },
  ];

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <span className="badge badge-teal">Officer Dashboard</span>
          <h1 className="dash-page-title" style={{ marginTop: 10 }}>
            Welcome, {user?.fullName || user?.displayName || 'Department Officer'}
          </h1>
          <p className="dash-page-subtitle">
            Inspect assigned complaints and update field resolution progress.
          </p>
        </div>

        <Link to="/officer/update" className="btn btn-secondary">
          <RefreshCw size={18} aria-hidden="true" />
          Update Status
        </Link>
      </div>

      {error && (
        <div
          className="alert alert-error"
          role="alert"
          style={{
            marginBottom: 18,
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

      <section className="dash-stats-grid" aria-label="Officer queue statistics">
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

      <ComplaintsFilterTable
        complaints={assignedList}
        loading={loading}
        error={error}
        onRetry={() => setReloadKey((prev) => prev + 1)}
        title="Assigned Complaints Queue"
        detailsBasePath="/officer/complaints"
        statusOptions={OFFICER_STATUSES}
        showDepartmentFilter
        emptyListTitle="No assigned complaints found."
        emptyListSubtitle="Assigned complaints from Admin triage will appear here."
        emptyTitle="No assigned complaints match your filters."
        emptySubtitle="Try adjusting search text or clearing filters."
      />
    </div>
  );
}
