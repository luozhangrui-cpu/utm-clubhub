// Report Generation and Export routes (Sprint 3 — YU HANG)
import { Router } from 'express';
import { clubs, tables } from '../store/memory.js';
import { requireRole } from '../middleware/currentUser.js';

const router = Router();

function buildRows(clubId) {
  return tables.publishedEvents
    .filter((e) => !clubId || e.club_id === clubId)
    .map((ev) => {
      const club = clubs.find((c) => c.club_id === ev.club_id)?.name || 'Unknown';
      const regs = tables.eventRegistrations.filter((r) => r.event_id === ev.event_id).length;
      const checkins = tables.attendance.filter((a) => a.event_id === ev.event_id).length;
      const merit = tables.meritRecords.filter((m) => m.event_id === ev.event_id).reduce((s, m) => s + m.points, 0);
      const rate = regs > 0 ? Math.round((checkins / regs) * 100) : 0;
      return { event_id: ev.event_id, club, title: ev.title, date: ev.event_date, registered: regs, checked_in: checkins, conversion_pct: rate, merit_points: merit };
    });
}

router.get('/summary', requireRole('Committee', 'Advisor', 'HEP'), (req, res) => {
  const clubId = req.query.club_id ? Number(req.query.club_id) : null;
  res.json({ rows: buildRows(clubId), clubs, generated_at: new Date().toISOString() });
});

router.get('/export', requireRole('Committee', 'Advisor', 'HEP'), (req, res) => {
  const clubId = req.query.club_id ? Number(req.query.club_id) : null;
  const rows = buildRows(clubId);
  const header = 'Event ID,Club,Title,Date,Registered,Checked In,Conversion %,Merit Points';
  const lines = rows.map((r) => `${r.event_id},"${r.club}","${r.title}",${r.date},${r.registered},${r.checked_in},${r.conversion_pct}%,${r.merit_points}`);
  const csv = [header, ...lines].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="utm-clubhub-report.csv"');
  res.send(csv);
});

export default router;
