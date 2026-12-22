// Merit Point Tracking routes (Sprint 2 — LIU LIKAI)
import { Router } from 'express';
import { clubCommittee, clubs, tables, users } from '../store/memory.js';
import { requireRole } from '../middleware/currentUser.js';

const router = Router();
let nextMeritId = 100;

function canAwardForEvent(user, event) {
  if (user.role === 'HEP') return true;
  if (user.role === 'Advisor') return clubs.some((c) => c.club_id === event.club_id && c.advisor_id === user.user_id);
  if (user.role === 'Committee') return clubCommittee.some((cc) => cc.club_id === event.club_id && cc.user_id === user.user_id);
  return false;
}

router.get('/my', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Please choose a user first.' });
  const records = tables.meritRecords
    .filter((m) => m.user_id === req.user.user_id)
    .map((m) => {
      const ev = tables.publishedEvents.find((e) => e.event_id === m.event_id);
      const club = ev ? clubs.find((c) => c.club_id === ev.club_id) : null;
      return { ...m, event_title: ev?.title || `Event #${m.event_id}`, club_name: club?.name || 'SOF-EA' };
    });
  const total_points = records.reduce((s, r) => s + r.points, 0);
  res.json({ user_id: req.user.user_id, total_points, records });
});

router.get('/event/:eventId', requireRole('Committee', 'Advisor', 'HEP'), (req, res) => {
  const eventId = Number(req.params.eventId);
  const attendees = tables.attendance
    .filter((a) => a.event_id === eventId)
    .map((a) => {
      const u = users.find((x) => x.user_id === a.user_id);
      const merit = tables.meritRecords.find((m) => m.event_id === eventId && m.user_id === a.user_id);
      return {
        user_id: a.user_id,
        full_name: u?.full_name || 'Unknown',
        email: u?.email || '',
        faculty: u?.faculty || '',
        awarded: Boolean(merit),
        points: merit?.points || 0,
        role_type: merit?.role_type || null,
      };
    });
  res.json({ event_id: eventId, attendees });
});

router.post('/award', requireRole('Committee', 'Advisor', 'HEP'), (req, res) => {
  const { event_id, user_id, points = 5, role_type = 'Participant' } = req.body || {};
  const eid = Number(event_id);
  const uid = Number(user_id);
  const pts = Number(points);
  if (!eid || !uid || !pts || pts < 1 || pts > 20) {
    return res.status(400).json({ error: 'Valid event_id, user_id, and points (1-20) are required.' });
  }
  const ev = tables.publishedEvents.find((e) => e.event_id === eid);
  if (ev && !canAwardForEvent(req.user, ev)) {
    return res.status(403).json({ error: 'You are not authorized to award merit points for this club event.' });
  }
  const attended = tables.attendance.some((a) => a.event_id === eid && a.user_id === uid);
  if (!attended) {
    return res.status(400).json({ error: 'Student must check in via QR attendance before receiving merit points.' });
  }
  if (tables.meritRecords.some((m) => m.event_id === eid && m.user_id === uid)) {
    return res.status(409).json({ error: 'Merit points have already been awarded to this student for this event.' });
  }

  const record = {
    merit_id: nextMeritId++,
    event_id: eid,
    user_id: uid,
    points: pts,
    role_type: role_type === 'Committee' ? 'Committee' : 'Participant',
    awarded_by: req.user.user_id,
    awarded_at: new Date().toISOString(),
  };
  tables.meritRecords.push(record);
  res.status(201).json({ message: 'Merit points awarded.', record });
});

export default router;
