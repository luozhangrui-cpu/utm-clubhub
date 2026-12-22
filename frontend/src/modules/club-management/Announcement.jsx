// Announcement and Notification module (Sprint 3 — LIU ZHUOHAN)
import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function Announcement() {
  const [data, setData] = useState({ announcements: [], notifications: [], clubs: [] });
  const [form, setForm] = useState({ club_id: '1', title: '', body: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function load() {
    try { setData(await api('/announcements')); } catch (e) { setErr(e.message); }
  }
  useEffect(() => { load(); }, []);

  async function post(e) {
    e.preventDefault(); setMsg(''); setErr('');
    try {
      const res = await api('/announcements', { method: 'POST', body: form });
      setMsg(`${res.message} (${res.notified_count} members notified)`);
      setForm({ ...form, title: '', body: '' }); load();
    } catch (e2) { setErr(e2.message); }
  }

  async function markRead(id) {
    try { await api(`/announcements/notifications/${id}/read`, { method: 'PUT' }); load(); } catch {}
  }

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-gray-900">Announcement &amp; Notification</h1><p className="text-sm text-gray-500">Post official club announcements and notify all club members instantly.</p></div>
      {msg && <div className="rounded bg-green-50 px-3 py-2 text-sm text-green-700">{msg}</div>}
      {err && <div className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}

      <form onSubmit={post} className="space-y-3 rounded-xl border bg-white p-5">
        <h2 className="font-semibold text-utm">Post New Announcement (Committee / Advisor / HEP)</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <select className="rounded border px-3 py-2 text-sm" value={form.club_id} onChange={(e) => setForm({ ...form, club_id: e.target.value })}>
            {data.clubs.map((c) => <option key={c.club_id} value={c.club_id}>{c.name}</option>)}
          </select>
          <input className="rounded border px-3 py-2 text-sm sm:col-span-2" placeholder="Announcement title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </div>
        <textarea rows={2} className="w-full rounded border px-3 py-2 text-sm" placeholder="Announcement message..." value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required />
        <button className="rounded-lg bg-utm px-4 py-2 text-sm font-semibold text-white">Publish &amp; Notify Members</button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border bg-white p-5">
          <h3 className="font-semibold">Club Announcements</h3>
          {data.announcements.map((a) => (
            <div key={a.announcement_id} className="rounded-lg border p-3">
              <div className="text-xs font-semibold text-utm">{a.club_name} · {a.author_name}</div>
              <div className="font-bold text-gray-900">{a.title}</div>
              <p className="mt-1 text-sm text-gray-600">{a.body}</p>
            </div>
          ))}
        </div>
        <div className="space-y-3 rounded-xl border bg-white p-5">
          <h3 className="font-semibold">My Notifications</h3>
          {data.notifications.length ? data.notifications.map((n) => (
            <div key={n.notification_id} className={`flex items-center justify-between rounded-lg border p-3 text-sm ${n.is_read ? 'bg-gray-50 text-gray-500' : 'bg-red-50/40 font-medium'}`}>
              <span>{n.message}</span>
              {!n.is_read && <button onClick={() => markRead(n.notification_id)} className="text-xs font-semibold text-utm hover:underline">Mark read</button>}
            </div>
          )) : <p className="text-sm text-gray-400">No notifications yet.</p>}
        </div>
      </div>
    </div>
  );
}
