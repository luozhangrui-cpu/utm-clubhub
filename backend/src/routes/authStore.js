// Data access for the Authentication and Authorisation module (Subsystem 1, Module 1)
// Owner: LIU XINGYU — UC01 Register Account, UC02 Log In, UC03 Reset Password
// Supports MySQL when configured, otherwise falls back to the in-memory demo store.
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { users } from '../store/memory.js';

const memResets = [];
let nextResetId = 1;

// Demo mode: give the 4 sample users in memory.js a default password hash ("Demo@1234")
// so existing modules using X-User-Id keep working while UC02/UC03 can be tested.
if (!db) {
  const demoHash = bcrypt.hashSync('Demo@1234', 10);
  for (const u of users) {
    if (!u.password_hash) u.password_hash = demoHash;
    if (u.failed_attempts === undefined) u.failed_attempts = 0;
    if (u.locked_until === undefined) u.locked_until = null;
  }
}

export async function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase();
  if (db) {
    const [rows] = await db.query('SELECT * FROM users WHERE LOWER(email) = ?', [normalized]);
    return rows[0] || null;
  }
  return users.find((u) => u.email.toLowerCase() === normalized) || null;
}

export async function findUserById(userId) {
  if (db) {
    const [rows] = await db.query('SELECT * FROM users WHERE user_id = ?', [userId]);
    return rows[0] || null;
  }
  return users.find((u) => u.user_id === userId) || null;
}

export async function createUser({ full_name, email, password_hash, faculty = null }) {
  const normalized = email.trim().toLowerCase();
  if (db) {
    const [res] = await db.query(
      `INSERT INTO users (full_name, email, password_hash, role, faculty)
       VALUES (?, ?, ?, 'Student', ?)`,
      [full_name.trim(), normalized, password_hash, faculty],
    );
    return findUserById(res.insertId);
  }
  const nextUserId = users.reduce((max, u) => Math.max(max, u.user_id), 0) + 1;
  const user = {
    user_id: nextUserId,
    full_name: full_name.trim(),
    email: normalized,
    password_hash,
    role: 'Student',
    faculty,
    failed_attempts: 0,
    locked_until: null,
    created_at: new Date().toISOString(),
  };
  users.push(user);
  return user;
}

export async function recordFailedLogin(userId, maxAttempts = 5, lockMinutes = 15) {
  if (db) {
    const user = await findUserById(userId);
    const attempts = (user?.failed_attempts || 0) + 1;
    if (attempts >= maxAttempts) {
      await db.query(
        'UPDATE users SET failed_attempts = ?, locked_until = DATE_ADD(NOW(), INTERVAL ? MINUTE) WHERE user_id = ?',
        [attempts, lockMinutes, userId],
      );
      return { locked: true, attempts };
    }
    await db.query('UPDATE users SET failed_attempts = ? WHERE user_id = ?', [attempts, userId]);
    return { locked: false, attempts };
  }

  const user = users.find((u) => u.user_id === userId);
  if (!user) return { locked: false, attempts: 0 };
  user.failed_attempts = (user.failed_attempts || 0) + 1;
  if (user.failed_attempts >= maxAttempts) {
    user.locked_until = new Date(Date.now() + lockMinutes * 60 * 1000).toISOString();
    return { locked: true, attempts: user.failed_attempts };
  }
  return { locked: false, attempts: user.failed_attempts };
}

export async function resetLoginFailures(userId) {
  if (db) {
    await db.query('UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE user_id = ?', [userId]);
    return;
  }
  const user = users.find((u) => u.user_id === userId);
  if (user) {
    user.failed_attempts = 0;
    user.locked_until = null;
  }
}

export async function createResetToken(userId, token, validMinutes = 30) {
  if (db) {
    await db.query(
      'INSERT INTO password_resets (user_id, token, expires_at, used) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE), FALSE)',
      [userId, token, validMinutes],
    );
    return;
  }
  memResets.push({
    reset_id: nextResetId++,
    user_id: userId,
    token,
    expires_at: new Date(Date.now() + validMinutes * 60 * 1000).toISOString(),
    used: false,
  });
}

export async function findResetToken(token) {
  if (db) {
    const [rows] = await db.query('SELECT * FROM password_resets WHERE token = ?', [token]);
    return rows[0] || null;
  }
  return memResets.find((r) => r.token === token) || null;
}

export async function completePasswordReset(resetId, userId, newPasswordHash) {
  if (db) {
    await db.query(
      'UPDATE users SET password_hash = ?, failed_attempts = 0, locked_until = NULL WHERE user_id = ?',
      [newPasswordHash, userId],
    );
    await db.query('UPDATE password_resets SET used = TRUE WHERE reset_id = ?', [resetId]);
    return;
  }
  const user = users.find((u) => u.user_id === userId);
  if (user) {
    user.password_hash = newPasswordHash;
    user.failed_attempts = 0;
    user.locked_until = null;
  }
  const record = memResets.find((r) => r.reset_id === resetId);
  if (record) record.used = true;
}