// In-memory sample data used when no MySQL database is configured (demo mode).
// It mirrors database/seed.sql so the app behaves the same in both modes.

export const users = [
  { user_id: 1, full_name: 'Ali bin Ahmad', email: 'ali@graduate.utm.my', role: 'Student', faculty: 'MJIIT' },
  { user_id: 2, full_name: 'Siti Nur Aisyah', email: 'siti@graduate.utm.my', role: 'Committee', faculty: 'MJIIT' },
  { user_id: 3, full_name: 'Dr. Hafiz Rahman', email: 'hafiz@utm.my', role: 'Advisor', faculty: 'MJIIT' },
  { user_id: 4, full_name: 'Pn. Rohana Ismail', email: 'rohana.hep@utm.my', role: 'HEP', faculty: null },
];

export const clubs = [
  {
    club_id: 1,
    name: 'SOF-EA',
    category: 'Faculty society',
    description: 'Society for Software Engineering students at MJIIT, UTM KL.',
    advisor_id: 3,
    contact_email: 'sofea@graduate.utm.my',
    is_active: true,
  },
];

export const clubCommittee = [{ club_id: 1, user_id: 2, position: 'Secretary', term: '2026/2027' }];

// Tables owned by each module are added by that module (see routes/).
export const tables = {};
