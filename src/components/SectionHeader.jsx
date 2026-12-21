export default function SectionHeader({ badge, title, subtitle }) {
  return (
    <div className="section-header">
      {badge && <span className="badge badge-teal">{badge}</span>}
      <h2 className="section-title">{title}</h2>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </div>
  );
}
