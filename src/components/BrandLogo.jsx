import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BrandLogo({ className = '', to = '/' }) {
  return (
    <Link to={to} className={`brand-link ${className}`.trim()} aria-label="CIVORA Home">
      <span className="brand-mark" aria-hidden="true">
        <ShieldCheck size={20} strokeWidth={2.2} />
      </span>
      <span className="brand-text">
        <span className="brand-name">CIVORA</span>
        <span className="brand-tagline">Smart Citizen Grievance</span>
      </span>
    </Link>
  );
}
