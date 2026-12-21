import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Shield,
  UserCheck,
} from 'lucide-react';
import FormField from '../components/FormField';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../utils/api';
import { getDashboardPathForRole, USER_ROLES } from '../utils/demoAuth';
import { validateLoginForm } from '../utils/validation';

const INITIAL_FORM = {
  email: '',
  password: '',
  role: 'Citizen',
};

export default function LoginPage() {
  const location = useLocation();
  const [form, setForm] = useState(() => ({
    ...INITIAL_FORM,
    email: location.state?.email || '',
  }));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const fromPath = location.state?.from?.pathname;
  const registrationSuccess = location.state?.registrationSuccess || '';

  function updateField(name, value) {
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    setSubmitError('');

    if (touched[name]) {
      const { errors: validationErrors } = validateLoginForm(nextForm);
      setErrors((prev) => ({ ...prev, [name]: validationErrors[name] }));
    }
  }

  function handleBlur(name) {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const { errors: validationErrors } = validateLoginForm(form);
    setErrors((prev) => ({ ...prev, [name]: validationErrors[name] }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setTouched({ email: true, password: true, role: true });

    const { errors: validationErrors, isValid } = validateLoginForm(form);
    setErrors(validationErrors);

    if (!isValid) {
      setSubmitError('Please fix the highlighted fields to continue.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const authData = await loginUser({
        email: form.email,
        password: form.password,
        role: form.role,
      });

      const session = login(authData);
      const defaultTarget = getDashboardPathForRole(session.role);
      const rolePrefix = `/${session.role.toLowerCase()}`;
      const target =
        fromPath && fromPath.startsWith(rolePrefix) ? fromPath : defaultTarget;

      navigate(target, { replace: true });
    } catch (error) {
      if (error.fieldErrors) {
        setErrors((prev) => ({ ...prev, ...error.fieldErrors }));
      }
      setSubmitError(error.message || 'Unable to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSwitchAccount() {
    logout();
    setForm(INITIAL_FORM);
    setErrors({});
    setTouched({});
    setSubmitError('');
  }

  const activeRoleMeta = USER_ROLES.find((r) => r.id === form.role);

  if (user) {
    const dashboardPath = getDashboardPathForRole(user.role);

    return (
      <div>
        <div className="auth-header">
          <span className="badge badge-teal">Authenticated Session</span>
          <h1 className="auth-title" style={{ marginTop: 12 }}>
            Signed in as {user.fullName || user.displayName}
          </h1>
          <p className="auth-subtitle">
            Your active session is stored in AuthContext and localStorage.
          </p>
        </div>

        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>
            Session active for <strong>{user.role}</strong>. You can open your
            role dashboard or switch accounts.
          </span>
        </div>

        <div className="demo-session-card" style={{ marginTop: 18 }}>
          <div className="demo-session-meta">
            <span>
              <strong>Role:</strong> {user.role}
            </span>
            <span>
              <strong>Email:</strong> {user.email}
            </span>
            <span>
              <strong>User ID:</strong> #{user.id}
            </span>
            <span>
              <strong>Signed-In Time:</strong> {user.signedInAt}
            </span>
          </div>

          <div className="hero-actions" style={{ marginTop: 6 }}>
            <Link to={dashboardPath} className="btn btn-secondary">
              <LayoutDashboard size={16} aria-hidden="true" />
              Open {user.role} Dashboard
            </Link>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleSwitchAccount}
            >
              <LogOut size={16} aria-hidden="true" />
              Switch Account
            </button>
            <Link to="/" className="btn btn-primary">
              Return to Landing Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="auth-header">
        <span className="badge badge-navy">CIVORA Portal</span>
        <h1 className="auth-title" style={{ marginTop: 12 }}>
          Sign in to CIVORA
        </h1>
        <p className="auth-subtitle">
          Select your role and enter your credentials to open your portal.
        </p>
      </div>

      {registrationSuccess && !submitError && (
        <div className="alert alert-success" role="status" style={{ marginBottom: 18 }}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{registrationSuccess}</span>
        </div>
      )}

      {submitError && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>
          <AlertCircle size={18} aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="login-role" className="form-label">
            Portal Role <span aria-hidden="true">*</span>
          </label>
          <div className="input-wrapper">
            <Shield size={18} className="input-icon" aria-hidden="true" />
            <select
              id="login-role"
              name="role"
              value={form.role}
              disabled={isSubmitting}
              onChange={(e) => updateField('role', e.target.value)}
              onBlur={() => handleBlur('role')}
              className={`form-select has-icon ${errors.role ? 'is-error' : ''}`}
              aria-invalid={Boolean(errors.role)}
              aria-describedby={errors.role ? 'login-role-error' : 'login-role-hint'}
            >
              {USER_ROLES.map((roleOption) => (
                <option key={roleOption.id} value={roleOption.id}>
                  {roleOption.label}
                </option>
              ))}
            </select>
          </div>
          {errors.role ? (
            <span id="login-role-error" className="form-error" role="alert">
              {errors.role}
            </span>
          ) : (
            <span id="login-role-hint" className="form-hint">
              {activeRoleMeta?.description}
            </span>
          )}
        </div>

        <FormField
          id="login-email"
          name="email"
          type="email"
          label="Email Address"
          value={form.email}
          disabled={isSubmitting}
          onChange={(e) => updateField('email', e.target.value)}
          onBlur={() => handleBlur('email')}
          placeholder="name@civora.demo"
          error={errors.email}
          icon={Mail}
          autoComplete="email"
          required
        />

        <FormField
          id="login-password"
          name="password"
          label="Password"
          value={form.password}
          disabled={isSubmitting}
          onChange={(e) => updateField('password', e.target.value)}
          onBlur={() => handleBlur('password')}
          placeholder="Enter your password"
          error={errors.password}
          icon={Lock}
          autoComplete="current-password"
          isPasswordToggle
          required
        />

        <button
          type="submit"
          className="btn btn-primary btn-lg btn-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="spin" aria-hidden="true" />
              Signing In...
            </>
          ) : (
            <>
              <UserCheck size={18} aria-hidden="true" />
              Sign In as {form.role || 'User'}
            </>
          )}
        </button>
      </form>

      <p className="auth-footer-link">
        New citizen to CIVORA? <Link to="/register">Create an account</Link>
      </p>
    </div>
  );
}
