import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Construction,
  Droplets,
  FileCheck2,
  FilePlus2,
  FileText,
  GitBranch,
  Lightbulb,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Timer,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import {
  DEMO_STATS,
  GRIEVANCE_CATEGORIES,
  HERO_PREVIEW,
  HOW_IT_WORKS_STEPS,
  PLATFORM_FEATURES,
} from '../data/landingData';

const ICON_MAP = {
  file: FileText,
  shield: ShieldCheck,
  clock: Clock,
  filePlus: FilePlus2,
  gitBranch: GitBranch,
  clipboardCheck: ClipboardCheck,
  checkCircle: CheckCircle2,
  droplets: Droplets,
  construction: Construction,
  lightbulb: Lightbulb,
  trash: Trash2,
  shieldAlert: ShieldAlert,
  building: Building2,
  radar: Radar,
  timer: Timer,
  users: Users,
  fileCheck: FileCheck2,
  barChart: BarChart3,
  smartphone: Smartphone,
  checkBadge: Award,
  trendingUp: TrendingUp,
};

export default function LandingPage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const targetId = hash.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }, [hash]);

  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="badge badge-teal">
              <ShieldCheck size={15} aria-hidden="true" />
              CIVORA · Smart Citizen Grievance System
            </span>

            <h1 className="hero-title">
              Your Voice.{' '}
              <span className="hero-title-accent">Our Responsibility.</span>
            </h1>

            <p className="hero-subtitle">
              Report civic issues in seconds, monitor department action in real
              time, and hold municipal services accountable with transparent SLA
              tracking from intake to verified closure.
            </p>

            <div className="hero-actions">
              <Link to="/register" className="btn btn-secondary btn-lg">
                Register as Citizen
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/login" className="btn btn-outline btn-lg">
                Sign In to Portal
              </Link>
            </div>

            <div className="hero-trust-row">
              <span className="hero-trust-item">
                <CheckCircle2 size={16} aria-hidden="true" />
                24/7 Digital Intake
              </span>
              <span className="hero-trust-item">
                <CheckCircle2 size={16} aria-hidden="true" />
                SLA-Backed Escalation
              </span>
              <span className="hero-trust-item">
                <CheckCircle2 size={16} aria-hidden="true" />
                Citizen · Officer · Admin Roles
              </span>
            </div>
          </div>

          <div className="hero-preview-card" aria-label="Sample demo grievance tracking card">
            <div className="hero-preview-top">
              <span className="hero-preview-id">{HERO_PREVIEW.ticketId} · DEMO</span>
              <span className="status-pill">
                <span className="status-dot" aria-hidden="true" />
                {HERO_PREVIEW.status}
              </span>
            </div>

            <h2 className="hero-preview-title">{HERO_PREVIEW.title}</h2>
            <p className="hero-preview-meta">{HERO_PREVIEW.location}</p>

            <div className="hero-timeline">
              {HERO_PREVIEW.steps.map((step) => {
                const StepIcon = ICON_MAP[step.icon] || CheckCircle2;
                return (
                  <div key={step.label} className="hero-timeline-step">
                    <div className="hero-timeline-left">
                      <span
                        className={`hero-timeline-icon ${
                          step.active ? 'is-active' : ''
                        }`}
                        aria-hidden="true"
                      >
                        <StepIcon size={15} />
                      </span>
                      <span>{step.label}</span>
                    </div>
                    <span className="hero-timeline-time">{step.time}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Demo Stats Section */}
      <section id="stats" className="stats-section">
        <div className="container">
          <div className="stats-header">
            <div>
              <h2 className="stats-title">Civic Accountability at a Glance</h2>
              <p className="stats-note">
                Illustrative demonstration metrics showing CIVORA SLA performance.
              </p>
            </div>
            <span className="badge badge-navy">Demo Metrics</span>
          </div>

          <div className="stats-grid">
            {DEMO_STATS.map((stat) => {
              const StatIcon = ICON_MAP[stat.icon] || Award;
              return (
                <article key={stat.label} className="stat-card">
                  <div className="stat-icon" aria-hidden="true">
                    <StatIcon size={20} />
                  </div>
                  <div className="stat-value">{stat.value}</div>
                  <div className="stat-label">{stat.label}</div>
                  <p className="stat-detail">{stat.detail}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="section">
        <div className="container">
          <SectionHeader
            badge="How It Works"
            title="From Report to Resolution in Four Clear Steps"
            subtitle="Every grievance follows a structured, auditable lifecycle so nothing gets lost between departments."
          />

          <div className="steps-grid">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = ICON_MAP[item.icon] || FilePlus2;
              return (
                <article key={item.step} className="card card-hover step-card">
                  <div className="step-top">
                    <span className="step-icon" aria-hidden="true">
                      <Icon size={22} />
                    </span>
                    <span className="step-number">Step {item.step}</span>
                  </div>
                  <h3 className="step-title">{item.title}</h3>
                  <p className="step-desc">{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="section categories-section">
        <div className="container">
          <SectionHeader
            badge="Grievance Categories"
            title="Focused Coverage Across Core Civic Services"
            subtitle="Each category maps directly to specialized municipal wings with predefined response SLAs."
          />

          <div className="categories-grid">
            {GRIEVANCE_CATEGORIES.map((category) => {
              const Icon = ICON_MAP[category.icon] || Building2;
              return (
                <article
                  key={category.title}
                  className="card card-hover category-card"
                >
                  <span className="category-icon" aria-hidden="true">
                    <Icon size={22} />
                  </span>
                  <div>
                    <h3 className="category-title">{category.title}</h3>
                    <p className="category-desc">{category.description}</p>
                    <span className="category-sla">{category.sla}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="section">
        <div className="container">
          <SectionHeader
            badge="Platform Features"
            title="Built for Citizens, Field Officers, and Administrators"
            subtitle="Modern civic infrastructure designed for clarity, responsiveness, and measurable public trust."
          />

          <div className="features-grid">
            {PLATFORM_FEATURES.map((feature) => {
              const Icon = ICON_MAP[feature.icon] || Radar;
              return (
                <article
                  key={feature.title}
                  className="card card-hover feature-card"
                >
                  <span className="feature-icon" aria-hidden="true">
                    <Icon size={22} />
                  </span>
                  <h3 className="feature-title">{feature.title}</h3>
                  <p className="feature-desc">{feature.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div>
              <h2 className="cta-title">Ready to Access the CIVORA Portal?</h2>
              <p className="cta-subtitle">
                Create a citizen account in seconds or explore the role-based
                demo login for Citizens, Officers, and Admins.
              </p>
            </div>
            <div className="cta-actions">
              <Link to="/register" className="btn btn-cta-light btn-lg">
                Create Account
              </Link>
              <Link to="/login" className="btn btn-cta-outline btn-lg">
                Demo Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
