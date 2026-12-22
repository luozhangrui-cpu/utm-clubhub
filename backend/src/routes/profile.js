// Profile Management routes (Sprint 2 — LIU XINGYU)
import { Router } from 'express';
import { clubs, tables, users } from '../store/memory.js';

const router = Router();

router.get('/', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Please choose a user first.' });
  const u = users.find((x) => x.user_id === req.user.user_id);
  const joinedClubs = tables.clubMemberships
    .filter((m) => m.user_id === u.user_id)
    .map((m) => {
      const c = clubs.find((x) => x.club_id === m.club_id);
      return { club_id: m.club_id, club_name: c?.name || 'Unknown', category: c?.category || '', joined_on: m.joined_on };
    });
  const registrations = tables.eventRegistrations
    .filter((r) => r.user_id === u.user_id)
    .map((r) => {
      const ev = tables.publishedEvents.find((e) => e.event_id === r.event_id);
      return { event_id: r.event_id, title: ev?.title || `Event #${r.event_id}`, event_date: ev?.event_date || '', status: r.status };
    });
  const merit = tables.meritRecords.filter((m) => m.user_id === u.user_id);
  const totalMerit = merit.reduce((sum, m) => sum + m.points, 0);

  res.json({
    profile: {
      user_id: u.user_id,
      full_name: u.full_name,
      email: u.email,
      role: u.role,
      faculty: u.faculty || '',
      phone: u.phone || '',
      bio: u.bio || '',
      interests: u.interests || '',
    },
    joined_clubs: joinedClubs,
    registrations,
    total_merit: totalMerit,
    attended_count: tables.attendance.filter((a) => a.user_id === u.user_id).length,
  });
});

router.put('/', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Please choose a user first.' });
  const { full_name, faculty, phone, bio, interests } = req.body || {};
  if (!full_name || !String(full_name).trim()) {
    return res.status(400).json({ error: 'Full name cannot be empty.' });
  }
  if (phone && !/^[0-9+\-\s]{7,20}$/.test(String(phone).trim())) {
    return res.status(400).json({ error: 'Please enter a valid phone number.' });
  }
  const u = users.find((x) => x.user_id === req.user.user_id);
  u.full_name = String(full_name).trim();
  u.faculty = faculty !== undefined ? String(faculty).trim() : u.faculty;
  u.phone = phone !== undefined ? String(phone).trim() : u.phone;
  u.bio = bio !== undefined ? String(bio).trim() : u.bio;
  u.interests = interests !== undefined ? String(interests).trim() : u.interests;

  res.json({ message: 'Profile updated.', profile: u });
});

export default router;
