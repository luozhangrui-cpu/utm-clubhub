// QR Attendance (Subsystem 4, Module 1) — LIU LIKAI
// UC10 Generate Event QR Code (Committee), UC11 Check In by QR (Student), UC12 View Live Attendance (Committee)
import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import { isDemoMode } from '../db.js';
import { requireRole } from '../middleware/currentUser.js';
import * as proposalStore from './proposalStore.js';
import * as store from './attendanceStore.js';

const router = Router();
const OPEN_BEFORE_MINUTES = 30; // the QR code becomes active 30 minutes before the event starts

// MySQL returns DATE/TIME columns as Date objects or "HH:MM:SS" strings; demo mode uses plain strings.
const pad = (n) => String(n).padStart(2, '0');
function dateOnly(d) {
     if (d instanceof Date) return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
     return String(d).slice(0, 10);
}
const timeOnly = (t) => String(t).slice(0, 5);

// Active window of an event's QR code: 30 minutes before the start until the end (server local time).
function eventWindow(p) {
     const date = dateOnly(p.event_date);
     const start = new Date(`${date}T${timeOnly(p.start_time)}:00`);
     const end = new Date(`${date}T${timeOnly(p.end_time)}:00`);
     return { validFrom: new Date(start.getTime() - OPEN_BEFORE_MINUTES * 60000), validUntil: end };
}

const summary = (p) => ({
     proposal_id: p.proposal_id, club_id: p.club_id, club_name: p.club_name, title: p.title,
     event_date: dateOnly(p.event_date), start_time: timeOnly(p.start_time), end_time: timeOnly(p.end_time),
     venue: p.venue, status: p.status,
});

// Loads an event and checks that it belongs to one of the committee member's clubs.
async function loadOwnEvent(req, res) {
     const p = await proposalStore.getProposal(Number(req.params.id));
     if (!p) {
          res.status(404).json({ error: 'Event not found.' });
          return null;
     }
     const clubIds = await proposalStore.committeeClubIds(req.user.user_id);
     if (!clubIds.includes(p.club_id)) {
          res.status(403).json({ error: 'You can only manage attendance for your own club.' });
          return null;
     }
     return p;
}

// GET /api/attendance/events — proposals of the committee member's clubs (only Approved ones can get a QR code)
router.get('/events', requireRole('Committee'), async (req, res) => {
     const clubIds = await proposalStore.committeeClubIds(req.user.user_id);
     const list = await proposalStore.listProposals({ clubIds });
     res.json(list.map(summary));
});

// POST /api/attendance/events/:id/qr — UC10
router.post('/events/:id/qr', requireRole('Committee'), async (req, res) => {
     const p = await loadOwnEvent(req, res);
     if (!p) return;
     if (p.status !== 'Approved') return res.status(409).json({ error: 'QR codes are only available for approved events' });

     // Demo mode only: let the tester open the window right now, because real events are weeks away.
     const demoNow = isDemoMode && req.body?.demo_active_now === true;
     let { validFrom, validUntil } = eventWindow(p);
     if (demoNow) {
          const now = Date.now();
          validFrom = new Date(now - 60000);
          validUntil = new Date(now + 2 * 3600000);
     }

     const existing = await store.getQr(p.proposal_id);
     const token = existing?.token || randomBytes(16).toString('hex');
     const qr = await store.saveQr({ proposalId: p.proposal_id, token, validFrom, validUntil, createdBy: req.user.user_id });
     res.json({ token: qr.token, valid_from: qr.valid_from, valid_until: qr.valid_until, demo_override: demoNow, event: summary(p) });
});

// POST /api/attendance/check-in — UC11
router.post('/check-in', requireRole('Student'), async (req, res) => {
     const token = String(req.body?.token || '').trim();
     if (!token) return res.status(400).json({ error: 'Please scan a QR code or enter the token.', fields: ['token'] });

     const qr = await store.findQrByToken(token);
     if (!qr) return res.status(404).json({ error: 'Invalid QR code.' });

     const now = new Date();
     if (now < new Date(qr.valid_from) || now > new Date(qr.valid_until)) {
          return res.status(400).json({ error: 'This QR code is not active' });
     }

     const result = await store.addCheckIn(qr.proposal_id, req.user.user_id);
     if (!result.created) return res.status(409).json({ error: 'Already checked in' });

     const p = await proposalStore.getProposal(qr.proposal_id);
     res.status(201).json({ message: 'Checked in', checked_in_at: result.checked_in_at, event: summary(p) });
});

// GET /api/attendance/my-checkins — the student's own check-in history
router.get('/my-checkins', requireRole('Student'), async (req, res) => {
     const records = await store.listCheckInsByUser(req.user.user_id);
     const items = await Promise.all(records.map(async (r) => {
          const p = await proposalStore.getProposal(r.proposal_id);
          return { attendance_id: r.attendance_id, checked_in_at: r.checked_in_at, event: p ? summary(p) : null };
     }));
     res.json(items.filter((i) => i.event));
});

// GET /api/attendance/events/:id/attendance — UC12
router.get('/events/:id/attendance', requireRole('Committee'), async (req, res) => {
     const p = await loadOwnEvent(req, res);
     if (!p) return;
     if (p.status !== 'Approved') return res.status(409).json({ error: 'Attendance is only available for approved events' });
     const records = await store.listAttendance(p.proposal_id);
     res.json({ event: summary(p), total: records.length, records });
});

export default router;