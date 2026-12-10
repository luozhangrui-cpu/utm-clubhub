// Authentication and Authorisation module
// Subsystem: User and Membership Management
// Owner: LIU XINGYU
// Sprint 1 — UC01 Register Account, UC02 Log In, UC03 Reset Password

import { useState } from 'react';
import { api, setCurrentUserId } from '../../api.js';

const inputClass = 'mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-utm focus:outline-none';

const ROLE_MODULES = {
  Student: ['Club Directory', 'QR Attendance (Scan to check in)'],
  Committee: ['Club Directory (Edit club)', 'Event Proposals (Submit)', 'QR Attendance (Generate & Live list)', 'Club Dashboard'],
  Advisor: ['Event Proposals (Advisor review)', 'Club Dashboard (Event breakdown)'],
  HEP: ['Event Proposals (Final approval)', 'Club Dashboard'],
};

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-sm text-gray-600">{label}</span>
      {children}
    </label>
  );
}

// ---------------------------------------------------------------- UC01 Register Account
function RegisterView({ onSwitch }) {
  const [form, setForm] = useState({ full_name: '', email: '', password: '', confirm_password: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setDone('');
    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.');
      return;
    }
    try {
      const res = await api('/auth/register', { method: 'POST', body: form });
      setDone(res.message);
      setForm({ full_name: '', email: '', password: '', confirm_password: '' });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-lg space-y-4 rounded-xl border bg-white p-6">
      <h2 className="text-xl font-semibold">Create your account</h2>
      <p className="text-sm text-gray-500">Use your UTM email address (ending in utm.my or graduate.utm.my).</p>
      <Field label="Full name">
        <input className={inputClass} value={form.full_name} onChange={set('full_name')} required />
      </Field>
      <Field label="UTM email">
        <input type="email" className={inputClass} placeholder="ali@graduate.utm.my" value={form.email} onChange={set('email')} required />
      </Field>
      <Field label="Password">
        <input type="password" className={inputClass} value={form.password} onChange={set('password')} required />
      </Field>
      <Field label="Confirm password">
        <input type="password" className={inputClass} value={form.confirm_password} onChange={set('confirm_password')} required />
      </Field>
      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {done && <p className="rounded bg-green-50 p-3 text-sm text-green-700">{done}</p>}
      <div className="flex gap-3">
        <button className="rounded bg-utm px-5 py-2 font-semibold text-white hover:bg-utm-dark">Sign up</button>
        <button type="button" onClick={() => onSwitch('login')} className="rounded border border-utm px-5 py-2 font-semibold text-utm">
          Back to login
        </button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------- UC02 Log In
function LoginView({ onLoggedIn, onSwitch }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/auth/login', { method: 'POST', body: form });
      localStorage.setItem('clubhub-token', data.token);
      localStorage.setItem('clubhub-auth-user', JSON.stringify(data.user));
      setCurrentUserId(data.user.user_id);
      onLoggedIn(data.user, data.token);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-lg space-y-4 rounded-xl border bg-white p-6">
      <h2 className="text-xl font-semibold">Log in</h2>
      <p className="text-xs text-gray-500">
        Demo accounts (password: <code className="rounded bg-gray-100 px-1">Demo@1234</code>): ali@graduate.utm.my (Student), siti@graduate.utm.my (Committee), hafiz@utm.my (Advisor), rohana.hep@utm.my (HEP).
      </p>
      <Field label="UTM email">
        <input type="email" className={inputClass} value={form.email} onChange={set('email')} required />
      </Field>
      <Field label="Password">
        <input type="password" className={inputClass} value={form.password} onChange={set('password')} required />
      </Field>
      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="flex gap-3">
        <button className="rounded bg-utm px-5 py-2 font-semibold text-white hover:bg-utm-dark">Log in</button>
        <button type="button" onClick={() => onSwitch('register')} className="rounded border border-utm px-5 py-2 font-semibold text-utm">
          Register
        </button>
      </div>
      <div>
        <button type="button" onClick={() => onSwitch('forgot')} className="text-sm text-utm hover:underline">
          Forgot password?
        </button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------- UC03 Reset Password
function ForgotPasswordView({ onSwitch, onOpenReset }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [resetInfo, setResetInfo] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setDone('');
    setResetInfo(null);
    try {
      const data = await api('/auth/forgot-password', { method: 'POST', body: { email } });
      setDone(data.message);
      if (data.reset_token) {
        setResetInfo({ token: data.reset_token, link: data.reset_link });
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-lg space-y-4 rounded-xl border bg-white p-6">
      <h2 className="text-xl font-semibold">Reset your password</h2>
      <p className="text-sm text-gray-500">Enter your UTM email and we will generate a reset link valid for 30 minutes.</p>
      <Field label="UTM email">
        <input type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} required />
      </Field>
      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {done && <p className="rounded bg-green-50 p-3 text-sm text-green-700">{done}</p>}
      {resetInfo && (
        <div className="space-y-2 rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <p className="font-medium">Sprint 1 Demo Reset Link (valid 30 min):</p>
          <p className="break-all font-mono text-xs">{resetInfo.link}</p>
          <button
            type="button"
            onClick={() => onOpenReset(resetInfo.token)}
            className="rounded bg-utm px-3 py-1.5 text-xs font-semibold text-white hover:bg-utm-dark"
          >
            Open reset link
          </button>
        </div>
      )}
      <div className="flex gap-3">
        <button className="rounded bg-utm px-5 py-2 font-semibold text-white hover:bg-utm-dark">Send reset link</button>
        <button type="button" onClick={() => onSwitch('login')} className="rounded border border-utm px-5 py-2 font-semibold text-utm">
          Back to login
        </button>
      </div>
    </form>
  );
}

function ResetPasswordView({ initialToken, onSwitch }) {
  const [token, setToken] = useState(initialToken || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    setDone('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    try {
      const data = await api('/auth/reset-password', {
        method: 'POST',
        body: { token, new_password: newPassword, confirm_password: confirmPassword },
      });
      setDone(data.message);
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-lg space-y-4 rounded-xl border bg-white p-6">
      <h2 className="text-xl font-semibold">Set a new password</h2>
      <Field label="Reset token">
        <input className={inputClass} value={token} onChange={(e) => setToken(e.target.value)} required />
      </Field>
      <Field label="New password">
        <input type="password" className={inputClass} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
      </Field>
      <Field label="Confirm new password">
        <input type="password" className={inputClass} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
      </Field>
      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {done && <p className="rounded bg-green-50 p-3 text-sm text-green-700">{done}</p>}
      <div className="flex gap-3">
        <button className="rounded bg-utm px-5 py-2 font-semibold text-white hover:bg-utm-dark">Update password</button>
        <button type="button" onClick={() => onSwitch('login')} className="rounded border border-utm px-5 py-2 font-semibold text-utm">
          Back to login
        </button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------- Main Page
export default function Authentication() {
  const [mode, setMode] = useState('login');
  const [resetToken, setResetToken] = useState('');
  const [authUser, setAuthUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('clubhub-auth-user') || 'null');
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('clubhub-token') || '');

  function handleLogout() {
    localStorage.removeItem('clubhub-token');
    localStorage.removeItem('clubhub-auth-user');
    setAuthUser(null);
    setToken('');
    setMode('login');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Authentication</h1>
        <p className="text-gray-600">Register with a UTM email, log in with role-based access, or reset your password.</p>
      </div>

      {authUser ? (
        <div className="max-w-xl space-y-4 rounded-xl border bg-white p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">Welcome, {authUser.full_name}</h2>
              <p className="text-sm text-gray-600">{authUser.email}</p>
            </div>
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
              {authUser.role}
            </span>
          </div>

          <div className="border-t pt-4">
            <h3 className="mb-2 text-sm font-semibold text-gray-700">Pages available for your role ({authUser.role}):</h3>
            <ul className="space-y-1 text-sm text-gray-700">
              {(ROLE_MODULES[authUser.role] || []).map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>

          {token && (
            <p className="truncate rounded bg-gray-50 p-2 font-mono text-xs text-gray-500">
              JWT active: {token.slice(0, 42)}...
            </p>
          )}

          <button onClick={handleLogout} className="rounded border border-utm px-4 py-2 text-sm font-semibold text-utm">
            Log out
          </button>
        </div>
      ) : (
        <>
          {mode === 'login' && (
            <LoginView
              onLoggedIn={(u, t) => {
                setAuthUser(u);
                setToken(t);
              }}
              onSwitch={setMode}
            />
          )}
          {mode === 'register' && <RegisterView onSwitch={setMode} />}
          {mode === 'forgot' && (
            <ForgotPasswordView
              onSwitch={setMode}
              onOpenReset={(tok) => {
                setResetToken(tok);
                setMode('reset');
              }}
            />
          )}
          {mode === 'reset' && <ResetPasswordView initialToken={resetToken} onSwitch={setMode} />}
        </>
      )}
    </div>
  );
}