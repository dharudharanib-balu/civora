export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '');

export async function apiRequest(path, options = {}) {
  const { headers, body, ...rest } = options;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const config = {
    ...rest,
    headers: isFormData
      ? { ...headers }
      : {
          'Content-Type': 'application/json',
          ...headers,
        },
  };

  if (body !== undefined) {
    config.body = isFormData || typeof body === 'string' ? body : JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, config);
  } catch {
    throw new Error(
      `Unable to reach the CIVORA backend at ${API_BASE_URL}. Please ensure the backend server is running.`
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const errorMessage =
      data?.message ||
      data?.error ||
      `Request failed with status ${response.status}.`;
    const error = new Error(errorMessage);
    error.status = response.status;
    error.fieldErrors = data?.fieldErrors || null;
    throw error;
  }

  return data;
}

export function loginUser({ email, password, role }) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: {
      email: String(email || '').trim(),
      password,
      role: String(role || '').trim().toUpperCase(),
    },
  });
}

export function registerUser({
  fullName,
  email,
  mobile,
  password,
  confirmPassword,
  address,
}) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: {
      fullName: String(fullName || '').trim(),
      email: String(email || '').trim(),
      mobile: String(mobile || '').trim(),
      password,
      confirmPassword,
      address: String(address || '').trim(),
    },
  });
}

export function createComplaint({
  userId,
  title,
  description,
  category,
  location,
  imageFile = null,
}) {
  const trimmedTitle = String(title || '').trim();
  const trimmedDescription = String(description || '').trim();
  const trimmedCategory = String(category || '').trim();
  const trimmedLocation = String(location || '').trim();

  if (imageFile) {
    const formData = new FormData();
    formData.append('userId', String(userId));
    formData.append('title', trimmedTitle);
    formData.append('description', trimmedDescription);
    formData.append('category', trimmedCategory);
    formData.append('location', trimmedLocation);
    formData.append('image', imageFile);

    return apiRequest('/api/complaints', {
      method: 'POST',
      body: formData,
    });
  }

  return apiRequest('/api/complaints', {
    method: 'POST',
    body: {
      userId,
      title: trimmedTitle,
      description: trimmedDescription,
      category: trimmedCategory,
      location: trimmedLocation,
    },
  });
}

export function classifyComplaint(description) {
  return apiRequest('/api/ai/classify', {
    method: 'POST',
    body: {
      description: String(description || '').trim(),
    },
  });
}

export function getComplaints(params = {}) {
  const query = new URLSearchParams();
  if (params.userId != null && params.userId !== '') {
    query.set('userId', String(params.userId));
  }
  if (params.search && String(params.search).trim()) {
    query.set('search', String(params.search).trim());
  }
  if (params.category && params.category !== 'All') {
    query.set('category', params.category);
  }
  if (params.status && params.status !== 'All') {
    query.set('status', params.status);
  }
  const qs = query.toString();
  return apiRequest(`/api/complaints${qs ? `?${qs}` : ''}`);
}

export function getComplaintsByUserId(userId, params = {}) {
  return getComplaints({ ...params, userId });
}

export function getComplaintById(id) {
  return apiRequest(`/api/complaints/${encodeURIComponent(String(id || '').trim())}`);
}

export function verifyComplaint(id, remarks = '') {
  const trimmedRemarks = String(remarks || '').trim();
  return apiRequest(
    `/api/complaints/${encodeURIComponent(String(id || '').trim())}/verify`,
    {
      method: 'PUT',
      body: trimmedRemarks ? { remarks: trimmedRemarks } : {},
    }
  );
}

export function assignComplaint(id, { department, remarks = '' } = {}) {
  const trimmedRemarks = String(remarks || '').trim();
  return apiRequest(
    `/api/complaints/${encodeURIComponent(String(id || '').trim())}/assign`,
    {
      method: 'PUT',
      body: {
        department: String(department || '').trim(),
        ...(trimmedRemarks ? { remarks: trimmedRemarks } : {}),
      },
    }
  );
}

export function updateComplaintStatus(id, { status, remarks = '' } = {}) {
  const trimmedRemarks = String(remarks || '').trim();
  return apiRequest(
    `/api/complaints/${encodeURIComponent(String(id || '').trim())}/status`,
    {
      method: 'PUT',
      body: {
        status: String(status || '').trim(),
        ...(trimmedRemarks ? { remarks: trimmedRemarks } : {}),
      },
    }
  );
}

export function getComplaintImageUrl(imagePath) {
  if (!imagePath) return '';
  if (
    imagePath.startsWith('http://') ||
    imagePath.startsWith('https://') ||
    imagePath.startsWith('data:')
  ) {
    return imagePath;
  }
  const normalizedPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

export function formatComplaintDate(isoDateTime) {
  if (!isoDateTime) return '—';
  const parsed = new Date(isoDateTime);
  if (Number.isNaN(parsed.getTime())) {
    return String(isoDateTime).slice(0, 10);
  }
  return String(isoDateTime).slice(0, 10);
}

export function formatComplaintTimestamp(isoDateTime) {
  if (!isoDateTime) return 'Pending';
  const parsed = new Date(isoDateTime);
  if (Number.isNaN(parsed.getTime())) {
    return String(isoDateTime);
  }
  const datePart = String(isoDateTime).slice(0, 10);
  const timePart = parsed.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart} · ${timePart}`;
}
