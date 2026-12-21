import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container not-found-wrap">
      <div className="card not-found-card">
        <div className="not-found-code">404</div>
        <h1 className="not-found-title">Page Not Found</h1>
        <p className="not-found-copy">
          The requested CIVORA route does not exist or has moved.
        </p>
        <div className="not-found-actions">
          <Link to="/" className="btn btn-primary">
            Go to Home
          </Link>
          <Link to="/login" className="btn btn-outline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
