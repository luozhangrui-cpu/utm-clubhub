// Committee Management routes (Sprint 2 — LIU ZHUOHAN)
import { Router } from 'express';
import { clubCommittee, clubs, users } from '../store/memory.js';
import { requireRole } from '../middleware/currentUser.js';

const router = Router();

function canManageClub(user, clubId) {
  if (user.role === 'HEP') return true;
  if (user.role === 'Advisor') {
    return clubs.some((c) => c.club_id === clubId && c.advisor_id === user.user_id);
  }
  if (user.role === 'Committee') {
    return clubCommittee.some((cc) => cc.club_id === clubId && cc.user_id === user.user_id);
  }
  return false;
}

router.get('/', (req, res) => {
  const clubId = req.query.club_id ? Number(req.query.club_id) : null;
  const list = clubCommittee
    .filter((cc) => !clubId || cc.club_id === clubId)
    .map((cc) => {
      const u = users.find((x) => x.user_id === cc.user_id);
      const c = clubs.find((x) => x.club_id === cc.club_id);
      return {
        ...cc,
        full_name: u?.full_name || 'Unknown',
        email: u?.email || '',
        faculty: u?.faculty || '',
        club_name: c?.name || 'Unknown',
      };
    });
  res.json({ committees: list, clubs, users: users.map(({ user_id, full_name, email, role }) => ({ user_id, full_name, email, role })) });
});

router.post('/', requireRole('Committee', 'Advisor', 'HEP'), (req, res) => {
  const { club_id, user_id, position, term } = req.body || {};
  const cid = Number(club_id);
  const uid = Number(user_id);
  if (!cid || !uid || !position?.trim() || !term?.trim()) {
    return res.status(400).json({ error: 'club_id, user_id, position, and term are required.' });
  }
  if (!canManageClub(req.user, cid)) {
    return res.status(403).json({ error: 'You are not authorized to manage committee members for this club.' });
  }
  if (!clubs.some((c) => c.club_id === cid)) return res.status(404).json({ error: 'Club not found.' });
  if (!users.some((u) => u.user_id === uid)) return res.status(404).json({ error: 'User not found.' });

  const exists = clubCommittee.some((cc) => cc.club_id === cid && cc.user_id === uid && cc.term === term.trim());
  if (exists) return res.status(409).json({ error: 'This user is already on the committee for this term.' });

  const entry = { club_id: cid, user_id: uid, position: position.trim(), term: term.trim() };
  clubCommittee.push(entry);
  res.status(201).json({ message: 'Committee member added.', entry });
});

router.put('/', requireRole('Committee', 'Advisor', 'HEP'), (req, res) => {
  const { club_id, user_id, term, position } = req.body || {};
  const cid = Number(club_id);
  const uid = Number(user_id);
  if (!cid || !uid || !term?.trim() || !position?.trim()) {
    return res.status(400).json({ error: 'club_id, user_id, term, and new position are required.' });
  }
  if (!canManageClub(req.user, cid)) {
    return res.status(403).json({ error: 'You are not authorized to update committee members for this club.' });
  }
  const entry = clubCommittee.find((cc) => cc.club_id === cid && cc.user_id === uid && cc.term === term.trim());
  if (!entry) return res.status(404).json({ error: 'Committee record not found.' });
  entry.position = position.trim();
  res.json({ message: 'Committee position updated.', entry });
});

router.delete('/', requireRole('Committee', 'Advisor', 'HEP'), (req, res) => {
  const { club_id, user_id, term } = req.body || {};
  const cid = Number(club_id);
  const uid = Number(user_id);
  if (!cid || !uid || !term?.trim()) {
    return res.status(400).json({ error: 'club_id, user_id, and term are required.' });
  }
  if (!canManageClub(req.user, cid)) {
    return res.status(403).json({ error: 'You are not authorized to remove committee members for this club.' });
  }
  const idx = clubCommittee.findIndex((cc) => cc.club_id === cid && cc.user_id === uid && cc.term === term.trim());
  if (idx === -1) return res.status(404).json({ error: 'Committee record not found.' });
  clubCommittee.splice(idx, 1);
  res.json({ message: 'Committee member removed.' });
});

export default router;
