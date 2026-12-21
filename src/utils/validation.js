const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS_REGEX = /^\d{10}$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim());
}

export function validateLoginForm({ email, password, role }) {
  const errors = {};
  const trimmedEmail = String(email || '').trim();

  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(trimmedEmail)) {
    errors.email = 'Enter a valid email address (e.g., name@civora.demo).';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!role) {
    errors.role = 'Please select your portal role.';
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}

export function validateRegisterForm({
  fullName,
  email,
  phone,
  ward,
  password,
  confirmPassword,
  acceptTerms,
}) {
  const errors = {};
  const trimmedName = String(fullName || '').trim();
  const trimmedEmail = String(email || '').trim();
  const digitsOnlyPhone = String(phone || '').replace(/\D/g, '');
  const trimmedWard = String(ward || '').trim();

  if (!trimmedName) {
    errors.fullName = 'Full name is required.';
  } else if (trimmedName.length < 3) {
    errors.fullName = 'Full name must be at least 3 characters.';
  }

  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!digitsOnlyPhone) {
    errors.phone = 'Mobile number is required.';
  } else if (!PHONE_DIGITS_REGEX.test(digitsOnlyPhone)) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }

  if (!trimmedWard) {
    errors.ward = 'Please select or enter your ward / locality.';
  }

  if (!password) {
    errors.password = 'Create a password.';
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Include at least one letter and one number.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!acceptTerms) {
    errors.acceptTerms = 'You must accept the citizen charter terms to continue.';
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}

export function validateComplaintForm({
  title,
  description,
  category,
  location,
  imageError,
}) {
  const errors = {};
  const trimmedTitle = String(title || '').trim();
  const trimmedDescription = String(description || '').trim();
  const trimmedLocation = String(location || '').trim();

  if (!trimmedTitle) {
    errors.title = 'Complaint title is required.';
  } else if (trimmedTitle.length < 5) {
    errors.title = 'Title must be at least 5 characters.';
  }

  if (!category) {
    errors.category = 'Please select a complaint category.';
  }

  if (!trimmedLocation) {
    errors.location = 'Location or landmark is required.';
  } else if (trimmedLocation.length < 4) {
    errors.location = 'Enter a clearer street, ward, or landmark.';
  }

  if (!trimmedDescription) {
    errors.description = 'Description is required.';
  } else if (trimmedDescription.length < 15) {
    errors.description = 'Please provide at least 15 characters describing the issue.';
  }

  if (imageError) {
    errors.image = imageError;
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}
