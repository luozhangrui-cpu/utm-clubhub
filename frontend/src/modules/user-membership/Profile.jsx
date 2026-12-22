// Profile Management module (Sprint 2 — LIU XINGYU)
import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function Profile() {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ full_name: '', faculty: '', phone: '', bio: '', interests: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function load() {
    setErr('');
    try {
      const res = await api('/profile');
      setData(res);
      setForm({
        full_name: res.profile.full_name || '',
        faculty: res.profile.faculty || '',
        phone: res.profile.phone || '',
        bio: res.profile.bio || '',
        interests: res.profile.interests || '',
      });
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const res = await api('/profile', { method: 'PUT', body: form });
      setMsg(res.message);
      load();
    } catch (e2) {
      setErr(e2.message);
    }
  }

  if (!data && err) return <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{err}</div>;
  if (!data) return <p className="text-gray-500">Loading profile...</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile Management</h1>
        <p className="text-sm text-gray-500">Update your personal details and review your UTM ClubHub participation summary.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-4"><div className="text-xs text-gray-500">Joined Clubs</div><div className="mt-1 text-2xl font-bold text-utm">{data.joined_clubs.length}</div></div>
        <div className="rounded-xl border bg-white p-4"><div className="text-xs text-gray-500">Registered Events</div><div className="mt-1 text-2xl font-bold text-utm">{data.registrations.length}</div></div>
        <div className="rounded-xl border bg-white p-4"><div className="text-xs text-gray-500">Total Merit Points</div><div className="mt-1 text-2xl font-bold text-utm">{data.total_merit}</div></div>
      </div>

      <form onSubmit={save} className="space-y-4 rounded-xl border bg-white p-5">
        <h2 className="font-semibold text-gray-900">Edit Profile ({data.profile.email} · {data.profile.role})</h2>
        {msg && <div className="rounded bg-green-50 px-3 py-2 text-sm text-green-700">{msg}</div>}
        {err && <div className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm"><span className="text-gray-700">Full Name</span><input className="mt-1 w-full rounded border px-3 py-2" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required /></label>
          <label className="block text-sm"><span className="text-gray-700">Faculty</span><input className="mt-1 w-full rounded border px-3 py-2" value={form.faculty} onChange={(e) => setForm({ ...form, faculty: e.target.value })} /></label>
          <label className="block text-sm"><span className="text-gray-700">Phone</span><input className="mt-1 w-full rounded border px-3 py-2" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="012-3456789" /></label>
          <label className="block text-sm"><span className="text-gray-700">Interests</span><input className="mt-1 w-full rounded border px-3 py-2" value={form.interests} onChange={(e) => setForm({ ...form, interests: e.target.value })} placeholder="AI, Robotics, Sports" /></label>
        </div>
        <label className="block text-sm"><span className="text-gray-700">Bio</span><textarea rows={2} className="mt-1 w-full rounded border px-3 py-2" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
        <button className="rounded-lg bg-utm px-4 py-2 text-sm font-semibold text-white hover:opacity-90">Save Profile</button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border bg-white p-5">
          <h3 className="font-semibold">My Clubs</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {data.joined_clubs.length ? data.joined_clubs.map((c) => (
              <li key={c.club_id} className="flex justify-between border-b pb-1"><span>{c.club_name}</span><span className="text-gray-500">Joined {c.joined_on}</span></li>
            )) : <li className="text-gray-400">No clubs joined yet.</li>}
          </ul>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <h3 className="font-semibold">My Event Registrations</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {data.registrations.length ? data.registrations.map((r) => (
              <li key={r.event_id} className="flex justify-between border-b pb-1"><span>{r.title}</span><span className="text-green-700">{r.status}</span></li>
            )) : <li className="text-gray-400">No event registrations yet.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
