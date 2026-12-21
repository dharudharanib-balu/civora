import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Loader2,
  PlusCircle,
  RotateCcw,
  Search,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
} from '../constants/complaints';
import { formatComplaintDate, getComplaintsByUserId } from '../utils/api';

export default function MyComplaintsPage() {
  const { user } = useAuth();
  const location = useLocation();
  const createdId = location.state?.createdId;

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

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

  const filteredComplaints = useMemo(() => {
    const query = search.trim().toLowerCase();

    return complaints.filter((item) => {
      const code = String(item.complaintCode || item.id || '').toLowerCase();
      const title = String(item.title || '').toLowerCase();
      const loc = String(item.location || '').toLowerCase();
      const dept = String(item.assignedDepartment || '').toLowerCase();

      const matchesQuery =
        !query ||
        code.includes(query) ||
        title.includes(query) ||
        loc.includes(query) ||
        dept.includes(query);

      const matchesCategory =
        categoryFilter === 'All' || item.category === categoryFilter;

      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;

      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [complaints, search, categoryFilter, statusFilter]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    categoryFilter !== 'All' ||
    statusFilter !== 'All';

  function handleClearFilters() {
    setSearch('');
    setCategoryFilter('All');
    setStatusFilter('All');
  }

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <span className="badge badge-navy">Citizen Records</span>
          <h1 className="dash-page-title" style={{ marginTop: 10 }}>
            My Complaints
          </h1>
          <p className="dash-page-subtitle">
            Search, filter, and inspect all civic complaints you have submitted.
          </p>
        </div>

        <Link to="/citizen/submit" className="btn btn-secondary">
          <PlusCircle size={18} aria-hidden="true" />
          New Complaint
        </Link>
      </div>

      {createdId && (
        <div className="alert alert-success" role="status" style={{ marginBottom: 18 }}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>
            Complaint <strong>{createdId}</strong> has been submitted and saved
            successfully.
          </span>
        </div>
      )}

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

      <section className="card table-card" aria-label="Complaints list">
        <div className="table-card-header">
          <h2 className="table-card-title">
            {loading
              ? 'Loading complaints...'
              : `Showing ${filteredComplaints.length} of ${complaints.length} complaints`}
          </h2>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleClearFilters}
            >
              <RotateCcw size={15} aria-hidden="true" />
              Reset Filters
            </button>
          )}
        </div>

        <div className="filters-bar">
          <div className="input-wrapper">
            <Search size={17} className="input-icon" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search complaints"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ID, title, location, or department..."
              className="form-input has-icon"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="form-select"
          >
            <option value="All">All Categories</option>
            {COMPLAINT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-select"
          >
            <option value="All">All Statuses</option>
            {COMPLAINT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          {hasActiveFilters ? (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleClearFilters}
            >
              Clear
            </button>
          ) : (
            <span className="form-hint" style={{ whiteSpace: 'nowrap' }}>
              Live Filter
            </span>
          )}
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
              Fetching your complaints...
            </p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <p style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>
              Could not load complaints.
            </p>
            <p style={{ marginTop: 6 }}>
              Ensure the CIVORA backend is running and click Retry above.
            </p>
          </div>
        ) : complaints.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>
              You have not submitted any complaints yet.
            </p>
            <p style={{ marginTop: 6 }}>
              Submit a new complaint to track its verification and resolution progress.
            </p>
            <Link
              to="/citizen/submit"
              className="btn btn-secondary btn-sm"
              style={{ marginTop: 14 }}
            >
              <PlusCircle size={15} aria-hidden="true" />
              Submit Complaint
            </Link>
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>
              No complaints match your current filters.
            </p>
            <p style={{ marginTop: 6 }}>
              Try clearing search terms or switching category/status filters.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ marginTop: 14 }}
                onClick={handleClearFilters}
              >
                Show All Complaints
              </button>
            )}
          </div>
        ) : (
          <div className="table-scroll">
            <table className="complaints-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title &amp; Location</th>
                  <th>Category</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredComplaints.map((complaint) => {
                  const complaintRef = complaint.complaintCode || complaint.id;
                  return (
                    <tr key={complaint.id ?? complaintRef}>
                      <td className="complaint-id-cell">{complaintRef}</td>
                      <td>
                        <div className="complaint-title-cell">{complaint.title}</div>
                        <div className="complaint-loc-sub">{complaint.location}</div>
                      </td>
                      <td>{complaint.category}</td>
                      <td>{complaint.assignedDepartment || 'Unassigned'}</td>
                      <td>{formatComplaintDate(complaint.createdAt)}</td>
                      <td>
                        <StatusBadge status={complaint.status} />
                      </td>
                      <td>
                        <Link
                          to={`/citizen/complaints/${complaintRef}`}
                          className="btn btn-outline btn-sm"
                        >
                          <Eye size={15} aria-hidden="true" />
                          View Details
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
