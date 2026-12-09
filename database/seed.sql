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
