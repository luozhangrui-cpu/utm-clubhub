// Committee Management module (Sprint 2 — LIU ZHUOHAN)
import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function Committee() {
  const [data, setData] = useState({ committees: [], clubs: [], users: [] });
  const [clubFilter, setClubFilter] = useState('');
  const [form, setForm] = useState({ club_id: '1', user_id: '1', position: 'Treasurer', term: '2026/2027' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function load(cid = clubFilter) {
    try {
      const q = cid ? `?club_id=${cid}` : '';
      setData(await api(`/committees${q}`));
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => { load(); }, [clubFilter]);

  async function addMember(e) {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const res = await api('/committees', { method: 'POST', body: form });
      setMsg(res.message);
      load();
    } catch (e2) { setErr(e2.message); }
  }

  async function removeMember(c) {
    setMsg(''); setErr('');
    try {
      const res = await api('/committees', { method: 'DELETE', body: { club_id: c.club_id, user_id: c.user_id, term: c.term } });
      setMsg(res.message);
      load();
    } catch (e2) { setErr(e2.message); }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Committee Management</h1>
          <p className="text-sm text-gray-500">Assign and manage club committee positions per academic term.</p>
        </div>
        <select className="rounded border bg-white px-3 py-2 text-sm" value={clubFilter} onChange={(e) => setClubFilter(e.target.value)}>
          <option value="">All Clubs</option>
          {data.clubs.map((c) => <option key={c.club_id} value={c.club_id}>{c.name}</option>)}
        </select>
      </div>

      {msg && <div className="rounded bg-green-50 px-3 py-2 text-sm text-green-700">{msg}</div>}
      {err && <div className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}

      <form onSubmit={addMember} className="grid gap-3 rounded-xl border bg-white p-5 sm:grid-cols-5">
        <select className="rounded border px-2 py-2 text-sm" value={form.club_id} onChange={(e) => setForm({ ...form, club_id: e.target.value })}>
          {data.clubs.map((c) => <option key={c.club_id} value={c.club_id}>{c.name}</option>)}
        </select>
        <select className="rounded border px-2 py-2 text-sm" value={form.user_id} onChange={(e) => setForm({ ...form, user_id: e.target.value })}>
          {data.users.map((u) => <option key={u.user_id} value={u.user_id}>{u.full_name} ({u.role})</option>)}
        </select>
        <input className="rounded border px-2 py-2 text-sm" placeholder="Position" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} required />
        <input className="rounded border px-2 py-2 text-sm" placeholder="Term (e.g. 2026/2027)" value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })} required />
        <button className="rounded-lg bg-utm px-3 py-2 text-sm font-semibold text-white hover:opacity-90">Add Committee</button>
      </form>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr><th className="px-4 py-3">Club</th><th className="px-4 py-3">Member</th><th className="px-4 py-3">Position</th><th className="px-4 py-3">Term</th><th className="px-4 py-3">Action</th></tr>
          </thead>
          <tbody className="divide-y">
            {data.committees.map((c) => (
              <tr key={`${c.club_id}-${c.user_id}-${c.term}`}>
                <td className="px-4 py-3 font-medium">{c.club_name}</td>
                <td className="px-4 py-3">{c.full_name} <span className="text-xs text-gray-400">({c.email})</span></td>
                <td className="px-4 py-3">{c.position}</td>
                <td className="px-4 py-3">{c.term}</td>
                <td className="px-4 py-3"><button onClick={() => removeMember(c)} className="text-xs font-semibold text-red-600 hover:underline">Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
