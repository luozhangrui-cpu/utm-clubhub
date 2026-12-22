// Announcement and Notification routes (Sprint 3 — LIU ZHUOHAN)
import { Router } from 'express';
import { clubCommittee, clubs, tables, users } from '../store/memory.js';
import { requireRole } from '../middleware/currentUser.js';

const router = Router();
let nextAnnId = 100;
let nextNotifId = 100;

function canPostForClub(user, clubId) {
  if (user.role === 'HEP') return true;
  if (user.role === 'Advisor') return clubs.some((c) => c.club_id === clubId && c.advisor_id === user.user_id);
  if (user.role === 'Committee') return clubCommittee.some((cc) => cc.club_id === clubId && cc.user_id === user.user_id);
  return false;
}

router.get('/', (req, res) => {
  const clubId = req.query.club_id ? Number(req.query.club_id) : null;
  const list = tables.announcements
    .filter((a) => !clubId || a.club_id === clubId)
    .map((a) => ({
      ...a,
      club_name: clubs.find((c) => c.club_id === a.club_id)?.name || 'Unknown',
      author_name: users.find((u) => u.user_id === a.posted_by)?.full_name || 'Unknown',
    }));
  const myNotifications = req.user
    ? tables.userNotifications.filter((n) => n.user_id === req.user.user_id)
    : [];
  res.json({ announcements: list, notifications: myNotifications, clubs });
});

router.post('/', requireRole('Committee', 'Advisor', 'HEP'), (req, res) => {
  const { club_id, title, body } = req.body || {};
  const cid = Number(club_id);
  if (!cid || !title?.trim() || !body?.trim()) {
    return res.status(400).json({ error: 'club_id, title, and body are required.' });
  }
  if (!canPostForClub(req.user, cid)) {
    return res.status(403).json({ error: 'You can only post announcements for your own club.' });
  }
  const club = clubs.find((c) => c.club_id === cid);
  const ann = {
    announcement_id: nextAnnId++,
    club_id: cid,
    posted_by: req.user.user_id,
    title: title.trim(),
    body: body.trim(),
    created_at: new Date().toISOString(),
  };
  tables.announcements.unshift(ann);

  // Notify all members of this club
  const members = tables.clubMemberships.filter((m) => m.club_id === cid);
  for (const m of members) {
    tables.userNotifications.unshift({
      notification_id: nextNotifId++,
      user_id: m.user_id,
      message: `[${club?.name || 'Club'}] ${ann.title}`,
      is_read: false,
      created_at: ann.created_at,
    });
  }
  res.status(201).json({ message: 'Announcement posted and members notified.', announcement: ann, notified_count: members.length });
});

router.put('/notifications/:id/read', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Please choose a user first.' });
  const n = tables.userNotifications.find((x) => x.notification_id === Number(req.params.id) && x.user_id === req.user.user_id);
  if (!n) return res.status(404).json({ error: 'Notification not found.' });
  n.is_read = true;
  res.json({ message: 'Marked as read.', notification: n });
});

export default router;
