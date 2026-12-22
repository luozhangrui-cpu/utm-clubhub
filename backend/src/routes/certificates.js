// e-Certificate Generation routes (Sprint 3 — LIU LIKAI)
import { Router } from 'express';
import { clubs, tables, users } from '../store/memory.js';

const router = Router();

router.get('/my', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Please choose a user first.' });
  const attended = tables.attendance.filter((a) => a.user_id === req.user.user_id);
  const certs = attended.map((a) => {
    const ev = tables.publishedEvents.find((e) => e.event_id === a.event_id);
    const club = ev ? clubs.find((c) => c.club_id === ev.club_id) : null;
    const merit = tables.meritRecords.find((m) => m.event_id === a.event_id && m.user_id === req.user.user_id);
    return {
      serial_no: `CERT-UTM-${a.event_id}-${req.user.user_id}`,
      event_id: a.event_id,
      event_title: ev?.title || `Event #${a.event_id}`,
      event_date: ev?.event_date || '',
      club_name: club?.name || 'SOF-EA',
      recipient_name: req.user.full_name,
      role_type: merit?.role_type || 'Participant',
      merit_points: merit?.points || 0,
    };
  });
  res.json({ certificates: certs });
});

router.get('/:eventId/download', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Please choose a user first.' });
  const eventId = Number(req.params.eventId);
  const attended = tables.attendance.some((a) => a.event_id === eventId && a.user_id === req.user.user_id);
  if (!attended) {
    return res.status(403).json({ error: 'e-Certificate is only available for QR-verified attendees.' });
  }
  const ev = tables.publishedEvents.find((e) => e.event_id === eventId);
  const club = ev ? clubs.find((c) => c.club_id === ev.club_id) : null;
  const u = users.find((x) => x.user_id === req.user.user_id);
  const serial = `CERT-UTM-${eventId}-${req.user.user_id}`;

  res.json({
    serial_no: serial,
    recipient: u?.full_name || req.user.full_name,
    email: u?.email || '',
    event_title: ev?.title || `Event #${eventId}`,
    event_date: ev?.event_date || '',
    club_name: club?.name || 'SOF-EA',
    issued_by: 'UTM Kuala Lumpur — ClubHub',
  });
});

export default router;
