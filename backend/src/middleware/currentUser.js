import { users } from '../store/memory.js';

// TEMPORARY until the Authentication module (LIU XINGYU) is merged:
// the front end sends the chosen demo user's id in the X-User-Id header.
// Replace this with JWT verification from the auth module.
export function currentUser(req, _res, next) {
  const id = Number(req.get('X-User-Id'));
  req.user = users.find((u) => u.user_id === id) || null;
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Please choose a user first.' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Only ${roles.join(' or ')} can do this.` });
    }
    next();
  };
}
