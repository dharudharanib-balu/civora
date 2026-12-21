import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import {
  ASSIGNABLE_DEPARTMENTS,
  CATEGORY_DEPARTMENT_MAP,
  COMPLAINT_STATUSES,
} from '../constants/complaints';
import { useAuth } from '../context/AuthContext';
import {
  assignComplaint,
  formatComplaintDate,
  formatComplaintTimestamp,
  getComplaintById,
  getComplaintImageUrl,
  updateComplaintStatus,
  verifyComplaint,
} from '../utils/api';

const PENDING_STAGE_NOTES = {
  Submitted: 'Awaiting complaint submission.',
  Verified: 'Pending verification by municipal admin desk.',
  Assigned: 'Pending assignment to a municipal department.',
  'In Progress': 'Pending field inspection and repair work.',
  Resolved: 'Pending final resolution and closure remarks.',
};

function buildBackendTimeline(complaint) {
  const entries = Array.isArray(complaint?.timeline) ? complaint.timeline : [];
  const entryByStatus = Object.fromEntries(
    entries.map((entry) => [entry.status, entry])
  );
  const activeIndex = Math.max(0, COMPLAINT_STATUSES.indexOf(complaint?.status));

  return COMPLAINT_STATUSES.map((stage, index) => {
    const entry = entryByStatus[stage];
    const isCompleted =
      index < activeIndex ||
      (complaint?.status === 'Resolved' && index === activeIndex);
    const isCurrent = index === activeIndex && complaint?.status !== 'Resolved';

    return {
      stage,
      completed: isCompleted,
      current: isCurrent,
      timestamp: entry?.timestamp
        ? formatComplaintTimestamp(entry.timestamp)
        : 'Pending',
      note: entry?.message || PENDING_STAGE_NOTES[stage] || '',
    };
  });
}

function getRolePaths(role) {
  if (role === 'Admin') {
    return {
      backPath: '/admin/complaints',
      dashboardPath: '/admin/dashboard',
    };
  }
  if (role === 'Officer') {
    return {
      backPath: '/officer/complaints',
      dashboardPath: '/officer/dashboard',
    };
  }
  return {
    backPath: '/citizen/complaints',
    dashboardPath: '/citizen/dashboard',
  };
}

