import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import ComplaintsFilterTable from '../components/ComplaintsFilterTable';
import { getComplaints, verifyComplaint } from '../utils/api';

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [verifyingId, setVerifyingId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchFilteredComplaints = useCallback(async () => {
    const data = await getComplaints({
      search: debouncedSearch,
      category: categoryFilter,
      status: statusFilter,
    });
    return Array.isArray(data) ? data : [];
  }, [debouncedSearch, categoryFilter, statusFilter]);

  useEffect(() => {
    let isCancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const list = await fetchFilteredComplaints();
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
  }, [fetchFilteredComplaints, reloadKey]);

  async function handleQuickVerify(complaint) {
    const complaintRef = complaint.complaintCode || complaint.id;
    if (verifyingId) return;

    setVerifyingId(complaintRef);
    setActionError('');
    setFeedback('');

    try {
      await verifyComplaint(complaintRef);
      const refreshed = await fetchFilteredComplaints();
      setComplaints(refreshed);
      setFeedback(`Complaint ${complaintRef} verified and saved.`);
    } catch (err) {
      setActionError(err.message || `Failed to verify complaint ${complaintRef}.`);
    } finally {
      setVerifyingId(null);
    }
  }

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <span className="badge badge-navy">Admin Portal</span>
          <h1 className="dash-page-title" style={{ marginTop: 10 }}>
            All Complaints
          </h1>
          <p className="dash-page-subtitle">
            Search, filter, verify new submissions, and inspect full timelines.
          </p>
        </div>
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

      {feedback && (
        <div className="alert alert-success" role="status" style={{ marginBottom: 18 }}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      <ComplaintsFilterTable
        complaints={complaints}
        loading={loading}
        error={error}
        onRetry={() => setReloadKey((prev) => prev + 1)}
        title="All Municipal Complaints"
        detailsBasePath="/admin/complaints"
        showDepartmentFilter
        search={search}
        onSearchChange={setSearch}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        renderRowAction={(complaint) => {
          if (complaint.status !== 'Submitted') return null;
          const complaintRef = complaint.complaintCode || complaint.id;
          const isBusy = verifyingId === complaintRef;
          return (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={Boolean(verifyingId)}
              onClick={() => handleQuickVerify(complaint)}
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
    </div>
  );
}
