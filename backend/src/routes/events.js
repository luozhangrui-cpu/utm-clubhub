// Event Publishing and Registration routes (Sprint 2 — LUO ZHANGRUI)
import { Router } from 'express';
import { clubCommittee, clubs, tables, users } from '../store/memory.js';
import { listProposals } from './proposalStore.js';
import { requireRole } from '../middleware/currentUser.js';

const router = Router();
let nextRegId = 100;

function canPublishForClub(user, clubId) {
  if (user.role === 'HEP') return true;
  if (user.role === 'Advisor') return clubs.some((c) => c.club_id === clubId && c.advisor_id === user.user_id);
  if (user.role === 'Committee') return clubCommittee.some((cc) => cc.club_id === clubId && cc.user_id === user.user_id);
  return false;
}

router.get('/', async (req, res) => {
  const userId = req.user?.user_id || null;
  const events = tables.publishedEvents.map((ev) => {
    const regs = tables.eventRegistrations.filter((r) => r.event_id === ev.event_id);
    const club = clubs.find((c) => c.club_id === ev.club_id);
    const myReg = userId ? regs.find((r) => r.user_id === userId) : null;
    return {
      ...ev,
      club_name: club?.name || 'Unknown',
      registered_count: regs.length,
      spots_left: Math.max(0, ev.max_participants - regs.length),
      is_full: regs.length >= ev.max_participants,
      is_registered: Boolean(myReg),
    };
  });

  // Approved proposals not yet published
  let publishable = [];
  if (req.user && ['Committee', 'Advisor', 'HEP'].includes(req.user.role)) {
    const approved = await listProposals({ status: 'Approved' });
    const publishedIds = new Set(tables.publishedEvents.map((e) => e.proposal_id));
    publishable = approved.filter((p) => !publishedIds.has(p.proposal_id) && canPublishForClub(req.user, p.club_id));
  }

  res.json({ events, publishable_proposals: publishable });
});

router.post('/publish', requireRole('Committee', 'Advisor', 'HEP'), async (req, res) => {
  const { proposal_id, max_participants, registration_deadline, category } = req.body || {};
  const pid = Number(proposal_id);
  const cap = Number(max_participants);
  if (!pid || !cap || cap < 1) {
    return res.status(400).json({ error: 'Valid proposal_id and max_participants (>= 1) are required.' });
  }
  const prop = (await listProposals({})).find((p) => p.proposal_id === pid);
  if (!prop) return res.status(404).json({ error: 'Proposal not found.' });
  if (prop.status !== 'Approved') {
    return res.status(400).json({ error: 'Only Approved event proposals can be published.' });
  }
  if (!canPublishForClub(req.user, prop.club_id)) {
    return res.status(403).json({ error: 'You can only publish events for your own club.' });
  }
  if (tables.publishedEvents.some((e) => e.proposal_id === pid)) {
    return res.status(409).json({ error: 'This proposal has already been published.' });
  }

  const ev = {
    event_id: pid,
    proposal_id: pid,
    club_id: prop.club_id,
    title: prop.title,
    description: prop.description,
    event_date: prop.event_date,
    start_time: prop.start_time,
    end_time: prop.end_time,
    venue: prop.venue,
    category: category?.trim() || 'General',
    max_participants: cap,
    registration_deadline: registration_deadline || prop.event_date,
    published_by: req.user.user_id,
    published_at: new Date().toISOString(),
  };
  tables.publishedEvents.push(ev);
  res.status(201).json({ message: 'Event published successfully.', event: ev });
});

router.post('/:eventId/register', requireRole('Student', 'Committee'), (req, res) => {
  const eventId = Number(req.params.eventId);
  const ev = tables.publishedEvents.find((e) => e.event_id === eventId);
  if (!ev) return res.status(404).json({ error: 'Published event not found.' });

  const regs = tables.eventRegistrations.filter((r) => r.event_id === eventId);
  if (regs.some((r) => r.user_id === req.user.user_id)) {
    return res.status(409).json({ error: 'You are already registered for this event.' });
  }
  if (regs.length >= ev.max_participants) {
    return res.status(400).json({ error: 'Event has reached maximum participant capacity.' });
  }

  const reg = {
    registration_id: nextRegId++,
    event_id: eventId,
    user_id: req.user.user_id,
    status: 'Registered',
    registered_at: new Date().toISOString(),
  };
  tables.eventRegistrations.push(reg);
  res.status(201).json({ message: 'Registration confirmed.', registration: reg });
});

router.delete('/:eventId/register', requireRole('Student', 'Committee'), (req, res) => {
  const eventId = Number(req.params.eventId);
  const idx = tables.eventRegistrations.findIndex((r) => r.event_id === eventId && r.user_id === req.user.user_id);
  if (idx === -1) return res.status(404).json({ error: 'Registration not found.' });
  tables.eventRegistrations.splice(idx, 1);
  res.json({ message: 'Registration cancelled.' });
});

router.get('/:eventId/registrations', requireRole('Committee', 'Advisor', 'HEP'), (req, res) => {
  const eventId = Number(req.params.eventId);
  const regs = tables.eventRegistrations
    .filter((r) => r.event_id === eventId)
    .map((r) => {
      const u = users.find((x) => x.user_id === r.user_id);
      return { ...r, full_name: u?.full_name || 'Unknown', email: u?.email || '', faculty: u?.faculty || '' };
    });
  res.json({ event_id: eventId, registrations: regs });
});

export default router;
