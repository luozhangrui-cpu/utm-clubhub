import { Router } from 'express';
import { db } from '../db.js';
import { requireRole } from '../middleware/currentUser.js';
import { clubs, semesters, tables, users } from '../store/memory.js';
import { advisorClubIds, clubById, committeeClubIds, listProposals } from './proposalStore.js';

const router = Router();
const denied = 'You do not have access to this dashboard';
const localDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kuala_Lumpur' });
const allowedRoles = ['Committee', 'Advisor', 'HEP'];

function route(handler) {
  return (req, res, next) => handler(req, res, next).catch(next);
}

async function allowedClubs(user) {
  if (user.role === 'HEP') {
    if (!db) return clubs;
    const [rows] = await db.query('SELECT club_id, name FROM clubs ORDER BY name');
    return rows;
  }
  const ids = user.role === 'Committee'
    ? await committeeClubIds(user.user_id)
    : await advisorClubIds(user.user_id);
  return (await Promise.all([...new Set(ids)].map(clubById))).filter(Boolean);
}

async function semesterList() {
  if (!db) return semesters;
  const [rows] = await db.query('SELECT * FROM academic_semesters ORDER BY starts_on DESC');
  return rows;
}

async function eventsFor(clubId, semester) {
  if (db) {
    const [rows] = await db.execute(
      `SELECT p.proposal_id AS event_id, p.title, p.event_date, COUNT(a.attendance_id) AS attendance
       FROM event_proposals p
       LEFT JOIN attendance a ON a.event_id = p.proposal_id
       WHERE p.club_id = ? AND p.status = 'Approved'
         AND p.event_date BETWEEN ? AND ? AND p.event_date <= ?
       GROUP BY p.proposal_id, p.title, p.event_date ORDER BY p.event_date, p.proposal_id`,
      [clubId, semester.starts_on, semester.ends_on, localDate.format()],
    );
    return rows;
  }
  const today = localDate.format();
  const proposals = await listProposals({ clubIds: [clubId], status: 'Approved' });
  return proposals
    .filter(({ event_date }) => event_date >= semester.starts_on && event_date <= semester.ends_on && event_date <= today)
    .sort((a, b) => a.event_date.localeCompare(b.event_date) || a.proposal_id - b.proposal_id)
    .map(({ proposal_id, title, event_date }) => ({
      event_id: proposal_id,
      title,
      event_date,
      attendance: tables.attendance.filter(({ event_id }) => event_id === proposal_id).length,
    }));
}

async function memberCount(clubId, semester) {
  if (db) {
    const [[row]] = await db.execute(
      'SELECT total_members FROM club_activity_summary WHERE club_id = ? AND semester = ?',
      [clubId, semester.semester],
    );
    return row?.total_members ?? 0;
  }
  const cutoff = [semester.ends_on, localDate.format()].sort()[0];
  return new Set(tables.clubMemberships
    .filter((m) => m.club_id === clubId && m.joined_on <= cutoff && (!m.left_on || m.left_on > cutoff))
    .map((m) => m.user_id)).size;
}

async function facultyCounts(eventId) {
  if (db) {
    const [rows] = await db.execute(
      `SELECT COALESCE(NULLIF(TRIM(u.faculty), ''), 'Unknown faculty') AS faculty, COUNT(*) AS attendance
       FROM attendance a JOIN users u ON u.user_id = a.user_id
       WHERE a.event_id = ? GROUP BY faculty ORDER BY attendance DESC, faculty`,
      [eventId],
    );
    return rows;
  }
  const counts = new Map();
  for (const { event_id, user_id } of tables.attendance) {
    if (event_id !== eventId) continue;
    const faculty = users.find((user) => user.user_id === user_id)?.faculty?.trim() || 'Unknown faculty';
    counts.set(faculty, (counts.get(faculty) || 0) + 1);
  }
  return Array.from(counts, ([faculty, attendance]) => ({ faculty, attendance }))
    .sort((a, b) => b.attendance - a.attendance || a.faculty.localeCompare(b.faculty));
}

router.use((req, res, next) => {
  if (req.user && !allowedRoles.includes(req.user.role)) return res.status(403).json({ error: denied });
  return requireRole(...allowedRoles)(req, res, next);
});

router.get('/options', route(async (req, res) => {
  const accessible = await allowedClubs(req.user);
  if (!accessible.length) return res.status(403).json({ error: denied });
  const periods = await semesterList();
  const today = localDate.format();
  const current = periods.find((s) => s.starts_on <= today && today <= s.ends_on)
    ?? periods.find((s) => s.starts_on <= today)
    ?? periods[periods.length - 1];
  res.json({
    clubs: accessible.map(({ club_id, name }) => ({ club_id, name })),
    semesters: periods,
    currentSemester: current?.semester ?? '',
    canViewBreakdown: req.user.role === 'Advisor',
  });
}));

router.use('/:clubId', route(async (req, res, next) => {
  const allowed = await allowedClubs(req.user);
  req.club = allowed.find((club) => club.club_id === Number(req.params.clubId));
  if (!req.club) return res.status(403).json({ error: denied });
  const periods = await semesterList();
  req.semester = periods.find(({ semester }) => semester === req.query.semester);
  if (!req.semester) return res.status(400).json({ error: 'Choose a valid semester.' });
  next();
}));

router.get('/:clubId', route(async (req, res) => {
  const [events, totalMembers] = await Promise.all([
    eventsFor(req.club.club_id, req.semester),
    memberCount(req.club.club_id, req.semester),
  ]);
  res.json({
    totalMembers,
    totalEvents: events.length,
    totalAttendance: events.reduce((total, event) => total + event.attendance, 0),
    events,
  });
}));

router.get('/:clubId/events/:eventId', requireRole('Advisor'), route(async (req, res) => {
  const events = await eventsFor(req.club.club_id, req.semester);
  const event = events.find(({ event_id }) => event_id === Number(req.params.eventId));
  if (!event) return res.status(404).json({ error: 'Event not found in this semester.' });
  res.json({ title: event.title, faculties: await facultyCounts(event.event_id) });
}));

router.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Unable to load the club dashboard.' });
});

export default router;
