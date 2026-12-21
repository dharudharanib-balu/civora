import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { getComplaints, updateComplaintStatus } from '../utils/api';

function getComplaintRef(complaint) {
  return complaint?.complaintCode || String(complaint?.id ?? '');
}

export default function OfficerUpdateStatusPage() {
  const [actionableList, setActionableList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedId, setSelectedId] = useState('');
  const [nextStatus, setNextStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successInfo, setSuccessInfo] = useState(null);

  const fetchActionableComplaints = useCallback(async () => {
    const [assigned, inProgress] = await Promise.all([
      getComplaints({ status: 'Assigned' }),
      getComplaints({ status: 'In Progress' }),
    ]);

    const merged = [
      ...(Array.isArray(assigned) ? assigned : []),
      ...(Array.isArray(inProgress) ? inProgress : []),
    ];

    return merged.sort((a, b) =>
      String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
    );
  }, []);

  useEffect(() => {
    let isCancelled = false;

    async function load() {
      setLoading(true);
      setLoadError('');
      try {
        const list = await fetchActionableComplaints();
        if (!isCancelled) {
          setActionableList(list);
        }
      } catch (err) {
        if (!isCancelled) {
          setLoadError(
            err.message ||
              'Failed to load Assigned and In Progress complaints from the server.'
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
  }, [fetchActionableComplaints, reloadKey]);

  const activeComplaint =
    actionableList.find((c) => getComplaintRef(c) === selectedId) ||
    actionableList[0] ||
    null;
  const effectiveSelectedId = activeComplaint
    ? getComplaintRef(activeComplaint)
    : '';
  const defaultNextStatus =
    activeComplaint?.status === 'In Progress' ? 'Resolved' : 'In Progress';
  const effectiveNextStatus =
    nextStatus &&
    ((activeComplaint?.status === 'Assigned' && nextStatus === 'In Progress') ||
      (activeComplaint?.status === 'In Progress' && nextStatus === 'Resolved'))
      ? nextStatus
      : defaultNextStatus;

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setError('');
    setSuccessInfo(null);

    if (!activeComplaint) {
      setError('Please select a complaint to update.');
      return;
    }

    if (effectiveNextStatus === 'Resolved' && !remarks.trim()) {
      setError(
        'Resolution remarks are required when marking a complaint Resolved.'
      );
      return;
    }

    const complaintRef = getComplaintRef(activeComplaint);
    setIsSubmitting(true);

    try {
      await updateComplaintStatus(complaintRef, {
        status: effectiveNextStatus,
        remarks,
      });

      const refreshed = await fetchActionableComplaints();
      setActionableList(refreshed);
      setSuccessInfo({
        id: complaintRef,
        status: effectiveNextStatus,
      });
      setNextStatus('');
      setRemarks('');
    } catch (err) {
      setError(
        err.message || 'Unable to update complaint status. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <span className="badge badge-teal">Officer Action</span>
          <h1 className="dash-page-title" style={{ marginTop: 10 }}>
            Update Complaint Status
          </h1>
          <p className="dash-page-subtitle">
            Move assigned complaints to In Progress or Resolved. Updates persist
            and reflect on the citizen timeline.
          </p>
        </div>

        <Link to="/officer/complaints" className="btn btn-outline btn-sm">
          View Assigned List
        </Link>
      </div>

      {loadError && (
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
            <span>{loadError}</span>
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

      {successInfo && (
        <div
          className="alert alert-success"
          role="status"
          style={{ marginBottom: 18, justifyContent: 'space-between', flexWrap: 'wrap' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>
              Updated <strong>{successInfo.id}</strong> to{' '}
              <strong>{successInfo.status}</strong>.
            </span>
          </div>
          <Link
            to={`/officer/complaints/${successInfo.id}`}
            className="btn btn-outline btn-sm"
          >
            <Eye size={14} aria-hidden="true" />
            View Updated Timeline
          </Link>
        </div>
      )}

      {loading ? (
        <div className="card empty-state" role="status" aria-live="polite">
          <Loader2
            size={28}
            className="spin"
            style={{ marginInline: 'auto', color: 'var(--color-teal-600)' }}
            aria-hidden="true"
          />
          <p
            style={{
              marginTop: 12,
              fontWeight: 600,
              color: 'var(--color-navy-900)',
            }}
          >
            Loading actionable complaints...
          </p>
        </div>
      ) : loadError ? (
        <div className="card empty-state">
          <p style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>
            Unable to load complaints for status update.
          </p>
          <p style={{ marginTop: 6 }}>
            Please ensure the CIVORA backend is running and click Retry above.
          </p>
        </div>
      ) : actionableList.length === 0 ? (
        <div className="card empty-state">
          <p style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>
            No active Assigned or In Progress complaints awaiting update.
          </p>
          <p style={{ marginTop: 6 }}>
            All currently assigned complaints have been marked Resolved, or none
            have been assigned yet.
          </p>
          <Link
            to="/officer/complaints"
            className="btn btn-outline btn-sm"
            style={{ marginTop: 14 }}
          >
            Browse Assigned &amp; Resolved Complaints
          </Link>
        </div>
      ) : (
        <div className="card submit-card">
          {error && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="officer-ticket-select" className="form-label">
                Select Assigned Complaint <span aria-hidden="true">*</span>
              </label>
              <div className="input-wrapper">
                <FileText size={18} className="input-icon" aria-hidden="true" />
                <select
                  id="officer-ticket-select"
                  value={effectiveSelectedId}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setSelectedId(e.target.value);
                    setNextStatus('');
                    setError('');
                  }}
                  className="form-select has-icon"
                >
                  {actionableList.map((item) => {
                    const ref = getComplaintRef(item);
                    return (
                      <option key={item.id ?? ref} value={ref}>
                        {ref} — {item.title} ({item.status})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {activeComplaint && (
              <div className="details-meta-grid" style={{ marginTop: 0 }}>
                <div>
                  <div className="details-meta-label">Current Status</div>
                  <div style={{ marginTop: 6 }}>
                    <StatusBadge status={activeComplaint.status} />
                  </div>
                </div>
                <div>
                  <div className="details-meta-label">Department</div>
                  <div className="details-meta-value">
                    {activeComplaint.assignedDepartment || 'Unassigned'}
                  </div>
                </div>
                <div>
                  <div className="details-meta-label">Location</div>
                  <div className="details-meta-value">
                    {activeComplaint.location}
                  </div>
                </div>
                <div>
                  <div className="details-meta-label">Category</div>
                  <div className="details-meta-value">
                    {activeComplaint.category}
                  </div>
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="officer-next-status" className="form-label">
                New Status <span aria-hidden="true">*</span>
              </label>
              <select
                id="officer-next-status"
                value={effectiveNextStatus}
                disabled={isSubmitting}
                onChange={(e) => {
                  setNextStatus(e.target.value);
                  setError('');
                }}
                className="form-select"
              >
                <option
                  value="In Progress"
                  disabled={activeComplaint?.status !== 'Assigned'}
                >
                  In Progress
                </option>
                <option
                  value="Resolved"
                  disabled={activeComplaint?.status !== 'In Progress'}
                >
                  Resolved
                </option>
              </select>
              <span className="form-hint">
                Workflow order: Assigned → In Progress → Resolved.
              </span>
            </div>

            <div className="form-group">
              <label htmlFor="officer-update-remarks" className="form-label">
                Resolution / Progress Remarks{' '}
                {effectiveNextStatus === 'Resolved'
                  ? '(Required *)'
                  : '(Optional)'}
              </label>
              <textarea
                id="officer-update-remarks"
                value={remarks}
                disabled={isSubmitting}
                onChange={(e) => {
                  setRemarks(e.target.value);
                  setError('');
                }}
                placeholder={
                  effectiveNextStatus === 'Resolved'
                    ? 'Required: Summarize the work completed and closure verification...'
                    : 'Optional: Add field inspection or crew dispatch notes...'
                }
                className={`form-textarea ${error ? 'is-error' : ''}`}
              />
            </div>

            <div className="hero-actions" style={{ marginTop: 4 }}>
              <button
                type="submit"
                className="btn btn-secondary btn-lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={17} className="spin" aria-hidden="true" />
                    Saving Update...
                  </>
                ) : (
                  <>
                    <RefreshCw size={17} aria-hidden="true" />
                    Save Status Update
                  </>
                )}
              </button>
              {activeComplaint && (
                <Link
                  to={`/officer/complaints/${getComplaintRef(activeComplaint)}`}
                  className="btn btn-outline btn-lg"
                >
                  Open Complaint Details
                </Link>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
