import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDashboardPathForRole } from '../utils/demoAuth';
import BrandLogo from './BrandLogo';

const NAV_SECTIONS = [
  { label: 'How It Works', sectionId: 'how-it-works' },
  { label: 'Categories', sectionId: 'categories' },
  { label: 'Features', sectionId: 'features' },
  { label: 'Stats', sectionId: 'stats' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  function handleSectionClick(event, sectionId) {
    event.preventDefault();
    setMenuOpen(false);

    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }

    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function handleLogout() {
    setMenuOpen(false);
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <BrandLogo />

        <nav className="nav-links" aria-label="Primary navigation">
          {NAV_SECTIONS.map((item) => (
            <a
              key={item.sectionId}
              href={`/#${item.sectionId}`}
              className="nav-link"
              onClick={(e) => handleSectionClick(e, item.sectionId)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link
                to={getDashboardPathForRole(user?.role)}
                className="btn btn-secondary btn-sm"
              >
                <LayoutDashboard size={15} aria-hidden="true" />
                {user?.role} Dashboard
              </Link>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                <LogOut size={15} aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-secondary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="nav-toggle"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div className={`mobile-menu ${menuOpen ? 'is-open' : ''}`}>
        {NAV_SECTIONS.map((item) => (
          <a
            key={item.sectionId}
            href={`/#${item.sectionId}`}
            className="nav-link"
            onClick={(e) => handleSectionClick(e, item.sectionId)}
          >
            {item.label}
          </a>
        ))}
        <div className="mobile-menu-actions">
          {isAuthenticated ? (
            <>
              <Link
                to={getDashboardPathForRole(user?.role)}
                className="btn btn-secondary btn-sm"
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </Link>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="btn btn-outline btn-sm"
                onClick={() => setMenuOpen(false)}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="btn btn-secondary btn-sm"
                onClick={() => setMenuOpen(false)}
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
