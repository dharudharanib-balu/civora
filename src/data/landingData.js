export const HERO_PREVIEW = {
  ticketId: 'CVR-2026-04182',
  status: 'In Progress',
  title: 'Streetlight Outage & Junction Signal Fault',
  location: 'Ward 12 · North Avenue · Assigned to Electrical Wing',
  steps: [
    {
      label: 'Grievance Logged & Geo-Tagged',
      time: '09:14 AM',
      active: true,
      icon: 'file',
    },
    {
      label: 'Auto-Routed to Ward Officer',
      time: '09:16 AM',
      active: true,
      icon: 'shield',
    },
    {
      label: 'Field Inspection Dispatched',
      time: '11:40 AM',
      active: true,
      icon: 'clock',
    },
  ],
};

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Submit Your Grievance',
    description:
      'Log in as a citizen, choose a civic category, describe the issue, and attach location details in under two minutes.',
    icon: 'filePlus',
  },
  {
    step: '02',
    title: 'Automated Department Triage',
    description:
      'CIVORA routes each report to the responsible municipal department and ward officer with a clear SLA deadline.',
    icon: 'gitBranch',
  },
  {
    step: '03',
    title: 'Live Officer Action',
    description:
      'Track every inspection note, status update, and field milestone transparently in real time without follow-up visits.',
    icon: 'clipboardCheck',
  },
  {
    step: '04',
    title: 'Verified Resolution',
    description:
      'Review resolution proof, rate service quality, or trigger an automatic escalation if an issue remains unresolved.',
    icon: 'checkCircle',
  },
];

export const GRIEVANCE_CATEGORIES = [
  {
    title: 'Water & Sanitation',
    description:
      'Pipeline leaks, irregular water supply, drainage blockages, and sewer maintenance.',
    sla: '24–48 hr SLA',
    icon: 'droplets',
  },
  {
    title: 'Roads & Infrastructure',
    description:
      'Potholes, damaged footpaths, storm drains, signage, and unsafe intersections.',
    sla: '72 hr SLA',
    icon: 'construction',
  },
  {
    title: 'Streetlights & Power',
    description:
      'Non-functional streetlamps, exposed wiring, and neighborhood transformer faults.',
    sla: '24 hr SLA',
    icon: 'lightbulb',
  },
  {
    title: 'Waste & Public Health',
    description:
      'Missed garbage collection, illegal dumping, and vector-control sanitation requests.',
    sla: '24 hr SLA',
    icon: 'trash',
  },
  {
    title: 'Public Safety & Parks',
    description:
      'Park upkeep, broken public benches, encroachment alerts, and neighborhood safety.',
    sla: '48 hr SLA',
    icon: 'shieldAlert',
  },
  {
    title: 'Civic & Digital Services',
    description:
      'Property tax records, certificates, municipal billing queries, and permit delays.',
    sla: '72 hr SLA',
    icon: 'building',
  },
];

export const PLATFORM_FEATURES = [
  {
    title: 'Transparent Live Tracking',
    description:
      'Every grievance receives a unique tracking ID with timestamped handoffs from submission to closure.',
    icon: 'radar',
  },
  {
    title: 'SLA Escalation Guard',
    description:
      'Built-in service timers automatically alert senior administrators if a ticket approaches its deadline.',
    icon: 'timer',
  },
  {
    title: 'Role-Based Workspaces',
    description:
      'Dedicated portals for Citizens, Field Officers, and Municipal Admins keep responsibilities clear.',
    icon: 'users',
  },
  {
    title: 'Evidence & Audit Trail',
    description:
      'Before-and-after inspection logs ensure accountability across departments and contractors.',
    icon: 'fileCheck',
  },
  {
    title: 'Ward-Level Analytics',
    description:
      'Spot recurring civic bottlenecks by locality and category to prioritize preventive maintenance.',
    icon: 'barChart',
  },
  {
    title: 'Accessible Civic Design',
    description:
      'Clean, mobile-friendly interface built for quick reporting across desktop and smartphone browsers.',
    icon: 'smartphone',
  },
];

export const DEMO_STATS = [
  {
    value: '18,420+',
    label: 'Grievances Resolved',
    detail: 'Across 24 municipal wards (demo)',
    icon: 'checkBadge',
  },
  {
    value: '94.6%',
    label: 'On-Time SLA Rate',
    detail: 'Verified within target window (demo)',
    icon: 'trendingUp',
  },
  {
    value: '36 hrs',
    label: 'Median Resolution',
    detail: 'From intake to citizen sign-off (demo)',
    icon: 'clock',
  },
  {
    value: '42',
    label: 'Active Departments',
    detail: 'Connected officer & admin desks (demo)',
    icon: 'building',
  },
];

export const FOOTER_QUICK_LINKS = [
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Categories', href: '/#categories' },
  { label: 'Features', href: '/#features' },
  { label: 'Demo Stats', href: '/#stats' },
];

export const FOOTER_PORTAL_LINKS = [
  { label: 'Citizen & Staff Login', to: '/login' },
  { label: 'Create Citizen Account', to: '/register' },
];
