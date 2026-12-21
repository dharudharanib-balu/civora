const STATUS_CLASS_MAP = {
  Submitted: 'status-badge status-submitted',
  Verified: 'status-badge status-verified',
  Assigned: 'status-badge status-assigned',
  'In Progress': 'status-badge status-in-progress',
  Resolved: 'status-badge status-resolved',
};

export default function StatusBadge({ status }) {
  const badgeClass = STATUS_CLASS_MAP[status] || 'status-badge status-submitted';

  return (
    <span className={badgeClass}>
      <span className="status-badge-dot" aria-hidden="true" />
      {status}
    </span>
  );
}
