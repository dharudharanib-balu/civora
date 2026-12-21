import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
  UserPlus,
} from 'lucide-react';
import FormField from '../components/FormField';
import { registerUser } from '../utils/api';
import { validateRegisterForm } from '../utils/validation';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  ward: '',
  password: '',
  confirmPassword: '',
  acceptTerms: false,
};

const WARD_OPTIONS = [
  'Ward 01 — Central Market',
  'Ward 04 — Civic Sector',
  'Ward 08 — Lakeview',
  'Ward 12 — North Avenue',
  'Ward 16 — East Industrial',
  'Ward 21 — South Enclave',
];

export default function RegisterPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  function updateField(name, value) {
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    setSubmitError('');

    if (touched[name] || (name === 'password' && touched.confirmPassword)) {
      const { errors: validationErrors } = validateRegisterForm(nextForm);
      setErrors((prev) => ({
        ...prev,
        [name]: validationErrors[name],
        ...(name === 'password' && touched.confirmPassword
          ? { confirmPassword: validationErrors.confirmPassword }
          : {}),
      }));
    }
  }

  function handleBlur(name) {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const { errors: validationErrors } = validateRegisterForm(form);
    setErrors((prev) => ({ ...prev, [name]: validationErrors[name] }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setTouched({
      fullName: true,
      email: true,
      phone: true,
      ward: true,
      password: true,
      confirmPassword: true,
      acceptTerms: true,
    });

    const { errors: validationErrors, isValid } = validateRegisterForm(form);
    setErrors(validationErrors);

    if (!isValid) {
      setSubmitError('Please review the highlighted fields before submitting.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const response = await registerUser({
        fullName: form.fullName,
        email: form.email,
        mobile: form.phone.replace(/\D/g, ''),
        password: form.password,
        confirmPassword: form.confirmPassword,
        address: form.ward,
      });

      navigate('/login', {
        replace: true,
        state: {
          registrationSuccess:
            response?.message || 'Citizen registration successful. Please sign in.',
          email: response?.email || form.email.trim().toLowerCase(),
        },
      });
    } catch (error) {
      if (error.fieldErrors) {
        const mappedErrors = {};
        if (error.fieldErrors.fullName) mappedErrors.fullName = error.fieldErrors.fullName;
        if (error.fieldErrors.email) mappedErrors.email = error.fieldErrors.email;
        if (error.fieldErrors.mobile) mappedErrors.phone = error.fieldErrors.mobile;
        if (error.fieldErrors.address) mappedErrors.ward = error.fieldErrors.address;
        if (error.fieldErrors.password) mappedErrors.password = error.fieldErrors.password;
        if (error.fieldErrors.confirmPassword) {
          mappedErrors.confirmPassword = error.fieldErrors.confirmPassword;
        }
        setErrors((prev) => ({ ...prev, ...mappedErrors }));
      }
      setSubmitError(
        error.message || 'Unable to create your account. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <div className="auth-header">
        <span className="badge badge-teal">Citizen Registration</span>
        <h1 className="auth-title" style={{ marginTop: 12 }}>
          Create Your CIVORA Account
        </h1>
        <p className="auth-subtitle">
          Register as a citizen to submit grievances and track municipal updates.
        </p>
      </div>

      {submitError && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>
          <AlertCircle size={18} aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <FormField
          id="reg-fullname"
          name="fullName"
          label="Full Name"
          value={form.fullName}
          disabled={isSubmitting}
          onChange={(e) => updateField('fullName', e.target.value)}
          onBlur={() => handleBlur('fullName')}
          placeholder="Enter your full name"
          error={errors.fullName}
          icon={User}
          autoComplete="name"
          required
        />

        <div className="form-row-2">
          <FormField
            id="reg-email"
            name="email"
            type="email"
            label="Email Address"
            value={form.email}
            disabled={isSubmitting}
            onChange={(e) => updateField('email', e.target.value)}
            onBlur={() => handleBlur('email')}
            placeholder="you@example.com"
            error={errors.email}
            icon={Mail}
            autoComplete="email"
            required
          />

          <FormField
            id="reg-phone"
            name="phone"
            type="tel"
            label="Mobile Number"
            value={form.phone}
            disabled={isSubmitting}
            onChange={(e) => updateField('phone', e.target.value)}
            onBlur={() => handleBlur('phone')}
            placeholder="10-digit number"
            error={errors.phone}
            icon={Phone}
            autoComplete="tel"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="reg-ward" className="form-label">
            Ward / Locality <span aria-hidden="true">*</span>
          </label>
          <div className="input-wrapper">
            <MapPin size={18} className="input-icon" aria-hidden="true" />
            <select
              id="reg-ward"
              name="ward"
              value={form.ward}
              disabled={isSubmitting}
              onChange={(e) => updateField('ward', e.target.value)}
              onBlur={() => handleBlur('ward')}
              className={`form-select has-icon ${errors.ward ? 'is-error' : ''}`}
              aria-invalid={Boolean(errors.ward)}
              aria-describedby={errors.ward ? 'reg-ward-error' : undefined}
            >
              <option value="">Select your municipal ward</option>
              {WARD_OPTIONS.map((wardName) => (
                <option key={wardName} value={wardName}>
                  {wardName}
                </option>
              ))}
            </select>
          </div>
          {errors.ward && (
            <span id="reg-ward-error" className="form-error" role="alert">
              {errors.ward}
            </span>
          )}
        </div>

        <div className="form-row-2">
          <FormField
            id="reg-password"
            name="password"
            label="Password"
            value={form.password}
            disabled={isSubmitting}
            onChange={(e) => updateField('password', e.target.value)}
            onBlur={() => handleBlur('password')}
            placeholder="8+ chars, letter & number"
            error={errors.password}
            hint="Min 8 chars with letters & digits."
            icon={Lock}
            autoComplete="new-password"
            isPasswordToggle
            required
          />

          <FormField
            id="reg-confirm-password"
            name="confirmPassword"
            label="Confirm Password"
            value={form.confirmPassword}
            disabled={isSubmitting}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
            onBlur={() => handleBlur('confirmPassword')}
            placeholder="Re-enter password"
            error={errors.confirmPassword}
            icon={Lock}
            autoComplete="new-password"
            isPasswordToggle
            required
          />
        </div>

        <div className="form-group">
          <label className="checkbox-row" htmlFor="reg-terms">
            <input
              id="reg-terms"
              name="acceptTerms"
              type="checkbox"
              checked={form.acceptTerms}
              disabled={isSubmitting}
              onChange={(e) => updateField('acceptTerms', e.target.checked)}
              onBlur={() => handleBlur('acceptTerms')}
            />
            <span>
              I agree to the CIVORA Citizen Charter and responsible grievance
              reporting guidelines.
            </span>
          </label>
          {errors.acceptTerms && (
            <span className="form-error" role="alert">
              {errors.acceptTerms}
            </span>
          )}
        </div>

        <button
          type="submit"
          className="btn btn-secondary btn-lg btn-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="spin" aria-hidden="true" />
              Creating Account...
            </>
          ) : (
            <>
              <UserPlus size={18} aria-hidden="true" />
              Create Citizen Account
            </>
          )}
        </button>
      </form>

      <p className="auth-footer-link">
        Already have an account? <Link to="/login">Sign in here</Link>
      </p>
    </div>
  );
}
