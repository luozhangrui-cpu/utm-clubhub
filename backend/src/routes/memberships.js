// Membership Management routes (Sprint 3 — LIU XINGYU)
import { Router } from 'express';
import { clubCommittee, clubs, tables, users } from '../store/memory.js';
import { requireRole } from '../middleware/currentUser.js';

const router = Router();
let nextAppId = 100;

function canReviewClub(user, clubId) {
  if (user.role === 'HEP') return true;
  if (user.role === 'Advisor') return clubs.some((c) => c.club_id === clubId && c.advisor_id === user.user_id);
  if (user.role === 'Committee') return clubCommittee.some((cc) => cc.club_id === clubId && cc.user_id === user.user_id);
  return false;
}

router.get('/', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Please choose a user first.' });
  const apps = tables.membershipApplications.map((a) => ({
    ...a,
    club_name: clubs.find((c) => c.club_id === a.club_id)?.name || 'Unknown',
    applicant_name: users.find((u) => u.user_id === a.user_id)?.full_name || 'Unknown',
    applicant_email: users.find((u) => u.user_id === a.user_id)?.email || '',
  }));
  const visible = req.user.role === 'Student'
    ? apps.filter((a) => a.user_id === req.user.user_id)
    : apps.filter((a) => canReviewClub(req.user, a.club_id));
  res.json({ applications: visible, clubs: clubs.filter((c) => c.is_active) });
});

router.post('/apply', requireRole('Student', 'Committee'), (req, res) => {
  const { club_id, reason } = req.body || {};
  const cid = Number(club_id);
  const club = clubs.find((c) => c.club_id === cid);
  if (!club) return res.status(404).json({ error: 'Club not found.' });
  if (!club.is_active) return res.status(400).json({ error: 'Cannot apply to an inactive club.' });
  if (tables.clubMemberships.some((m) => m.club_id === cid && m.user_id === req.user.user_id)) {
    return res.status(409).json({ error: 'You are already a member of this club.' });
  }
  if (tables.membershipApplications.some((a) => a.club_id === cid && a.user_id === req.user.user_id && a.status === 'Pending')) {
    return res.status(409).json({ error: 'You already have a pending application for this club.' });
  }
  const app = {
    application_id: nextAppId++,
    club_id: cid,
    user_id: req.user.user_id,
    reason: String(reason || '').trim() || 'Interested in joining.',
    status: 'Pending',
    applied_at: new Date().toISOString(),
    reviewed_by: null,
  };
  tables.membershipApplications.push(app);
  res.status(201).json({ message: 'Membership application submitted.', application: app });
});

router.put('/:id/review', requireRole('Committee', 'Advisor', 'HEP'), (req, res) => {
  const id = Number(req.params.id);
  const { decision } = req.body || {};
  if (!['Approved', 'Rejected'].includes(decision)) {
    return res.status(400).json({ error: 'Decision must be Approved or Rejected.' });
  }
  const app = tables.membershipApplications.find((a) => a.application_id === id);
  if (!app) return res.status(404).json({ error: 'Application not found.' });
  if (!canReviewClub(req.user, app.club_id)) {
    return res.status(403).json({ error: 'You are not authorized to review applications for this club.' });
  }
  if (app.status !== 'Pending') return res.status(400).json({ error: 'Application has already been reviewed.' });

  app.status = decision;
  app.reviewed_by = req.user.user_id;
  if (decision === 'Approved' && !tables.clubMemberships.some((m) => m.club_id === app.club_id && m.user_id === app.user_id)) {
    tables.clubMemberships.push({ club_id: app.club_id, user_id: app.user_id, joined_on: new Date().toISOString().slice(0, 10) });
  }
  res.json({ message: `Application ${decision.toLowerCase()}.`, application: app });
});

export default router;
