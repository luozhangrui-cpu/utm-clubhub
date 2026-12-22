// Event Calendar routes (Sprint 3 — LUO ZHANGRUI)
import { Router } from 'express';
import { clubs, tables } from '../store/memory.js';

const router = Router();

router.get('/', (req, res) => {
  const clubId = req.query.club_id ? Number(req.query.club_id) : null;
  const category = req.query.category ? String(req.query.category).trim().toLowerCase() : '';
  const month = req.query.month ? String(req.query.month).trim() : ''; // YYYY-MM

  const items = tables.publishedEvents
    .filter((ev) => !clubId || ev.club_id === clubId)
    .filter((ev) => !category || (ev.category || '').toLowerCase() === category)
    .filter((ev) => !month || (ev.event_date || '').startsWith(month))
    .map((ev) => {
      const regCount = tables.eventRegistrations.filter((r) => r.event_id === ev.event_id).length;
      return {
        event_id: ev.event_id,
        title: ev.title,
        club_id: ev.club_id,
        club_name: clubs.find((c) => c.club_id === ev.club_id)?.name || 'Unknown',
        category: ev.category || 'General',
        event_date: ev.event_date,
        start_time: ev.start_time,
        end_time: ev.end_time,
        venue: ev.venue,
        registered_count: regCount,
        max_participants: ev.max_participants,
      };
    })
    .sort((a, b) => a.event_date.localeCompare(b.event_date));

  const categories = [...new Set(tables.publishedEvents.map((e) => e.category || 'General'))];
  res.json({ events: items, clubs, categories });
});

export default router;
