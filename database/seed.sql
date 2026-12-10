-- Sample data for development and demos
-- Run after schema.sql: mysql -u root -p utm_clubhub < database/seed.sql
-- password_hash is a placeholder: the Authentication module will replace it with real bcrypt hashes.

USE utm_clubhub;

INSERT INTO users (user_id, full_name, email, password_hash, role, faculty) VALUES
  (1, 'Ali bin Ahmad',      'ali@graduate.utm.my',  'set-by-auth-module', 'Student',   'MJIIT'),
  (2, 'Siti Nur Aisyah',    'siti@graduate.utm.my', 'set-by-auth-module', 'Committee', 'MJIIT'),
  (3, 'Dr. Hafiz Rahman',   'hafiz@utm.my',         'set-by-auth-module', 'Advisor',   'MJIIT'),
  (4, 'Pn. Rohana Ismail',  'rohana.hep@utm.my',    'set-by-auth-module', 'HEP',       NULL);

INSERT INTO clubs (club_id, name, category, description, advisor_id, contact_email) VALUES
  (1, 'SOF-EA', 'Faculty society', 'Society for Software Engineering students at MJIIT, UTM KL.', 3, 'sofea@graduate.utm.my');

INSERT INTO club_committee (club_id, user_id, position, term) VALUES
  (1, 2, 'Secretary', '2026/2027');
INSERT INTO academic_semesters (semester, starts_on, ends_on) VALUES
  ('2025/2026-1', '2025-09-01', '2026-02-28'),
  ('2025/2026-2', '2026-03-01', '2026-08-31'),
  ('2026/2027-1', '2026-09-01', '2027-02-28'),
  ('2026/2027-2', '2027-03-01', '2027-08-31');

INSERT INTO users (user_id, full_name, email, password_hash, role, faculty) VALUES
  (5, 'Nur Hana', 'hana@graduate.utm.my', 'set-by-auth-module', 'Student', 'Faculty of Computing'),
  (6, 'Lim Kai Wen', 'kaiwen@graduate.utm.my', 'set-by-auth-module', 'Student', 'Faculty of Engineering');

INSERT INTO club_memberships (club_id, user_id, joined_on) VALUES
  (1, 1, '2026-03-01'), (1, 2, '2026-03-01'), (1, 5, '2026-09-01'), (1, 6, '2026-09-01');

INSERT INTO event_proposals (club_id, submitted_by, title, description, event_date, start_time, end_time,
  venue, expected_participants, status) VALUES
  (1, 2, 'SOF-EA Python Workshop', 'Sprint 1 dashboard sample event.', '2026-06-10', '14:00', '16:00', 'UTM KL', 20, 'Approved');
SET @python_workshop = LAST_INSERT_ID();

INSERT INTO event_proposals (club_id, submitted_by, title, description, event_date, start_time, end_time,
  venue, expected_participants, status) VALUES
  (1, 2, 'Tech Talk: Building for the Web', 'Sprint 1 dashboard sample event.', '2026-11-14', '14:00', '16:00', 'UTM KL', 20, 'Approved');
SET @tech_talk = LAST_INSERT_ID();

INSERT INTO event_proposals (club_id, submitted_by, title, description, event_date, start_time, end_time,
  venue, expected_participants, status) VALUES
  (1, 2, 'SOF-EA Design Clinic', 'Sprint 1 dashboard sample event.', '2026-11-21', '14:00', '16:00', 'UTM KL', 20, 'Approved');

INSERT INTO attendance (event_id, user_id, checkin_time) VALUES
  (@python_workshop, 1, '2026-06-10 14:05:00'),
  (@python_workshop, 2, '2026-06-10 14:06:00'),
  (@tech_talk, 1, '2026-11-14 14:05:00'),
  (@tech_talk, 2, '2026-11-14 14:06:00'),
  (@tech_talk, 5, '2026-11-14 14:07:00'),
  (@tech_talk, 6, '2026-11-14 14:08:00');

-- Sample clubs for the Club Directory module (UC04-UC06)
INSERT INTO clubs (club_id, name, category, description, advisor_id, contact_email, is_active) VALUES
  (2, 'UTM KL Robotics Club', 'Technology', 'Build and program robots for local and national competitions.', 3, 'robotics.kl@graduate.utm.my', TRUE),
  (3, 'Badminton Club', 'Sports', 'Weekly training and friendly matches for all levels.', 3, 'badminton.kl@graduate.utm.my', TRUE),
  (4, 'Photography Society', 'Arts and Culture', 'Photo walks, editing workshops and an annual exhibition.', 3, 'photo.kl@graduate.utm.my', TRUE),
  (5, 'Chess Club', 'Sports', 'Casual and rated chess games every Friday night.', 3, 'chess.kl@graduate.utm.my', FALSE);