export default function ComplaintDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const role = user?.role || 'Citizen';
  const { backPath, dashboardPath } = getRolePaths(role);

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [errorStatus, setErrorStatus] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [deptOverride, setDeptOverride] = useState('');
  const [adminRemark, setAdminRemark] = useState('');
  const [officerStatusOverride, setOfficerStatusOverride] = useState('');
  const [officerRemarks, setOfficerRemarks] = useState('');
  const [isMutating, setIsMutating] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionFeedback, setActionFeedback] = useState('');

  useEffect(() => {
    let isCancelled = false;

    async function loadComplaint() {
      if (!id) {
        setComplaint(null);
        setError('Complaint ID is missing.');
        setErrorStatus(404);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');
      setErrorStatus(null);
      setActionError('');
      setDeptOverride('');
      setOfficerStatusOverride('');

      try {
        const data = await getComplaintById(id);
        if (!isCancelled) {
          setComplaint(data);
        }
      } catch (err) {
        if (!isCancelled) {
          setComplaint(null);
          setError(err.message || 'Unable to load complaint details.');
          setErrorStatus(err.status ?? null);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    loadComplaint();

    return () => {
      isCancelled = true;
    };
  }, [id, reloadKey]);

  if (loading) {
    return (
      <div className="card not-found-card" style={{ marginInline: 'auto', marginTop: 24 }}>
        <Loader2
          size={32}
          className="spin"
          style={{ marginInline: 'auto', color: 'var(--color-teal-600)' }}
          aria-hidden="true"
        />
        <h1 className="not-found-title">Loading Complaint Details...</h1>
        <p className="not-found-copy">
          Fetching complaint record and resolution timeline from the server.
        </p>
      </div>
    );
  }

  if (error || !complaint) {
    const isNotFound = errorStatus === 404;
    return (
      <div className="card not-found-card" style={{ marginInline: 'auto', marginTop: 24 }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: '14px',
            marginInline: 'auto',
            backgroundColor: isNotFound
              ? 'var(--color-warning-bg)'
              : 'var(--color-danger-bg)',
            color: isNotFound ? 'var(--color-warning)' : 'var(--color-danger)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isNotFound ? (
            <AlertTriangle size={26} aria-hidden="true" />
          ) : (
            <AlertCircle size={26} aria-hidden="true" />
          )}
        </div>
        <h1 className="not-found-title">
          {isNotFound ? 'Complaint Not Found' : 'Unable to Load Complaint'}
        </h1>
        <p className="not-found-copy">
          {isNotFound
            ? `No complaint matching ID ${id || 'unknown'} was found.`
            : error || 'Unable to reach the CIVORA backend.'}
        </p>
        <div className="not-found-actions">
          {!isNotFound && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setReloadKey((prev) => prev + 1)}
            >
              <RotateCcw size={16} aria-hidden="true" />
              Retry
            </button>
          )}
          <Link to={backPath} className="btn btn-primary">
            Back to Complaints
          </Link>
          <Link to={dashboardPath} className="btn btn-outline">
            Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const timeline = buildBackendTimeline(complaint);
  const complaintRef = complaint.complaintCode || complaint.id;
  const imageUrl = getComplaintImageUrl(complaint.imagePath);
  const canVerify = complaint.status === 'Submitted';
  const canAssign = complaint.status === 'Verified';
  const canOfficerUpdate =
    complaint.status === 'Assigned' || complaint.status === 'In Progress';

  const matchedDept = ASSIGNABLE_DEPARTMENTS.find(
    (dept) => dept === complaint.assignedDepartment
  );
  const selectedDept =
    deptOverride ||
    matchedDept ||
    CATEGORY_DEPARTMENT_MAP[complaint.category] ||
    ASSIGNABLE_DEPARTMENTS[0];

  const defaultOfficerStatus =
    complaint.status === 'In Progress' || complaint.status === 'Resolved'
      ? 'Resolved'
      : 'In Progress';
  const officerStatus =
    officerStatusOverride &&
    ((complaint.status === 'Assigned' && officerStatusOverride === 'In Progress') ||
      (complaint.status === 'In Progress' && officerStatusOverride === 'Resolved'))
      ? officerStatusOverride
      : defaultOfficerStatus;

  async function handleAdminVerify() {
    if (isMutating || !canVerify) return;
    setIsMutating(true);
    setActionError('');
    setActionFeedback('');

    try {
      const updated = await verifyComplaint(complaintRef, adminRemark);
      setComplaint(updated);
      setAdminRemark('');
      setActionFeedback(`Complaint ${complaintRef} marked Verified.`);
    } catch (err) {
      setActionError(err.message || 'Unable to verify complaint.');
    } finally {
      setIsMutating(false);
    }
  }

  async function handleAdminAssign(event) {
    event.preventDefault();
    if (isMutating || !canAssign) return;

    setIsMutating(true);
    setActionError('');
    setActionFeedback('');

    try {
      const updated = await assignComplaint(complaintRef, {
        department: selectedDept,
        remarks: adminRemark,
      });
      setComplaint(updated);
      setDeptOverride('');
      setAdminRemark('');
      setActionFeedback(
        `Assigned ${complaintRef} to ${selectedDept} department.`
      );
    } catch (err) {
      setActionError(err.message || 'Unable to assign department.');
    } finally {
      setIsMutating(false);
    }
  }

  async function handleOfficerSubmit(event) {
    event.preventDefault();
    if (isMutating || !canOfficerUpdate) return;

    setActionError('');
    setActionFeedback('');

    if (officerStatus === 'Resolved' && !officerRemarks.trim()) {
      setActionError(
        'Resolution remarks are required when marking a complaint Resolved.'
      );
      return;
    }

    setIsMutating(true);

    try {
      const updated = await updateComplaintStatus(complaintRef, {
        status: officerStatus,
        remarks: officerRemarks,
      });
      setComplaint(updated);
      setOfficerStatusOverride('');
      setOfficerRemarks('');
      setActionFeedback(
        `Complaint ${complaintRef} updated to ${officerStatus}.`
      );
    } catch (err) {
      setActionError(err.message || 'Unable to update complaint status.');
    } finally {
      setIsMutating(false);
    }
  }

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="badge badge-navy">{complaintRef}</span>
            <StatusBadge status={complaint.status} />
          </div>
          <h1 className="dash-page-title" style={{ marginTop: 12 }}>
            {complaint.title}
          </h1>
        </div>

        <Link to={backPath} className="btn btn-outline btn-sm">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to List
        </Link>
      </div>

      {actionFeedback && (
        <div className="alert alert-success" role="status" style={{ marginBottom: 18 }}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{actionFeedback}</span>
        </div>
      )}

      {actionError && role === 'Admin' && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>
          <AlertCircle size={18} aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="details-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <article className="card details-card">
            <h2 className="table-card-title">Complaint Information</h2>

            <div className="details-meta-grid">
              <div>
                <div className="details-meta-label">Category</div>
                <div className="details-meta-value">{complaint.category}</div>
              </div>
              <div>
                <div className="details-meta-label">Assigned Department</div>
                <div className="details-meta-value">
                  {complaint.assignedDepartment || 'Unassigned'}
                </div>
              </div>
              <div>
                <div className="details-meta-label">Location</div>
                <div className="details-meta-value">{complaint.location}</div>
              </div>
              <div>
                <div className="details-meta-label">Date Submitted</div>
                <div className="details-meta-value">
                  {formatComplaintDate(complaint.createdAt)}
                </div>
              </div>
            </div>

            <div className="details-section-label">Description</div>
            <p className="details-body-copy">{complaint.description}</p>

            <div className="details-section-label">Latest Remarks</div>
            <div className="details-remarks-box">
              {complaint.remarks || 'No official remarks recorded yet.'}
            </div>

            {imageUrl && (
              <>
                <div className="details-section-label">Uploaded Evidence</div>
                <div className="details-image-wrap">
                  <img
                    src={imageUrl}
                    alt={complaint.title || 'Complaint evidence'}
                  />
                </div>
              </>
            )}
          </article>

          {role === 'Admin' && (
            <section className="card details-card" aria-label="Admin triage actions">
              <div className="analytics-card-header" style={{ marginBottom: 14 }}>
                <div>
                  <h2 className="table-card-title">Admin Actions</h2>
                  <p className="form-hint">
                    Verify Submitted complaints, then assign a municipal
                    department. Updates reflect on the citizen timeline.
                  </p>
                </div>
                <span className="badge badge-navy">Admin</span>
              </div>

              <form className="auth-form" onSubmit={handleAdminAssign}>
                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="admin-dept-select" className="form-label">
                      Assign Department
                    </label>
                    <div className="input-wrapper">
                      <Building2 size={18} className="input-icon" aria-hidden="true" />
                      <select
                        id="admin-dept-select"
                        value={selectedDept}
                        disabled={!canAssign || isMutating}
                        onChange={(e) => setDeptOverride(e.target.value)}
                        className="form-select has-icon"
                      >
                        {ASSIGNABLE_DEPARTMENTS.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="admin-remark-input" className="form-label">
                      Admin Note (Optional)
                    </label>
                    <input
                      id="admin-remark-input"
                      type="text"
                      value={adminRemark}
                      disabled={(!canVerify && !canAssign) || isMutating}
                      onChange={(e) => setAdminRemark(e.target.value)}
                      placeholder="Add verification or routing note..."
                      className="form-input"
                    />
                  </div>
                </div>

                {canVerify && (
                  <p className="form-hint">
                    Verify this complaint first before assigning a department.
                  </p>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    disabled={!canVerify || isMutating}
                    onClick={handleAdminVerify}
                  >
                    {isMutating && canVerify ? (
                      <Loader2 size={17} className="spin" aria-hidden="true" />
                    ) : (
                      <ShieldCheck size={17} aria-hidden="true" />
                    )}
                    {canVerify ? 'Verify Complaint' : 'Already Verified'}
                  </button>

                  <button
                    type="submit"
                    className="btn btn-secondary"
                    disabled={!canAssign || isMutating}
                  >
                    {isMutating && canAssign ? (
                      <Loader2 size={17} className="spin" aria-hidden="true" />
                    ) : (
                      <Building2 size={17} aria-hidden="true" />
                    )}
                    {canAssign
                      ? `Assign ${selectedDept}`
                      : complaint.assignedDepartment
                      ? `Assigned to ${complaint.assignedDepartment}`
                      : `Assign ${selectedDept}`}
                  </button>
                </div>
              </form>
            </section>
          )}

          {role === 'Officer' && (
            <section className="card details-card" aria-label="Officer status update">
              <div className="analytics-card-header" style={{ marginBottom: 14 }}>
                <div>
                  <h2 className="table-card-title">Officer Status Update</h2>
                  <p className="form-hint">
                    Update field work progress. Resolution remarks are required
                    when marking Resolved.
                  </p>
                </div>
                <span className="badge badge-teal">Officer</span>
              </div>

              {actionError && (
                <div className="alert alert-error" role="alert" style={{ marginBottom: 14 }}>
                  <AlertCircle size={18} aria-hidden="true" />
                  <span>{actionError}</span>
                </div>
              )}

              {!canOfficerUpdate && (
                <p className="form-hint" style={{ marginBottom: 12 }}>
                  {complaint.status === 'Resolved'
                    ? 'This complaint has already been resolved.'
                    : 'This complaint must be verified and assigned by an Admin before status updates can be recorded.'}
                </p>
              )}

              <form className="auth-form" onSubmit={handleOfficerSubmit}>
                <div className="form-group">
                  <label htmlFor="officer-status-select" className="form-label">
                    Update Status
                  </label>
                  <select
                    id="officer-status-select"
                    value={officerStatus}
                    disabled={!canOfficerUpdate || isMutating}
                    onChange={(e) => {
                      setOfficerStatusOverride(e.target.value);
                      setActionError('');
                    }}
                    className="form-select"
                  >
                    <option
                      value="In Progress"
                      disabled={complaint.status !== 'Assigned'}
                    >
                      In Progress
                    </option>
                    <option
                      value="Resolved"
                      disabled={complaint.status !== 'In Progress'}
                    >
                      Resolved
                    </option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="officer-remarks-input" className="form-label">
                    Officer Remarks{' '}
                    {officerStatus === 'Resolved' ? '(Required *)' : '(Optional)'}
                  </label>
                  <textarea
                    id="officer-remarks-input"
                    value={officerRemarks}
                    disabled={!canOfficerUpdate || isMutating}
                    onChange={(e) => {
                      setOfficerRemarks(e.target.value);
                      setActionError('');
                    }}
                    placeholder={
                      officerStatus === 'Resolved'
                        ? 'Enter resolution summary and verification notes...'
                        : 'Enter inspection or field progress update...'
                    }
                    className={`form-textarea ${actionError ? 'is-error' : ''}`}
                    style={{ minHeight: 96 }}
                  />
                </div>

                <div>
                  <button
                    type="submit"
                    className="btn btn-secondary"
                    disabled={!canOfficerUpdate || isMutating}
                  >
                    {isMutating ? (
                      <>
                        <Loader2 size={17} className="spin" aria-hidden="true" />
                        Saving Update...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={17} aria-hidden="true" />
                        Save Status Update
                      </>
                    )}
                  </button>
                </div>
              </form>
            </section>
          )}
        </div>

        <aside className="card details-card" aria-label="Complaint resolution timeline">
          <h2 className="table-card-title">Resolution Timeline</h2>
          <p className="form-hint" style={{ marginTop: 4 }}>
            Submitted → Verified → Assigned → In Progress → Resolved
          </p>

          <div className="timeline-list">
            {timeline.map((step, index) => {
              const isLast = index === timeline.length - 1;
              const nodeClass = step.completed
                ? 'is-completed'
                : step.current
                ? 'is-current'
                : '';

              return (
                <div key={step.stage} className="timeline-item">
                  <div className="timeline-rail" aria-hidden="true">
                    <span className={`timeline-node ${nodeClass}`}>
                      {step.completed ? (
                        <Check size={15} strokeWidth={2.5} />
                      ) : step.current ? (
                        <Clock size={14} />
                      ) : (
                        <FileText size={13} />
                      )}
                    </span>
                    {!isLast && (
                      <span
                        className={`timeline-connector ${
                          step.completed ? 'is-completed' : ''
                        }`}
                      />
                    )}
                  </div>

                  <div className="timeline-content">
                    <div className="timeline-stage-row">
                      <span
                        className={`timeline-stage-name ${
                          !step.completed && !step.current ? 'is-pending' : ''
                        }`}
                      >
                        {step.stage}
                      </span>
                      {step.current && (
                        <span className="badge badge-teal" style={{ padding: '2px 9px', fontSize: '0.7rem' }}>
                          Current Stage
                        </span>
                      )}
                    </div>
                    <div className="timeline-time">{step.timestamp}</div>
                    <p className="timeline-note">{step.note}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
