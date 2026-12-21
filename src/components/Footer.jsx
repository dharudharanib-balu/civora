import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { FOOTER_PORTAL_LINKS, FOOTER_QUICK_LINKS } from '../data/landingData';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <BrandLogo />
            <p className="footer-description">
              CIVORA is a Smart Citizen Grievance System connecting residents,
              field officers, and municipal administrators around accountable,
              timely public service delivery.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Platform</h3>
            <ul className="footer-list">
              {FOOTER_QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.href} className="footer-link">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Portals</h3>
            <ul className="footer-list">
              {FOOTER_PORTAL_LINKS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="footer-link">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Civic Desk (Demo)</h3>
            <ul className="footer-list">
              <li className="footer-contact-item">
                <Phone size={16} aria-hidden="true" />
                <span>1800-CIVORA-01 (Demo Helpline)</span>
              </li>
              <li className="footer-contact-item">
                <Mail size={16} aria-hidden="true" />
                <span>support@civora.demo</span>
              </li>
              <li className="footer-contact-item">
                <MapPin size={16} aria-hidden="true" />
                <span>Demo Civic Center, Sector 4 (Simulated)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {year} CIVORA Smart Citizen Grievance System. Frontend Demo Only —
            not affiliated with any government agency.
          </span>
          <span>Your Voice. Our Responsibility.</span>
        </div>
      </div>
    </footer>
  );
}
