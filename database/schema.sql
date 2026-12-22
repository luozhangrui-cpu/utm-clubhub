-- UTM ClubHub database schema (Sprint 1 tables)
-- Run once: mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS utm_clubhub;
USE utm_clubhub;

-- Subsystem 1: User and Membership Management (LIU XINGYU)
CREATE TABLE IF NOT EXISTS users (
  user_id         INT AUTO_INCREMENT PRIMARY KEY,
  full_name       VARCHAR(100) NOT NULL,
  email           VARCHAR(100) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  role            ENUM('Student', 'Committee', 'Advisor', 'HEP') NOT NULL DEFAULT 'Student',
  faculty         VARCHAR(50),
  failed_attempts INT NOT NULL DEFAULT 0,
  locked_until    DATETIME NULL,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS password_resets (
  reset_id   INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  token      VARCHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  used       BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Subsystem 2: Club Management (LIU ZHUOHAN)
CREATE TABLE IF NOT EXISTS clubs (
  club_id       INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL UNIQUE,
  category      VARCHAR(50) NOT NULL,
  description   TEXT,
  logo_url      VARCHAR(255),
  advisor_id    INT,
  contact_email VARCHAR(100),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (advisor_id) REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS club_committee (
  club_id  INT NOT NULL,
  user_id  INT NOT NULL,
  position VARCHAR(50) NOT NULL,
  term     VARCHAR(9) NOT NULL,
  PRIMARY KEY (club_id, user_id, term),
  FOREIGN KEY (club_id) REFERENCES clubs(club_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Subsystem 3: Event Management (LUO ZHANGRUI)
CREATE TABLE IF NOT EXISTS event_proposals (
  proposal_id           INT AUTO_INCREMENT PRIMARY KEY,
  club_id               INT NOT NULL,
  submitted_by          INT NOT NULL,
  title                 VARCHAR(150) NOT NULL,
  description           TEXT NOT NULL,
  event_date            DATE NOT NULL,
  start_time            TIME NOT NULL,
  end_time              TIME NOT NULL,
  venue                 VARCHAR(100) NOT NULL,
  expected_participants INT NOT NULL,
  budget                DECIMAL(10, 2) NOT NULL DEFAULT 0,
  status                ENUM('Pending Advisor', 'Pending HEP', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending Advisor',
  submitted_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (club_id) REFERENCES clubs(club_id),
  FOREIGN KEY (submitted_by) REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS proposal_reviews (
  review_id   INT AUTO_INCREMENT PRIMARY KEY,
  proposal_id INT NOT NULL,
  reviewer_id INT NOT NULL,
  level       ENUM('Advisor', 'HEP') NOT NULL,
  decision    ENUM('Approve', 'Reject') NOT NULL,
  comment     TEXT,
  reviewed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (proposal_id) REFERENCES event_proposals(proposal_id),
  FOREIGN KEY (reviewer_id) REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS notifications (
  notification_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT NOT NULL,
  message         VARCHAR(255) NOT NULL,
  is_read         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Subsystem 4: Attendance and Merit (LIU LIKAI)
CREATE TABLE IF NOT EXISTS event_qr_codes (
  qr_id       INT AUTO_INCREMENT PRIMARY KEY,
  event_id    INT NOT NULL UNIQUE,
  token       VARCHAR(64) NOT NULL UNIQUE,
  valid_from  DATETIME NOT NULL,
  valid_until DATETIME NOT NULL,
  created_by  INT NOT NULL,
  FOREIGN KEY (event_id) REFERENCES event_proposals(proposal_id),
  FOREIGN KEY (created_by) REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS attendance (
  attendance_id INT AUTO_INCREMENT PRIMARY KEY,
  event_id      INT NOT NULL,
  user_id       INT NOT NULL,
  checkin_time  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  method        ENUM('QR', 'Manual') NOT NULL DEFAULT 'QR',
  UNIQUE KEY one_checkin (event_id, user_id),
  FOREIGN KEY (event_id) REFERENCES event_proposals(proposal_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);
-- Subsystem 5: Analytics and Reporting (YU HANG)
CREATE TABLE IF NOT EXISTS academic_semesters (
  semester  VARCHAR(12) PRIMARY KEY,
  starts_on DATE NOT NULL,
  ends_on   DATE NOT NULL,
  CHECK (starts_on <= ends_on)
);

CREATE TABLE IF NOT EXISTS club_memberships (
  club_id   INT NOT NULL,
  user_id   INT NOT NULL,
  joined_on DATE NOT NULL,
  left_on   DATE NULL,
  PRIMARY KEY (club_id, user_id, joined_on),
  FOREIGN KEY (club_id) REFERENCES clubs(club_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id),
  CHECK (left_on IS NULL OR joined_on <= left_on)
);

CREATE OR REPLACE VIEW club_activity_summary AS
SELECT c.club_id, s.semester,
       COUNT(DISTINCT p.proposal_id) AS total_events,
       (SELECT COUNT(DISTINCT m.user_id) FROM club_memberships m
         WHERE m.club_id = c.club_id AND m.joined_on <= s.cutoff
           AND (m.left_on IS NULL OR m.left_on > s.cutoff)) AS total_members,
       COUNT(a.attendance_id) AS total_attendance,
       COALESCE(ROUND(COUNT(a.attendance_id) / NULLIF(COUNT(DISTINCT p.proposal_id), 0), 2), 0) AS avg_attendance
FROM clubs c
CROSS JOIN (
  SELECT semester, starts_on, LEAST(ends_on, DATE(UTC_TIMESTAMP() + INTERVAL 8 HOUR)) AS cutoff
  FROM academic_semesters
) s
LEFT JOIN event_proposals p ON p.club_id = c.club_id AND p.status = 'Approved'
  AND p.event_date BETWEEN s.starts_on AND s.cutoff
LEFT JOIN attendance a ON a.event_id = p.proposal_id
GROUP BY c.club_id, s.semester, s.cutoff;

-- ============================================================
-- Sprint 2 Tables
-- ============================================================

-- Subsystem 1 Sprint 2: Profile Management (LIU XINGYU)
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS phone     VARCHAR(25)  NULL,
  ADD COLUMN IF NOT EXISTS bio       TEXT         NULL,
  ADD COLUMN IF NOT EXISTS interests VARCHAR(255) NULL;

-- Subsystem 3 Sprint 2: Event Publishing and Registration (LUO ZHANGRUI)
CREATE TABLE IF NOT EXISTS published_events (
  event_id              INT PRIMARY KEY,
  proposal_id           INT NOT NULL UNIQUE,
  club_id               INT NOT NULL,
  title                 VARCHAR(150) NOT NULL,
  description           TEXT NOT NULL,
  event_date            DATE NOT NULL,
  start_time            TIME NOT NULL,
  end_time              TIME NOT NULL,
  venue                 VARCHAR(100) NOT NULL,
  category              VARCHAR(50) NOT NULL DEFAULT 'General',
  max_participants      INT NOT NULL,
  registration_deadline DATE NOT NULL,
  published_by          INT NOT NULL,
  published_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (proposal_id) REFERENCES event_proposals(proposal_id),
  FOREIGN KEY (club_id) REFERENCES clubs(club_id),
  FOREIGN KEY (published_by) REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS event_registrations (
  registration_id INT AUTO_INCREMENT PRIMARY KEY,
  event_id        INT NOT NULL,
  user_id         INT NOT NULL,
  status          ENUM('Registered', 'Cancelled') NOT NULL DEFAULT 'Registered',
  registered_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY one_registration (event_id, user_id),
  FOREIGN KEY (event_id) REFERENCES published_events(event_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Subsystem 4 Sprint 2: Merit Point Tracking (LIU LIKAI)
CREATE TABLE IF NOT EXISTS merit_records (
  merit_id   INT AUTO_INCREMENT PRIMARY KEY,
  event_id   INT NOT NULL,
  user_id    INT NOT NULL,
  points     INT NOT NULL,
  role_type  ENUM('Participant', 'Committee') NOT NULL DEFAULT 'Participant',
  awarded_by INT NOT NULL,
  awarded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY one_merit_per_event (event_id, user_id),
  FOREIGN KEY (event_id) REFERENCES published_events(event_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id),
  FOREIGN KEY (awarded_by) REFERENCES users(user_id)
);
