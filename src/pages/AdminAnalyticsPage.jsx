import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Hourglass,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import AnalyticsBarCharts from '../components/AnalyticsBarCharts';
import { getComplaints } from '../utils/api';

export default function AdminAnalyticsPage() {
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
          setError(err.message || 'Failed to load analytics data from the server.');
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

  const total = complaints.length;
  const resolved = complaints.filter((c) => c.status === 'Resolved').length;
  const active = total - resolved;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <span className="badge badge-teal">Analytics</span>
          <h1 className="dash-page-title" style={{ marginTop: 10 }}>
            Complaint Analytics
          </h1>
          <p className="dash-page-subtitle">
            Breakdown by category and workflow status from live backend records.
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

      <section className="dash-stats-grid" aria-label="Analytics metrics">
        <article className="card dash-stat-card">
          <div>
            <div className="dash-stat-label">Total Logged</div>
            <div className="dash-stat-value">{loading ? '—' : total}</div>
            <div className="dash-stat-hint">All recorded complaints</div>
          </div>
          <span className="dash-stat-icon navy" aria-hidden="true">
            <FileText size={20} />
          </span>
        </article>

        <article className="card dash-stat-card">
          <div>
            <div className="dash-stat-label">Open / Active</div>
            <div className="dash-stat-value">{loading ? '—' : active}</div>
            <div className="dash-stat-hint">Across pre-resolution stages</div>
          </div>
          <span className="dash-stat-icon amber" aria-hidden="true">
            <Hourglass size={20} />
          </span>
        </article>

        <article className="card dash-stat-card">
          <div>
            <div className="dash-stat-label">Resolved</div>
            <div className="dash-stat-value">{loading ? '—' : resolved}</div>
            <div className="dash-stat-hint">Verified closed cases</div>
          </div>
          <span className="dash-stat-icon green" aria-hidden="true">
            <CheckCircle2 size={20} />
          </span>
        </article>

        <article className="card dash-stat-card">
          <div>
            <div className="dash-stat-label">Resolution Rate</div>
            <div className="dash-stat-value">
              {loading ? '—' : `${resolutionRate}%`}
            </div>
            <div className="dash-stat-hint">Completion ratio</div>
          </div>
          <span className="dash-stat-icon teal" aria-hidden="true">
            <TrendingUp size={20} />
          </span>
        </article>
      </section>

      <AnalyticsBarCharts
        complaints={complaints}
        loading={loading}
        error={error}
      />
    </div>
  );
}
