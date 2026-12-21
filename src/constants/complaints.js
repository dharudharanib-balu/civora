export const COMPLAINT_CATEGORIES = [
  'Road Damage',
  'Streetlight Failure',
  'Water Leakage',
  'Garbage Problem',
  'Drainage Issue',
  'Other',
];

export const COMPLAINT_STATUSES = [
  'Submitted',
  'Verified',
  'Assigned',
  'In Progress',
  'Resolved',
];

export const ASSIGNABLE_DEPARTMENTS = [
  'Roads',
  'Electricity',
  'Water Supply',
  'Sanitation',
  'Drainage',
];

export const CATEGORY_DEPARTMENT_MAP = {
  'Road Damage': 'Roads',
  'Streetlight Failure': 'Electricity',
  'Water Leakage': 'Water Supply',
  'Garbage Problem': 'Sanitation',
  'Drainage Issue': 'Drainage',
  Other: 'Roads',
};
