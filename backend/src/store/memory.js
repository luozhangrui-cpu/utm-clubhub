// In-memory sample data used when no MySQL database is configured (demo mode).
// It mirrors database/seed.sql so the app behaves the same in both modes.

export const users = [
  { user_id: 1, full_name: 'Ali bin Ahmad', email: 'ali@graduate.utm.my', role: 'Student', faculty: 'MJIIT', phone: '012-3456789', bio: 'Final-year SE student at MJIIT.', interests: 'AI, Web Dev, Badminton' },
  { user_id: 2, full_name: 'Siti Nur Aisyah', email: 'siti@graduate.utm.my', role: 'Committee', faculty: 'MJIIT', phone: '013-9876543', bio: 'Secretary of SOF-EA UTM KL.', interests: 'Software Engineering, Community' },
  { user_id: 3, full_name: 'Dr. Hafiz Rahman', email: 'hafiz@utm.my', role: 'Advisor', faculty: 'MJIIT', phone: '019-2233445', bio: 'Club Advisor for MJIIT student societies.', interests: 'Mentoring, Research' },
  { user_id: 4, full_name: 'Pn. Rohana Ismail', email: 'rohana.hep@utm.my', role: 'HEP', faculty: null, phone: '03-26154000', bio: 'Student Affairs (HEP) Officer, UTM KL.', interests: 'Student Governance' },
  { user_id: 5, full_name: 'Nur Hana', email: 'hana@graduate.utm.my', role: 'Student', faculty: 'Faculty of Computing', phone: '011-5566778', bio: 'Computing undergrad passionate about data.', interests: 'Data Science, Photography' },
  { user_id: 6, full_name: 'Lim Kai Wen', email: 'kaiwen@graduate.utm.my', role: 'Student', faculty: 'Faculty of Engineering', phone: '016-8899001', bio: 'Robotics and embedded systems enthusiast.', interests: 'Robotics, Chess' },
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
  publishedEvents: [
    { event_id: 3, proposal_id: 3, club_id: 1, title: 'SOF-EA Python Workshop', description: 'Hands-on Python workshop for beginners.', event_date: '2026-06-10', start_time: '14:00', end_time: '16:00', venue: 'UTM KL', category: 'Workshop', max_participants: 20, registration_deadline: '2026-06-09', published_by: 2, published_at: '2026-06-01T08:00:00.000Z' },
    { event_id: 4, proposal_id: 4, club_id: 1, title: 'Tech Talk: Building for the Web', description: 'Modern full-stack web engineering session.', event_date: '2026-11-14', start_time: '14:00', end_time: '16:00', venue: 'UTM KL', category: 'Tech Talk', max_participants: 5, registration_deadline: '2026-11-13', published_by: 2, published_at: '2026-11-01T08:00:00.000Z' },
  ],
  eventRegistrations: [
    { registration_id: 1, event_id: 3, user_id: 1, status: 'Registered', registered_at: '2026-06-02T10:00:00.000Z' },
    { registration_id: 2, event_id: 3, user_id: 2, status: 'Registered', registered_at: '2026-06-02T10:05:00.000Z' },
    { registration_id: 3, event_id: 3, user_id: 5, status: 'Registered', registered_at: '2026-06-03T11:00:00.000Z' },
    { registration_id: 4, event_id: 4, user_id: 1, status: 'Registered', registered_at: '2026-11-02T09:00:00.000Z' },
    { registration_id: 5, event_id: 4, user_id: 2, status: 'Registered', registered_at: '2026-11-02T09:10:00.000Z' },
    { registration_id: 6, event_id: 4, user_id: 5, status: 'Registered', registered_at: '2026-11-03T12:00:00.000Z' },
    { registration_id: 7, event_id: 4, user_id: 6, status: 'Registered', registered_at: '2026-11-04T14:00:00.000Z' },
  ],
  meritRecords: [
    { merit_id: 1, event_id: 3, user_id: 1, points: 5, role_type: 'Participant', awarded_by: 2, awarded_at: '2026-06-11T09:00:00.000Z' },
    { merit_id: 2, event_id: 3, user_id: 2, points: 8, role_type: 'Committee', awarded_by: 3, awarded_at: '2026-06-11T09:05:00.000Z' },
  ],
  membershipApplications: [
    { application_id: 1, club_id: 2, user_id: 1, reason: 'Interested in autonomous robotics competitions.', status: 'Pending', applied_at: '2026-12-18T10:00:00.000Z', reviewed_by: null },
  ],
  announcements: [
    { announcement_id: 1, club_id: 1, posted_by: 2, title: 'SOF-EA AGM & Committee Recruitment', body: 'Join us next Friday at MJIIT Dewan Seminar for our annual general meeting.', created_at: '2026-12-15T09:00:00.000Z' },
  ],
  userNotifications: [
    { notification_id: 1, user_id: 1, message: '[SOF-EA] SOF-EA AGM & Committee Recruitment', is_read: false, created_at: '2026-12-15T09:00:00.000Z' },
  ],
};
