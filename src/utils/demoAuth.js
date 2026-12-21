export const USER_ROLES = [
  {
    id: 'Citizen',
    label: 'Citizen',
    description: 'File & track civic grievances',
  },
  {
    id: 'Officer',
    label: 'Officer',
    description: 'Inspect & resolve ward tickets',
  },
  {
    id: 'Admin',
    label: 'Admin',
    description: 'Monitor SLAs & departments',
  },
];

export function normalizeRole(role) {
  switch (String(role || '').trim().toUpperCase()) {
    case 'ADMIN':
      return 'Admin';
    case 'OFFICER':
      return 'Officer';
    case 'CITIZEN':
      return 'Citizen';
    default:
      return role || 'Citizen';
  }
}

export function getDashboardPathForRole(role) {
  switch (normalizeRole(role)) {
    case 'Admin':
      return '/admin/dashboard';
    case 'Officer':
      return '/officer/dashboard';
    case 'Citizen':
    default:
      return '/citizen/dashboard';
  }
}
