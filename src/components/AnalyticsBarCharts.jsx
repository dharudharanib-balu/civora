import { Loader2 } from 'lucide-react';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
} from '../constants/complaints';

const STATUS_BAR_COLORS = {
  Submitted: 'var(--color-navy-700)',
  Verified: '#2563eb',
  Assigned: '#7c3aed',
  'In Progress': '#d97706',
  Resolved: 'var(--color-teal-600)',
};

export default function AnalyticsBarCharts({
  complaints = [],
  loading = false,
  error = '',
}) {
  const total = complaints.length;

  const categoryCounts = COMPLAINT_CATEGORIES.map((category) => ({
    label: category,
    count: complaints.filter((c) => c.category === category).length,
  }));
  const maxCategoryCount = Math.max(
    1,
    ...categoryCounts.map((item) => item.count)
  );

  const statusCounts = COMPLAINT_STATUSES.map((status) => ({
    label: status,
    count: complaints.filter((c) => c.status === status).length,
    color: STATUS_BAR_COLORS[status] || 'var(--color-teal-600)',
  }));
  const maxStatusCount = Math.max(1, ...statusCounts.map((item) => item.count));

  if (loading) {
    return (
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
          Loading analytics data...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card empty-state">
        <p style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>
          Analytics unavailable
        </p>
        <p style={{ marginTop: 6 }}>{error}</p>
      </div>
    );
  }

  if (total === 0) {
    return (
      <div className="card empty-state">
        <p style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>
          No complaint data available for analytics.
        </p>
        <p style={{ marginTop: 6 }}>
          Charts will populate once citizens submit complaints.
        </p>
      </div>
    );
  }

  return (
    <div className="analytics-grid">
      <section className="card analytics-card" aria-label="Complaints by category">
        <div className="analytics-card-header">
          <div>
            <h3 className="table-card-title">Complaints by Category</h3>
            <p className="form-hint">Distribution across {total} complaints</p>
          </div>
          <span className="badge badge-navy">Category Split</span>
        </div>

        <div className="bar-chart-list">
          {categoryCounts.map((item) => {
            const widthPercent = Math.round((item.count / maxCategoryCount) * 100);
            const sharePercent = Math.round((item.count / total) * 100);

            return (
              <div key={item.label} className="bar-row">
                <div className="bar-row-meta">
                  <span className="bar-row-label">{item.label}</span>
                  <span className="bar-row-value">
                    {item.count} ({sharePercent}%)
                  </span>
                </div>
                <div className="bar-track" aria-hidden="true">
                  <div
                    className="bar-fill bar-fill-teal"
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card analytics-card" aria-label="Complaints by status">
        <div className="analytics-card-header">
          <div>
            <h3 className="table-card-title">Complaints by Status</h3>
            <p className="form-hint">Current workflow stage breakdown</p>
          </div>
          <span className="badge badge-teal">Status Split</span>
        </div>

        <div className="bar-chart-list">
          {statusCounts.map((item) => {
            const widthPercent = Math.round((item.count / maxStatusCount) * 100);
            const sharePercent = Math.round((item.count / total) * 100);

            return (
              <div key={item.label} className="bar-row">
                <div className="bar-row-meta">
                  <span className="bar-row-label">{item.label}</span>
                  <span className="bar-row-value">
                    {item.count} ({sharePercent}%)
                  </span>
                </div>
                <div className="bar-track" aria-hidden="true">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${widthPercent}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
