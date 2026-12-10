// Club Directory and Profile (Subsystem 2, Module 1)
// UC04 Search Clubs, UC05 View Club Profile, UC06 Edit Club Profile
import { Router } from 'express';
import * as store from './clubStore.js';

const router = Router();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function requireLogin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please choose a user first.' });
  next();
}

// GET /api/clubs?keyword=&category= — UC04
router.get('/', requireLogin, async (req, res) => {
  const { keyword, category } = req.query;
  res.json(await store.searchClubs({ keyword, category }));
});

// GET /api/clubs/categories — options for the category filter
router.get('/categories', requireLogin, async (_req, res) => {
  res.json(await store.categories());
});

// GET /api/clubs/:id — UC05
router.get('/:id', requireLogin, async (req, res) => {
  const clubId = Number(req.params.id);
  const club = await store.getClub(clubId);
  if (!club) return res.status(404).json({ error: 'Club not found.' });
  if (!club.is_active) return res.status(410).json({ error: 'This club is no longer active' });
  const canEdit = req.user.role === 'Committee' && (await store.isCommitteeOf(req.user.user_id, clubId));
  res.json({ ...club, can_edit: canEdit, past_events: await store.pastEvents(clubId) });
});

// PUT /api/clubs/:id — UC06
router.put('/:id', requireLogin, async (req, res) => {
  const clubId = Number(req.params.id);
  const club = await store.getClub(clubId);
  if (!club || !club.is_active) return res.status(404).json({ error: 'Club not found.' });
  if (req.user.role !== 'Committee' || !(await store.isCommitteeOf(req.user.user_id, clubId))) {
    return res.status(403).json({ error: 'Only committee members of this club can edit its profile.' });
  }

  const b = req.body || {};
  const description = String(b.description ?? '').trim();
  const contactEmail = String(b.contact_email ?? '').trim();
  const logoUrl = String(b.logo_url ?? '').trim();
  const missing = [];
  if (!description) missing.push('description');
  if (!contactEmail) missing.push('contact_email');
  if (missing.length) {
    const names = missing.map((f) => (f === 'description' ? 'Description' : 'Contact email')).join(' and ');
    return res.status(400).json({ error: `Please fill in: ${names}.`, fields: missing });
  }
  if (!EMAIL.test(contactEmail)) return res.status(400).json({ error: 'Please enter a valid contact email.', fields: ['contact_email'] });
  if (logoUrl && !/^https?:\/\//.test(logoUrl)) return res.status(400).json({ error: 'Logo must be a link starting with http:// or https://', fields: ['logo_url'] });

  const updated = await store.updateClub(clubId, { description, contact_email: contactEmail, logo_url: logoUrl || null });
  res.json({ ...updated, can_edit: true, past_events: await store.pastEvents(clubId) });
});

export default router;
