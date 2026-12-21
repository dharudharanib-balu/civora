import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock3, ShieldCheck } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

export default function AuthLayout() {
  return (
    <div className="auth-shell">
      <header className="auth-topbar">
        <BrandLogo />
        <Link to="/" className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Home
        </Link>
      </header>

      <main className="auth-main">
        <div className="auth-grid">
          <aside className="auth-aside" aria-label="CIVORA portal highlights">
            <div>
              <span className="auth-aside-badge">
                <ShieldCheck size={14} aria-hidden="true" />
                CIVORA Demo Portal
              </span>
              <h2 className="auth-aside-title">Your Voice. Our Responsibility.</h2>
              <p className="auth-aside-copy">
                Unified access for citizens, field officers, and municipal
                administrators to resolve public issues with full transparency.
              </p>
            </div>

            <div className="auth-aside-points">
              <div className="auth-aside-point">
                <span className="auth-aside-point-icon" aria-hidden="true">
                  <CheckCircle2 size={16} />
                </span>
                <span>Real-time grievance tracking with timestamped milestones.</span>
              </div>
              <div className="auth-aside-point">
                <span className="auth-aside-point-icon" aria-hidden="true">
                  <Clock3 size={16} />
                </span>
                <span>Automated SLA timers & escalations across 42 departments.</span>
              </div>
              <div className="auth-aside-point">
                <span className="auth-aside-point-icon" aria-hidden="true">
                  <ShieldCheck size={16} />
                </span>
                <span>Role-separated workflows for Citizens, Officers, and Admins.</span>
              </div>
            </div>
          </aside>

          <section className="auth-panel">
            <Outlet />
          </section>
        </div>
      </main>
    </div>
  );
}
