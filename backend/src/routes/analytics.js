// Participation Analytics routes (Sprint 2 — YU HANG)
import { Router } from 'express';
import { clubs, tables, users } from '../store/memory.js';
import { requireRole } from '../middleware/currentUser.js';

const router = Router();

router.get('/participation', requireRole('Committee', 'Advisor', 'HEP'), (req, res) => {
  const clubId = req.query.club_id ? Number(req.query.club_id) : null;
  const events = tables.publishedEvents.filter((e) => !clubId || e.club_id === clubId);

  let totalRegs = 0;
  let totalCheckins = 0;
  let totalMerit = 0;
  const facultyMap = new Map();

  const per_event = events.map((ev) => {
    const regs = tables.eventRegistrations.filter((r) => r.event_id === ev.event_id);
    const checkins = tables.attendance.filter((a) => a.event_id === ev.event_id);
    const merits = tables.meritRecords.filter((m) => m.event_id === ev.event_id);
    const club = clubs.find((c) => c.club_id === ev.club_id);

    totalRegs += regs.length;
    totalCheckins += checkins.length;
    const evMerit = merits.reduce((s, m) => s + m.points, 0);
    totalMerit += evMerit;

    for (const r of regs) {
      const fac = users.find((u) => u.user_id === r.user_id)?.faculty || 'Other';
      const cur = facultyMap.get(fac) || { faculty: fac, registered: 0, checked_in: 0 };
      cur.registered += 1;
      facultyMap.set(fac, cur);
    }
    for (const a of checkins) {
      const fac = users.find((u) => u.user_id === a.user_id)?.faculty || 'Other';
      const cur = facultyMap.get(fac) || { faculty: fac, registered: 0, checked_in: 0 };
      cur.checked_in += 1;
      facultyMap.set(fac, cur);
    }

    const conversion_rate = regs.length > 0 ? Math.round((checkins.length / regs.length) * 100) : 0;
    return {
      event_id: ev.event_id,
      title: ev.title,
      club_name: club?.name || 'Unknown',
      event_date: ev.event_date,
      max_participants: ev.max_participants,
      registered: regs.length,
      checked_in: checkins.length,
      conversion_rate,
      merit_awarded: evMerit,
    };
  });

  res.json({
    summary: {
      total_events: events.length,
      total_registrations: totalRegs,
      total_checkins: totalCheckins,
      conversion_rate: totalRegs > 0 ? Math.round((totalCheckins / totalRegs) * 100) : 0,
      total_merit_awarded: totalMerit,
    },
    per_event,
    by_faculty: Array.from(facultyMap.values()),
    clubs,
  });
});

export default router;
