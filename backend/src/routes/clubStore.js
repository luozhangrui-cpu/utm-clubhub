// Data access for the Club Directory and Profile module.
// Uses MySQL when it is configured, otherwise the in-memory demo store.
import { db } from '../db.js';
import { clubs, clubCommittee, users } from '../store/memory.js';
import { listProposals } from './proposalStore.js';

const withAdvisor = (c) => {
  const advisor = users.find((u) => u.user_id === c.advisor_id);
  return { ...c, advisor_name: advisor?.full_name || null, advisor_email: advisor?.email || null };
};

// ---------------------------------------------------------------- UC04
export async function searchClubs({ keyword, category }) {
  const q = (keyword || '').trim().toLowerCase();
  if (db) {
    const where = ['is_active = TRUE'];
    const args = [];
    if (q) {
      where.push('(LOWER(name) LIKE ? OR LOWER(description) LIKE ?)');
      args.push(`%${q}%`, `%${q}%`);
    }
    if (category) {
      where.push('category = ?');
      args.push(category);
    }
    const [rows] = await db.query(
      `SELECT club_id, name, category, description, logo_url FROM clubs WHERE ${where.join(' AND ')} ORDER BY name`,
      args,
    );
    return rows;
  }
  return clubs
    .filter((c) => c.is_active)
    .filter((c) => !q || c.name.toLowerCase().includes(q) || (c.description || '').toLowerCase().includes(q))
    .filter((c) => !category || c.category === category)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function categories() {
  if (db) {
    const [rows] = await db.query('SELECT DISTINCT category FROM clubs WHERE is_active = TRUE ORDER BY category');
    return rows.map((r) => r.category);
  }
  return [...new Set(clubs.filter((c) => c.is_active).map((c) => c.category))].sort();
}

// ---------------------------------------------------------------- UC05
export async function getClub(clubId) {
  if (db) {
    const [rows] = await db.query(
      `SELECT c.*, u.full_name AS advisor_name, u.email AS advisor_email
       FROM clubs c LEFT JOIN users u ON u.user_id = c.advisor_id WHERE c.club_id = ?`,
      [clubId],
    );
    return rows[0] || null;
  }
  const c = clubs.find((x) => x.club_id === clubId);
  return c ? withAdvisor(c) : null;
}

// Past events are approved proposals of this club whose date has already passed.
export async function pastEvents(clubId) {
  const today = new Date().toISOString().slice(0, 10);
  const approved = await listProposals({ clubIds: [clubId], status: 'Approved' });
  return approved
    .filter((p) => String(p.event_date).slice(0, 10) < today)
    .map((p) => ({ proposal_id: p.proposal_id, title: p.title, event_date: String(p.event_date).slice(0, 10), venue: p.venue }))
    .sort((a, b) => b.event_date.localeCompare(a.event_date));
}

export async function isCommitteeOf(userId, clubId) {
  if (db) {
    const [rows] = await db.query('SELECT 1 FROM club_committee WHERE user_id = ? AND club_id = ? LIMIT 1', [userId, clubId]);
    return rows.length > 0;
  }
  return clubCommittee.some((c) => c.user_id === userId && c.club_id === clubId);
}

// ---------------------------------------------------------------- UC06
export async function updateClub(clubId, { description, logo_url, contact_email }) {
  if (db) {
    await db.query('UPDATE clubs SET description = ?, logo_url = ?, contact_email = ? WHERE club_id = ?', [
      description, logo_url, contact_email, clubId,
    ]);
    return getClub(clubId);
  }
  const c = clubs.find((x) => x.club_id === clubId);
  Object.assign(c, { description, logo_url, contact_email });
  return withAdvisor(c);
}
