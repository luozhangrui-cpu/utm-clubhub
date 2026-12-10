// Authentication and Authorisation (Subsystem 1, Module 1) — LIU XINGYU
// UC01 Register Account, UC02 Log In, UC03 Reset Password
import crypto from 'crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as store from './authStore.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'utm-clubhub-dev-secret';
const MAX_FAILED_ATTEMPTS = 5; // FR04
const LOCK_MINUTES = 15;       // FR04
const RESET_MINUTES = 30;      // FR05

const isUtmEmail = (email) => /^[^\s@]+@([a-z0-9-]+\.)*utm\.my$/i.test(String(email || '').trim());

const publicUser = (u) => ({
  user_id: u.user_id,
  full_name: u.full_name,
  email: u.email,
  role: u.role,
  faculty: u.faculty || null,
});

// POST /api/auth/register — UC01 (FR01, FR02)
router.post('/register', async (req, res) => {
  const { full_name, email, password, confirm_password, faculty } = req.body || {};
  if (!full_name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ error: 'Please fill in all required fields.' });
  }
  if (!isUtmEmail(email)) {
    return res.status(400).json({ error: 'Please use your UTM email' });
  }
  if (confirm_password !== undefined && password !== confirm_password) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const existing = await store.findUserByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'This email is already registered' });
  }

  const password_hash = await bcrypt.hash(password, 10);
  const created = await store.createUser({
    full_name,
    email,
    password_hash,
    faculty: faculty?.trim() || null,
  });
  res.status(201).json({
    message: 'Account created successfully. You can now log in.',
    user: publicUser(created),
  });
});

// POST /api/auth/login — UC02 (FR03, FR04, FR06)
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email?.trim() || !password) {
    return res.status(400).json({ error: 'Invalid email or password' });
  }

  const user = await store.findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    const minsLeft = Math.max(1, Math.ceil((new Date(user.locked_until) - Date.now()) / 60000));
    return res.status(423).json({
      error: `Account is locked after ${MAX_FAILED_ATTEMPTS} failed attempts. Try again in ${minsLeft} minute(s).`,
    });
  }

  const ok = await bcrypt.compare(password, user.password_hash || '');
  if (!ok) {
    const result = await store.recordFailedLogin(user.user_id, MAX_FAILED_ATTEMPTS, LOCK_MINUTES);
    if (result.locked) {
      return res.status(423).json({
        error: `Account locked for ${LOCK_MINUTES} minutes after ${MAX_FAILED_ATTEMPTS} failed attempts.`,
      });
    }
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  await store.resetLoginFailures(user.user_id);
  const safeUser = publicUser(user);
  const token = jwt.sign(safeUser, JWT_SECRET, { expiresIn: '2h' });
  res.json({ token, user: safeUser });
});

// POST /api/auth/forgot-password — UC03 step 1 (FR05)
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body || {};
  const genericMsg = 'Check your email. If that address is registered, a reset link has been generated (valid for 30 minutes).';

  if (!email?.trim()) {
    return res.status(400).json({ error: 'Please enter your UTM email.' });
  }

  const user = await store.findUserByEmail(email);
  if (!user) {
    // Return the same message without revealing whether the email exists
    return res.json({ message: genericMsg });
  }

  const token = crypto.randomBytes(32).toString('hex');
  await store.createResetToken(user.user_id, token, RESET_MINUTES);

  // Sprint 1: display the reset link on screen instead of sending real email
  res.json({
    message: genericMsg,
    reset_token: token,
    reset_link: `/authentication?resetToken=${token}`,
  });
});

// POST /api/auth/reset-password — UC03 step 2 (FR05)
router.post('/reset-password', async (req, res) => {
  const { token, new_password, confirm_password } = req.body || {};
  if (!token?.trim()) {
    return res.status(400).json({ error: 'This link has expired' });
  }
  if (!new_password || new_password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (confirm_password !== undefined && new_password !== confirm_password) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  const record = await store.findResetToken(token.trim());
  if (!record || record.used || new Date(record.expires_at) < new Date()) {
    return res.status(400).json({ error: 'This link has expired' });
  }

  const hash = await bcrypt.hash(new_password, 10);
  await store.completePasswordReset(record.reset_id, record.user_id, hash);
  res.json({ message: 'Password updated' });
});

export default router;