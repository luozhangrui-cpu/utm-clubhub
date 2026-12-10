// In-memory sample data used when no MySQL database is configured (demo mode).
// It mirrors database/seed.sql so the app behaves the same in both modes.

export const users = [
  { user_id: 1, full_name: 'Ali bin Ahmad', email: 'ali@graduate.utm.my', role: 'Student', faculty: 'MJIIT' },
  { user_id: 2, full_name: 'Siti Nur Aisyah', email: 'siti@graduate.utm.my', role: 'Committee', faculty: 'MJIIT' },
  { user_id: 3, full_name: 'Dr. Hafiz Rahman', email: 'hafiz@utm.my', role: 'Advisor', faculty: 'MJIIT' },
  { user_id: 4, full_name: 'Pn. Rohana Ismail', email: 'rohana.hep@utm.my', role: 'HEP', faculty: null },
  { user_id: 5, full_name: 'Nur Hana', email: 'hana@graduate.utm.my', role: 'Student', faculty: 'Faculty of Computing' },
  { user_id: 6, full_name: 'Lim Kai Wen', email: 'kaiwen@graduate.utm.my', role: 'Student', faculty: 'Faculty of Engineering' },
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
  // Sample clubs for the Club Directory module (UC04-UC06)
  { club_id: 2, name: 'UTM KL Robotics Club', category: 'Technology', description: 'Build and program robots for local and national competitions.', advisor_id: 3, contact_email: 'robotics.kl@graduate.utm.my', is_active: true },
  { club_id: 3, name: 'Badminton Club', category: 'Sports', description: 'Weekly training and friendly matches for all levels.', advisor_id: 3, contact_email: 'badminton.kl@graduate.utm.my', is_active: true },
  { club_id: 4, name: 'Photography Society', category: 'Arts and Culture', description: 'Photo walks, editing workshops and an annual exhibition.', advisor_id: 3, contact_email: 'photo.kl@graduate.utm.my', is_active: true },
  { club_id: 5, name: 'Chess Club', category: 'Sports', description: 'Casual and rated chess games every Friday night.', advisor_id: 3, contact_email: 'chess.kl@graduate.utm.my', is_active: false },
];

export const clubCommittee = [{ club_id: 1, user_id: 2, position: 'Secretary', term: '2026/2027' }];

// Tables owned by each module are added by that module (see routes/).
export const semesters = [
  { semester: '2026/2027-2', starts_on: '2027-03-01', ends_on: '2027-08-31' },
  { semester: '2026/2027-1', starts_on: '2026-09-01', ends_on: '2027-02-28' },
  { semester: '2025/2026-2', starts_on: '2026-03-01', ends_on: '2026-08-31' },
  { semester: '2025/2026-1', starts_on: '2025-09-01', ends_on: '2026-02-28' },
];

export const tables = {
  clubMemberships: [
    { club_id: 1, user_id: 1, joined_on: '2026-03-01' },
    { club_id: 1, user_id: 2, joined_on: '2026-03-01' },
    { club_id: 1, user_id: 5, joined_on: '2026-09-01' },
    { club_id: 1, user_id: 6, joined_on: '2026-09-01' },
  ],
  attendance: [],
};
