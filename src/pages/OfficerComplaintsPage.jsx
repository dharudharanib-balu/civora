import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, RefreshCw, RotateCcw } from 'lucide-react';
import ComplaintsFilterTable from '../components/ComplaintsFilterTable';
import { getComplaints } from '../utils/api';

const OFFICER_STATUSES = ['Assigned', 'In Progress', 'Resolved'];

export default function OfficerComplaintsPage() {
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

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <span className="badge badge-teal">Officer Desk</span>
          <h1 className="dash-page-title" style={{ marginTop: 10 }}>
            Assigned Complaints
          </h1>
          <p className="dash-page-subtitle">
            Review assigned tickets across departments and open details to
            update status.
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

      <ComplaintsFilterTable
        complaints={assignedList}
        loading={loading}
        error={error}
        onRetry={() => setReloadKey((prev) => prev + 1)}
        title="Department Assigned List"
        detailsBasePath="/officer/complaints"
        statusOptions={OFFICER_STATUSES}
        showDepartmentFilter
        emptyListTitle="No assigned complaints available."
        emptyListSubtitle="Wait for Admin verification and department assignment."
        emptyTitle="No assigned complaints match your filters."
        emptySubtitle="Try adjusting search text or clearing filters."
      />
    </div>
  );
}
