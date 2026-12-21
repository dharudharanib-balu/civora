import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Eye, Loader2, RotateCcw, Search } from 'lucide-react';
import {
  ASSIGNABLE_DEPARTMENTS,
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
} from '../constants/complaints';
import { formatComplaintDate } from '../utils/api';
import StatusBadge from './StatusBadge';

export default function ComplaintsFilterTable({
  complaints = [],
  loading = false,
  error = '',
  onRetry = null,
  title = 'Complaints',
  detailsBasePath = '/admin/complaints',
  statusOptions = COMPLAINT_STATUSES,
  showDepartmentFilter = false,
  headerAction = null,
  renderRowAction = null,
  emptyListTitle = 'No complaints found.',
  emptyListSubtitle = 'Complaints recorded in the system will appear here.',
  emptyTitle = 'No complaints match your filters.',
  emptySubtitle = 'Try adjusting search text or clearing filters.',
  search: controlledSearch,
  onSearchChange,
  categoryFilter: controlledCategory,
  onCategoryChange,
  statusFilter: controlledStatus,
  onStatusChange,
}) {
  const [localSearch, setLocalSearch] = useState('');
  const [localCategory, setLocalCategory] = useState('All');
  const [localStatus, setLocalStatus] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('All');

  const isSearchControlled = controlledSearch !== undefined && onSearchChange;
  const isCategoryControlled =
    controlledCategory !== undefined && onCategoryChange;
  const isStatusControlled = controlledStatus !== undefined && onStatusChange;

  const activeSearch = isSearchControlled ? controlledSearch : localSearch;
  const activeCategory = isCategoryControlled
    ? controlledCategory
    : localCategory;
  const activeStatus = isStatusControlled ? controlledStatus : localStatus;

  const filtered = useMemo(() => {
    const query = activeSearch.trim().toLowerCase();

    return complaints.filter((item) => {
      const code = String(item.complaintCode || '').toLowerCase();
      const numericId = String(item.id || '').toLowerCase();
      const titleText = String(item.title || '').toLowerCase();
      const locText = String(item.location || '').toLowerCase();
      const deptText = String(item.assignedDepartment || '').toLowerCase();

      const matchesQuery =
        isSearchControlled ||
        !query ||
        code.includes(query) ||
        numericId.includes(query) ||
        titleText.includes(query) ||
        locText.includes(query) ||
        deptText.includes(query);

      const matchesCategory =
        isCategoryControlled ||
        activeCategory === 'All' ||
        item.category === activeCategory;

      const matchesStatus =
        isStatusControlled ||
        activeStatus === 'All' ||
        item.status === activeStatus;

      const matchesDept =
        !showDepartmentFilter ||
        departmentFilter === 'All' ||
        (item.assignedDepartment || '') === departmentFilter;

      return matchesQuery && matchesCategory && matchesStatus && matchesDept;
    });
  }, [
    complaints,
    activeSearch,
    activeCategory,
    activeStatus,
    departmentFilter,
    showDepartmentFilter,
    isSearchControlled,
    isCategoryControlled,
    isStatusControlled,
  ]);

  const hasFilters =
    Boolean(activeSearch.trim()) ||
    activeCategory !== 'All' ||
    activeStatus !== 'All' ||
    (showDepartmentFilter && departmentFilter !== 'All');

  function handleSearchInput(value) {
    if (isSearchControlled) {
      onSearchChange(value);
    } else {
      setLocalSearch(value);
    }
  }

  function handleCategoryInput(value) {
    if (isCategoryControlled) {
      onCategoryChange(value);
    } else {
      setLocalCategory(value);
    }
  }

  function handleStatusInput(value) {
    if (isStatusControlled) {
      onStatusChange(value);
    } else {
      setLocalStatus(value);
    }
  }

  function clearFilters() {
    handleSearchInput('');
    handleCategoryInput('All');
    handleStatusInput('All');
    setDepartmentFilter('All');
  }

  return (
    <section className="card table-card" aria-label={title}>
      <div className="table-card-header">
        <div>
          <h2 className="table-card-title">{title}</h2>
          <p className="form-hint">
            {loading
              ? 'Loading complaints from server...'
              : `Showing ${filtered.length} of ${complaints.length} complaints`}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {hasFilters && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={clearFilters}
            >
              <RotateCcw size={15} aria-hidden="true" />
              Reset Filters
            </button>
          )}
          {headerAction}
        </div>
      </div>

      <div
        className={`filters-bar ${
          showDepartmentFilter ? 'filters-bar-4' : ''
        }`.trim()}
      >
        <div className="input-wrapper">
          <Search size={17} className="input-icon" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search complaints"
            value={activeSearch}
            onChange={(e) => handleSearchInput(e.target.value)}
            placeholder="Search ID, title, or location..."
            className="form-input has-icon"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={activeCategory}
          onChange={(e) => handleCategoryInput(e.target.value)}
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
          value={activeStatus}
          onChange={(e) => handleStatusInput(e.target.value)}
          className="form-select"
        >
          <option value="All">All Statuses</option>
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        {showDepartmentFilter && (
          <select
            aria-label="Filter by department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="form-select"
          >
            <option value="All">All Departments</option>
            {ASSIGNABLE_DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        )}

        {!showDepartmentFilter && (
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
          <p
            style={{
              marginTop: 12,
              fontWeight: 600,
              color: 'var(--color-navy-900)',
            }}
          >
            Fetching complaints from server...
          </p>
        </div>
      ) : error ? (
        <div className="empty-state" role="alert">
          <AlertCircle
            size={28}
            style={{ marginInline: 'auto', color: 'var(--color-danger)' }}
            aria-hidden="true"
          />
          <p
            style={{
              marginTop: 10,
              fontWeight: 600,
              color: 'var(--color-navy-900)',
            }}
          >
            Unable to load complaints
          </p>
          <p style={{ marginTop: 6 }}>{error}</p>
          {onRetry && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ marginTop: 14 }}
              onClick={onRetry}
            >
              <RotateCcw size={14} aria-hidden="true" />
              Retry
            </button>
          )}
        </div>
      ) : complaints.length === 0 && !hasFilters ? (
        <div className="empty-state">
          <p style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>
            {emptyListTitle}
          </p>
          <p style={{ marginTop: 6 }}>{emptyListSubtitle}</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <p style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>
            {emptyTitle}
          </p>
          <p style={{ marginTop: 6 }}>{emptySubtitle}</p>
          {hasFilters && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ marginTop: 14 }}
              onClick={clearFilters}
            >
              Clear Filters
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
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((complaint) => {
                const complaintRef = complaint.complaintCode || complaint.id;
                return (
                  <tr key={complaint.id ?? complaintRef}>
                    <td className="complaint-id-cell">{complaintRef}</td>
                    <td>
                      <div className="complaint-title-cell">
                        {complaint.title}
                      </div>
                      <div className="complaint-loc-sub">
                        {complaint.location}
                      </div>
                    </td>
                    <td>{complaint.category}</td>
                    <td>{complaint.assignedDepartment || 'Unassigned'}</td>
                    <td>{formatComplaintDate(complaint.createdAt)}</td>
                    <td>
                      <StatusBadge status={complaint.status} />
                    </td>
                    <td>
                      <div className="table-actions-cell">
                        {renderRowAction && renderRowAction(complaint)}
                        <Link
                          to={`${detailsBasePath}/${complaintRef}`}
                          className="btn btn-outline btn-sm"
                        >
                          <Eye size={15} aria-hidden="true" />
                          View Details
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
  );
}
