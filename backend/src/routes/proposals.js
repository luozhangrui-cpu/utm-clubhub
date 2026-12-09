// Event Proposal and Approval (Subsystem 3, Module 1) — LUO ZHANGRUI
// UC07 Submit Event Proposal, UC08 Review Proposal (Advisor), UC09 Approve Proposal (HEP)
import { Router } from 'express';
import { requireRole } from '../middleware/currentUser.js';
import * as store from './proposalStore.js';

const router = Router();
const MIN_DAYS_AHEAD = 14; // FR12

// GET /api/proposals — what the current user may see, depending on role
router.get('/', requireRole('Committee', 'Advisor', 'HEP'), async (req, res) => {
  const { role, user_id: uid } = req.user;
  if (role === 'Committee') return res.json(await store.listProposals({ clubIds: await store.committeeClubIds(uid) }));
  if (role === 'Advisor') return res.json(await store.listProposals({ clubIds: await store.advisorClubIds(uid) }));
  return res.json(await store.listProposals({})); // HEP sees all clubs
});

// GET /api/proposals/my-clubs — clubs the committee member can propose for
router.get('/my-clubs', requireRole('Committee'), async (req, res) => {
  const ids = await store.committeeClubIds(req.user.user_id);
  res.json(await Promise.all(ids.map((id) => store.clubById(id))));
});

router.get('/notifications', async (req, res) => {
  if (!req.user) return res.json([]);
  res.json(await store.notificationsFor(req.user.user_id));
});

router.get('/:id', requireRole('Committee', 'Advisor', 'HEP'), async (req, res) => {
  const p = await store.getProposal(Number(req.params.id));
  if (!p) return res.status(404).json({ error: 'Proposal not found.' });
  res.json(p);
});

// POST /api/proposals — UC07 (FR11, FR12, FR13)
router.post('/', requireRole('Committee'), async (req, res) => {
  const b = req.body || {};
  const required = ['club_id', 'title', 'description', 'event_date', 'start_time', 'end_time', 'venue', 'expected_participants'];
  const missing = required.filter((f) => b[f] === undefined || b[f] === null || String(b[f]).trim() === '');
  if (missing.length) return res.status(400).json({ error: 'Please fill in all required fields.', fields: missing });

  const clubId = Number(b.club_id);
  if (!(await store.committeeClubIds(req.user.user_id)).includes(clubId)) {
    return res.status(403).json({ error: 'You can only propose events for your own club.' });
  }
  const today = new Date(new Date().toISOString().slice(0, 10));
  const daysAhead = (new Date(b.event_date) - today) / 86400000;
  if (!(daysAhead >= MIN_DAYS_AHEAD)) {
    return res.status(400).json({ error: `Proposals must be submitted at least ${MIN_DAYS_AHEAD} days before the event.`, fields: ['event_date'] });
  }
  if (b.end_time <= b.start_time) return res.status(400).json({ error: 'End time must be after start time.', fields: ['end_time'] });
  if (Number(b.expected_participants) < 1) return res.status(400).json({ error: 'Expected participants must be at least 1.', fields: ['expected_participants'] });
  if (Number(b.budget || 0) < 0) return res.status(400).json({ error: 'Budget cannot be negative.', fields: ['budget'] });

  const proposal = await store.createProposal({
    club_id: clubId, submitted_by: req.user.user_id, title: b.title.trim(), description: b.description.trim(),
    event_date: b.event_date, start_time: b.start_time, end_time: b.end_time, venue: b.venue.trim(),
    expected_participants: Number(b.expected_participants), budget: Number(b.budget || 0),
  });
  const club = await store.clubById(clubId);
  if (club?.advisor_id) await store.notify([club.advisor_id], `New proposal from ${club.name}: "${proposal.title}" is waiting for your review.`);
  res.status(201).json(proposal);
});

// POST /api/proposals/:id/review — UC08 (advisor) and UC09 (HEP) (FR14, FR15, FR16)
router.post('/:id/review', requireRole('Advisor', 'HEP'), async (req, res) => {
  const id = Number(req.params.id);
  const decision = req.body?.decision;
  const comment = (req.body?.comment || '').trim();
  if (!['Approve', 'Reject'].includes(decision)) return res.status(400).json({ error: 'Decision must be Approve or Reject.' });
  if (decision === 'Reject' && !comment) return res.status(400).json({ error: 'Please give a reason when rejecting.', fields: ['comment'] });

  const p = await store.getProposal(id);
  if (!p) return res.status(404).json({ error: 'Proposal not found.' });
  const { role, user_id: uid } = req.user;

  let level;
  let newStatus;
  if (role === 'Advisor') {
    if (!(await store.advisorClubIds(uid)).includes(p.club_id)) return res.status(403).json({ error: 'You are not the advisor of this club.' });
    if (p.status !== 'Pending Advisor') return res.status(409).json({ error: `This proposal is ${p.status}, not waiting for the advisor.` });
    level = 'Advisor';
    newStatus = decision === 'Approve' ? 'Pending HEP' : 'Rejected';
  } else {
    if (p.status !== 'Pending HEP') return res.status(409).json({ error: `This proposal is ${p.status}, not waiting for HEP.` });
    level = 'HEP';
    newStatus = decision === 'Approve' ? 'Approved' : 'Rejected';
  }

  const updated = await store.saveReview({ proposalId: id, reviewerId: uid, level, decision, comment, newStatus });
  const note = comment ? ` Comment: ${comment}` : '';
  await store.notify([p.submitted_by], `Your proposal "${p.title}" is now ${newStatus} (${level} decision).${note}`);
  if (newStatus === 'Pending HEP') await store.notify(await store.hepUserIds(), `"${p.title}" from ${p.club_name} was approved by the advisor and needs HEP approval.`);
  res.json(updated);
});

export default router;
