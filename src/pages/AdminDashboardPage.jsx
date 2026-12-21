import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  FilePlus2,
  FileText,
  Hourglass,
  Loader2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import AnalyticsBarCharts from '../components/AnalyticsBarCharts';
import ComplaintsFilterTable from '../components/ComplaintsFilterTable';
import { useAuth } from '../context/AuthContext';
import { getComplaints, verifyComplaint } from '../utils/api';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionFeedback, setActionFeedback] = useState('');
  const [verifyingId, setVerifyingId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const fetchAllComplaints = useCallback(async () => {
    const data = await getComplaints();
    return Array.isArray(data) ? data : [];
  }, []);

  useEffect(() => {
    let isCancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const list = await fetchAllComplaints();
        if (!isCancelled) {
          setComplaints(list);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message || 'Failed to load complaints from the server.');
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
  }, [fetchAllComplaints, reloadKey]);

  async function handleVerify(complaint) {
    const complaintRef = complaint.complaintCode || complaint.id;
    if (verifyingId) return;

    setVerifyingId(complaintRef);
    setActionError('');
    setActionFeedback('');

    try {
      await verifyComplaint(complaintRef);
      const updatedList = await fetchAllComplaints();
      setComplaints(updatedList);
      setActionFeedback(`Complaint ${complaintRef} has been verified.`);
    } catch (err) {
      setActionError(err.message || `Failed to verify complaint ${complaintRef}.`);
    } finally {
      setVerifyingId(null);
    }
  }

  const totalCount = complaints.length;
  const newCount = complaints.filter((c) => c.status === 'Submitted').length;
  const pendingCount = complaints.filter((c) =>
    ['Verified', 'Assigned', 'In Progress'].includes(c.status)
  ).length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;

  const statCards = [
    {
      label: 'Total',
      value: loading ? '—' : totalCount,
      hint: 'All recorded complaints',
      icon: FileText,
      tone: 'navy',
    },
    {
      label: 'New',
      value: loading ? '—' : newCount,
      hint: 'Newly submitted intake',
      icon: FilePlus2,
      tone: 'teal',
    },
    {
      label: 'Pending',
      value: loading ? '—' : pendingCount,
      hint: 'Verified, Assigned & Active',
      icon: Hourglass,
      tone: 'amber',
    },
    {
      label: 'Resolved',
      value: loading ? '—' : resolvedCount,
      hint: 'Closed tickets',
      icon: CheckCircle2,
      tone: 'green',
    },
  ];

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <span className="badge badge-navy">Admin Dashboard</span>
          <h1 className="dash-page-title" style={{ marginTop: 10 }}>
            Municipal Command Overview
          </h1>
          <p className="dash-page-subtitle">
            Signed in as {user?.fullName || user?.displayName || 'Admin'} — verify
            complaints, route departments, and monitor analytics.
          </p>
        </div>

        <Link to="/admin/assign" className="btn btn-secondary">
          <Building2 size={18} aria-hidden="true" />
          Assign Departments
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

      {actionError && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>
          <AlertCircle size={18} aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      )}

      {actionFeedback && (
        <div className="alert alert-success" role="status" style={{ marginBottom: 18 }}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{actionFeedback}</span>
        </div>
      )}

      <section className="dash-stats-grid" aria-label="Admin complaint metrics">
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

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <ComplaintsFilterTable
          complaints={complaints}
          loading={loading}
          error={error}
          onRetry={() => setReloadKey((prev) => prev + 1)}
          title="Complaint Management"
          detailsBasePath="/admin/complaints"
          showDepartmentFilter
          renderRowAction={(complaint) => {
            if (complaint.status !== 'Submitted') return null;
            const complaintRef = complaint.complaintCode || complaint.id;
            const isBusy = verifyingId === complaintRef;
            return (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={Boolean(verifyingId)}
                onClick={() => handleVerify(complaint)}
              >
                {isBusy ? (
                  <Loader2 size={14} className="spin" aria-hidden="true" />
                ) : (
                  <ShieldCheck size={14} aria-hidden="true" />
                )}
                {isBusy ? 'Verifying...' : 'Verify'}
              </button>
            );
          }}
        />

        <section aria-label="Admin analytics">
          <div className="dash-page-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="table-card-title" style={{ fontSize: '1.2rem' }}>
                Analytics Summary
              </h2>
              <p className="form-hint">
                Live breakdown from CIVORA backend complaint records
              </p>
            </div>
            <Link to="/admin/analytics" className="btn btn-outline btn-sm">
              Full Analytics View
            </Link>
          </div>
          <AnalyticsBarCharts
            complaints={complaints}
            loading={loading}
            error={error}
          />
        </section>
      </div>
    </div>
  );
}
