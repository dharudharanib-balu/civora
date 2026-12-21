import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  Loader2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import {
  ASSIGNABLE_DEPARTMENTS,
  CATEGORY_DEPARTMENT_MAP,
} from '../constants/complaints';
import {
  assignComplaint,
  getComplaints,
  verifyComplaint,
} from '../utils/api';

export default function AdminAssignPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [busyAction, setBusyAction] = useState(null);
  const [deptSelections, setDeptSelections] = useState({});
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

  const assignableQueue = complaints.filter((c) => c.status !== 'Resolved');

  function getSelectedDept(complaint) {
    const complaintRef = complaint.complaintCode || complaint.id;
    if (deptSelections[complaintRef]) return deptSelections[complaintRef];
    const matched = ASSIGNABLE_DEPARTMENTS.find(
      (dept) => dept === complaint.assignedDepartment
    );
    return (
      matched ||
      CATEGORY_DEPARTMENT_MAP[complaint.category] ||
      ASSIGNABLE_DEPARTMENTS[0]
    );
  }

  async function handleVerify(complaint) {
    const complaintRef = complaint.complaintCode || complaint.id;
    if (busyAction) return;

    setBusyAction({ id: complaintRef, type: 'verify' });
    setActionError('');
    setFeedback('');

    try {
      await verifyComplaint(complaintRef);
      const updated = await fetchAllComplaints();
      setComplaints(updated);
      setFeedback(`Complaint ${complaintRef} marked Verified.`);
    } catch (err) {
      setActionError(err.message || `Failed to verify complaint ${complaintRef}.`);
    } finally {
      setBusyAction(null);
    }
  }

  async function handleAssign(complaint) {
    const complaintRef = complaint.complaintCode || complaint.id;
    if (busyAction) return;

    const dept = getSelectedDept(complaint);
    setBusyAction({ id: complaintRef, type: 'assign' });
    setActionError('');
    setFeedback('');

    try {
      await assignComplaint(complaintRef, { department: dept });
      const updated = await fetchAllComplaints();
      setComplaints(updated);
      setFeedback(`Complaint ${complaintRef} assigned to ${dept} department.`);
    } catch (err) {
      setActionError(err.message || `Failed to assign complaint ${complaintRef}.`);
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <span className="badge badge-navy">Admin Triage</span>
          <h1 className="dash-page-title" style={{ marginTop: 10 }}>
            Verify &amp; Assign Departments
          </h1>
          <p className="dash-page-subtitle">
            Verify incoming complaints and route them to Roads, Electricity,
            Water Supply, Sanitation, or Drainage.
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

      <section className="card table-card" aria-label="Department assignment queue">
        <div className="table-card-header">
          <div>
            <h2 className="table-card-title">
              Active Triage Queue ({loading ? '—' : assignableQueue.length})
            </h2>
            <p className="form-hint">
              Verify Submitted complaints first, then assign a department. Updates
              sync with the citizen timeline.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="empty-state" role="status" aria-live="polite">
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
              Loading triage queue...
            </p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <p style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>
              Unable to load triage queue.
            </p>
            <p style={{ marginTop: 6 }}>
              Please verify the backend server is running and click Retry above.
            </p>
          </div>
        ) : assignableQueue.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>
              No active complaints require triage right now.
            </p>
            <p style={{ marginTop: 6 }}>
              All recorded complaints are resolved or none have been submitted yet.
            </p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="complaints-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Complaint</th>
                  <th>Status</th>
                  <th>Current Dept</th>
                  <th>Select Department</th>
                  <th>Admin Actions</th>
                </tr>
              </thead>
              <tbody>
                {assignableQueue.map((complaint) => {
                  const complaintRef = complaint.complaintCode || complaint.id;
                  const selectedDept = getSelectedDept(complaint);
                  const isSubmitted = complaint.status === 'Submitted';
                  const isVerified = complaint.status === 'Verified';
                  const isVerifying =
                    busyAction?.id === complaintRef &&
                    busyAction?.type === 'verify';
                  const isAssigning =
                    busyAction?.id === complaintRef &&
                    busyAction?.type === 'assign';

                  return (
                    <tr key={complaint.id ?? complaintRef}>
                      <td className="complaint-id-cell">{complaintRef}</td>
                      <td>
                        <div className="complaint-title-cell">
                          {complaint.title}
                        </div>
                        <div className="complaint-loc-sub">
                          {complaint.category} · {complaint.location}
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={complaint.status} />
                      </td>
                      <td>{complaint.assignedDepartment || 'Unassigned'}</td>
                      <td>
                        <select
                          aria-label={`Select department for ${complaintRef}`}
                          value={selectedDept}
                          disabled={!isVerified || Boolean(busyAction)}
                          onChange={(e) =>
                            setDeptSelections((prev) => ({
                              ...prev,
                              [complaintRef]: e.target.value,
                            }))
                          }
                          className="form-select"
                          style={{ minWidth: 155, height: 38 }}
                        >
                          {ASSIGNABLE_DEPARTMENTS.map((dept) => (
                            <option key={dept} value={dept}>
                              {dept}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <div className="table-actions-cell">
                          {isSubmitted && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              disabled={Boolean(busyAction)}
                              onClick={() => handleVerify(complaint)}
                            >
                              {isVerifying ? (
                                <Loader2
                                  size={14}
                                  className="spin"
                                  aria-hidden="true"
                                />
                              ) : (
                                <ShieldCheck size={14} aria-hidden="true" />
                              )}
                              {isVerifying ? 'Verifying...' : 'Verify'}
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={!isVerified || Boolean(busyAction)}
                            title={
                              isSubmitted
                                ? 'Verify complaint before assigning a department'
                                : !isVerified
                                ? 'Department already assigned'
                                : undefined
                            }
                            onClick={() => handleAssign(complaint)}
                          >
                            {isAssigning ? (
                              <Loader2
                                size={14}
                                className="spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <Building2 size={14} aria-hidden="true" />
                            )}
                            {isAssigning
                              ? 'Assigning...'
                              : isVerified || isSubmitted
                              ? 'Assign'
                              : 'Assigned'}
                          </button>
                          <Link
                            to={`/admin/complaints/${complaintRef}`}
                            className="btn btn-ghost btn-sm"
                          >
                            <Eye size={14} aria-hidden="true" />
                            Details
                          </Link>
                        </div>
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
