import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function FormField({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  hint,
  icon: Icon,
  autoComplete,
  required = false,
  isPasswordToggle = false,
  disabled = false,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const inputType = isPasswordToggle ? (showPassword ? 'text' : 'password') : type;

  const inputClasses = [
    'form-input',
    Icon ? 'has-icon' : '',
    isPasswordToggle ? 'has-action' : '',
    error ? 'is-error' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="form-group">
      <label htmlFor={id} className="form-label">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>

      <div className="input-wrapper">
        {Icon && <Icon size={18} className="input-icon" aria-hidden="true" />}

        <input
          id={id}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          className={inputClasses}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : hint ? `${id}-hint` : undefined
          }
        />

        {isPasswordToggle && (
          <button
            type="button"
            className="input-action-btn"
            disabled={disabled}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>

      {error ? (
        <span id={`${id}-error`} className="form-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span id={`${id}-hint`} className="form-hint">
          {hint}
        </span>
      ) : null}
    </div>
  );
}
