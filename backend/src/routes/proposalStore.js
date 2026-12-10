// Data access for the Event Proposal and Approval module.
// Uses MySQL when it is configured, otherwise the in-memory demo store.
import { db } from '../db.js';
import { clubs, clubCommittee, tables, users } from '../store/memory.js';

const mem = { proposals: [], reviews: [], notifications: [] };
let nextId = 1;

function seedDemo() {
  const inDays = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  mem.proposals.push(
    {
      proposal_id: nextId++, club_id: 1, submitted_by: 2, title: 'Tech Talk: AI Careers 2027',
      description: 'Alumni from industry share how AI is changing software jobs.', event_date: inDays(30),
      start_time: '14:00', end_time: '17:00', venue: 'Dewan Seminar, MJIIT', expected_participants: 80,
      budget: 500, status: 'Pending Advisor', submitted_at: new Date().toISOString(),
    },
    {
      proposal_id: nextId++, club_id: 1, submitted_by: 2, title: 'SOF-EA Futsal Night',
      description: 'Friendly futsal games between SE batches.', event_date: inDays(40),
      start_time: '20:00', end_time: '23:00', venue: 'UTM KL Sports Hall', expected_participants: 40,
      budget: 300, status: 'Pending HEP', submitted_at: new Date().toISOString(),
    },
  );
  mem.reviews.push({ review_id: 1, proposal_id: 2, reviewer_id: 3, level: 'Advisor', decision: 'Approve', comment: 'Looks good.', reviewed_at: new Date().toISOString() });
  const sampleEvents = [
    ['SOF-EA Python Workshop', '2026-06-10', [1, 2]],
    ['Tech Talk: Building for the Web', '2026-11-14', [1, 2, 5, 6]],
    ['SOF-EA Design Clinic', '2026-11-21', []],
  ];
  for (const [title, event_date, attendeeIds] of sampleEvents) {
    const proposal_id = nextId++;
    mem.proposals.push({
      proposal_id, club_id: 1, submitted_by: 2, title, event_date,
      description: 'Sprint 1 dashboard sample event.',
      start_time: '14:00', end_time: '16:00', venue: 'UTM KL',
      expected_participants: 20, budget: 0, status: 'Approved',
      submitted_at: `${event_date}T00:00:00.000Z`,
    });
    tables.attendance.push(...attendeeIds.map((user_id) => ({ event_id: proposal_id, user_id })));
  }
}
if (!db) seedDemo();

const withClub = (p) => ({ ...p, club_name: clubs.find((c) => c.club_id === p.club_id)?.name });

// ---------------------------------------------------------------- clubs and roles
export async function committeeClubIds(userId) {
  if (db) {
    const [rows] = await db.query('SELECT club_id FROM club_committee WHERE user_id = ?', [userId]);
    return rows.map((r) => r.club_id);
  }
  return clubCommittee.filter((c) => c.user_id === userId).map((c) => c.club_id);
}

export async function advisorClubIds(userId) {
  if (db) {
    const [rows] = await db.query('SELECT club_id FROM clubs WHERE advisor_id = ?', [userId]);
    return rows.map((r) => r.club_id);
  }
  return clubs.filter((c) => c.advisor_id === userId).map((c) => c.club_id);
}

export async function clubById(clubId) {
  if (db) {
    const [rows] = await db.query('SELECT * FROM clubs WHERE club_id = ?', [clubId]);
    return rows[0] || null;
  }
  return clubs.find((c) => c.club_id === clubId) || null;
}

export async function hepUserIds() {
  if (db) {
    const [rows] = await db.query("SELECT user_id FROM users WHERE role = 'HEP'");
    return rows.map((r) => r.user_id);
  }
  return users.filter((u) => u.role === 'HEP').map((u) => u.user_id);
}

// ---------------------------------------------------------------- proposals
export async function listProposals({ clubIds, status }) {
  if (db) {
    const where = [];
    const args = [];
    if (clubIds) {
      if (!clubIds.length) return [];
      where.push(`p.club_id IN (${clubIds.map(() => '?').join(',')})`);
      args.push(...clubIds);
    }
    if (status) {
      where.push('p.status = ?');
      args.push(status);
    }
    const [rows] = await db.query(
      `SELECT p.*, c.name AS club_name FROM event_proposals p JOIN clubs c ON c.club_id = p.club_id
       ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY p.submitted_at DESC`,
      args,
    );
    return rows;
  }
  return mem.proposals
    .filter((p) => (!clubIds || clubIds.includes(p.club_id)) && (!status || p.status === status))
    .map(withClub)
    .reverse();
}

export async function getProposal(id) {
  if (db) {
    const [rows] = await db.query(
      'SELECT p.*, c.name AS club_name FROM event_proposals p JOIN clubs c ON c.club_id = p.club_id WHERE p.proposal_id = ?',
      [id],
    );
    if (!rows[0]) return null;
    const [reviews] = await db.query('SELECT * FROM proposal_reviews WHERE proposal_id = ? ORDER BY reviewed_at', [id]);
    return { ...rows[0], reviews };
  }
  const p = mem.proposals.find((x) => x.proposal_id === id);
  return p ? { ...withClub(p), reviews: mem.reviews.filter((r) => r.proposal_id === id) } : null;
}

export async function createProposal(data) {
  if (db) {
    const [res] = await db.query(
      `INSERT INTO event_proposals (club_id, submitted_by, title, description, event_date, start_time, end_time,
       venue, expected_participants, budget, status) VALUES (?,?,?,?,?,?,?,?,?,?, 'Pending Advisor')`,
      [data.club_id, data.submitted_by, data.title, data.description, data.event_date, data.start_time,
        data.end_time, data.venue, data.expected_participants, data.budget],
    );
    return getProposal(res.insertId);
  }
  const p = { proposal_id: nextId++, ...data, status: 'Pending Advisor', submitted_at: new Date().toISOString() };
  mem.proposals.push(p);
  return getProposal(p.proposal_id);
}

export async function saveReview({ proposalId, reviewerId, level, decision, comment, newStatus }) {
  if (db) {
    await db.query(
      'INSERT INTO proposal_reviews (proposal_id, reviewer_id, level, decision, comment) VALUES (?,?,?,?,?)',
      [proposalId, reviewerId, level, decision, comment],
    );
    await db.query('UPDATE event_proposals SET status = ? WHERE proposal_id = ?', [newStatus, proposalId]);
    return getProposal(proposalId);
  }
  mem.reviews.push({ review_id: mem.reviews.length + 1, proposal_id: proposalId, reviewer_id: reviewerId, level, decision, comment, reviewed_at: new Date().toISOString() });
  mem.proposals.find((p) => p.proposal_id === proposalId).status = newStatus;
  return getProposal(proposalId);
}

// ---------------------------------------------------------------- notifications (in-system; email comes later)
export async function notify(userIds, message) {
  if (db) {
    for (const id of userIds) await db.query('INSERT INTO notifications (user_id, message) VALUES (?, ?)', [id, message]);
    return;
  }
  for (const id of userIds) {
    mem.notifications.push({ notification_id: mem.notifications.length + 1, user_id: id, message, is_read: false, created_at: new Date().toISOString() });
  }
}

export async function notificationsFor(userId) {
  if (db) {
    const [rows] = await db.query('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20', [userId]);
    return rows;
  }
  return mem.notifications.filter((n) => n.user_id === userId).reverse().slice(0, 20);
}
