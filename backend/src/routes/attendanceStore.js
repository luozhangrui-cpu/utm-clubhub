// Data access for the QR Attendance module.
// Uses MySQL when it is configured, otherwise the in-memory demo store.
// Module: QR Attendance (Subsystem 4, Module 1) — LIU LIKAI
// Use cases: UC10 Generate Event QR Code, UC11 Check In by QR, UC12 View Live Attendance
import { db } from '../db.js';
import { users } from '../store/memory.js';

const mem = { qrCodes: [], records: [] };
let nextQrId = 1;
let nextRecordId = 1;

// ---------------------------------------------------------------- QR codes (UC10)
export async function getQr(proposalId) {
  if (db) {
    const [rows] = await db.query('SELECT qr_id, event_id AS proposal_id, token, valid_from, valid_until, created_by FROM event_qr_codes WHERE event_id = ?', [proposalId]);
    return rows[0] || null;
  }
  return mem.qrCodes.find((q) => q.proposal_id === proposalId) || null;
}

export async function findQrByToken(token) {
  if (db) {
    const [rows] = await db.query('SELECT qr_id, event_id AS proposal_id, token, valid_from, valid_until, created_by FROM event_qr_codes WHERE token = ?', [token]);
    return rows[0] || null;
  }
  return mem.qrCodes.find((q) => q.token === token) || null;
}

// One QR code per event: the token stays the same, only the active window is refreshed.
export async function saveQr({ proposalId, token, validFrom, validUntil, createdBy }) {
  if (db) {
    await db.query(
      `INSERT INTO event_qr_codes (event_id, token, valid_from, valid_until, created_by) VALUES (?,?,?,?,?)
       ON DUPLICATE KEY UPDATE valid_from = VALUES(valid_from), valid_until = VALUES(valid_until), created_by = VALUES(created_by)`,
      [proposalId, token, validFrom, validUntil, createdBy],
    );
    return getQr(proposalId);
  }
  const existing = mem.qrCodes.find((q) => q.proposal_id === proposalId);
  if (existing) {
    Object.assign(existing, { valid_from: validFrom, valid_until: validUntil, created_by: createdBy });
    return existing;
  }
  const qr = {
    qr_id: nextQrId++, proposal_id: proposalId, token, valid_from: validFrom, valid_until: validUntil,
    created_by: createdBy, created_at: new Date().toISOString(),
  };
  mem.qrCodes.push(qr);
  return qr;
}

// ---------------------------------------------------------------- check-in (UC11)
// Returns { created: false } when the student has already checked in to this event.
export async function addCheckIn(proposalId, userId) {
  if (db) {
    try {
      const [res] = await db.query("INSERT INTO attendance (event_id, user_id, method) VALUES (?, ?, 'QR')", [proposalId, userId]);
      const [rows] = await db.query('SELECT checkin_time AS checked_in_at FROM attendance WHERE attendance_id = ?', [res.insertId]);
      return { created: true, checked_in_at: rows[0].checked_in_at };
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') return { created: false };
      throw err;
    }
  }
  if (mem.records.some((r) => r.proposal_id === proposalId && r.user_id === userId)) return { created: false };
  const record = { attendance_id: nextRecordId++, proposal_id: proposalId, user_id: userId, checked_in_at: new Date().toISOString() };
  mem.records.push(record);
  return { created: true, checked_in_at: record.checked_in_at };
}

export async function listCheckInsByUser(userId) {
  if (db) {
    const [rows] = await db.query('SELECT attendance_id, event_id AS proposal_id, user_id, checkin_time AS checked_in_at FROM attendance WHERE user_id = ? ORDER BY checkin_time DESC', [userId]);
    return rows;
  }
  return mem.records.filter((r) => r.user_id === userId).reverse();
}

// ---------------------------------------------------------------- attendance list (UC12)
export async function listAttendance(proposalId) {
  if (db) {
    const [rows] = await db.query(
      `SELECT a.attendance_id, a.user_id, a.checkin_time AS checked_in_at, u.full_name, u.email, u.faculty
       FROM attendance a JOIN users u ON u.user_id = a.user_id
       WHERE a.event_id = ? ORDER BY a.checkin_time`,
      [proposalId],
    );
    return rows;
  }
  return mem.records
    .filter((r) => r.proposal_id === proposalId)
    .map((r) => {
      const u = users.find((x) => x.user_id === r.user_id);
      return { attendance_id: r.attendance_id, user_id: r.user_id, checked_in_at: r.checked_in_at, full_name: u?.full_name, email: u?.email, faculty: u?.faculty };
    });
}