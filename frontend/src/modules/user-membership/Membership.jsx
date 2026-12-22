// Membership Management module (Sprint 3 — LIU XINGYU)
import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function Membership() {
  const [data, setData] = useState({ applications: [], clubs: [] });
  const [form, setForm] = useState({ club_id: '2', reason: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function load() {
    try { setData(await api('/memberships')); } catch (e) { setErr(e.message); }
  }
  useEffect(() => { load(); }, []);

  async function apply(e) {
    e.preventDefault(); setMsg(''); setErr('');
    try {
      const res = await api('/memberships/apply', { method: 'POST', body: form });
      setMsg(res.message); setForm({ ...form, reason: '' }); load();
    } catch (e2) { setErr(e2.message); }
  }

  async function review(id, decision) {
    setMsg(''); setErr('');
    try {
      const res = await api(`/memberships/${id}/review`, { method: 'PUT', body: { decision } });
      setMsg(res.message); load();
    } catch (e2) { setErr(e2.message); }
  }

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-gray-900">Membership Management</h1><p className="text-sm text-gray-500">Apply to join active UTM clubs and manage membership approval requests.</p></div>
      {msg && <div className="rounded bg-green-50 px-3 py-2 text-sm text-green-700">{msg}</div>}
      {err && <div className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}

      <form onSubmit={apply} className="grid gap-3 rounded-xl border bg-white p-5 sm:grid-cols-4">
        <select className="rounded border px-3 py-2 text-sm" value={form.club_id} onChange={(e) => setForm({ ...form, club_id: e.target.value })}>
          {data.clubs.map((c) => <option key={c.club_id} value={c.club_id}>{c.name}</option>)}
        </select>
        <input className="rounded border px-3 py-2 text-sm sm:col-span-2" placeholder="Why do you want to join?" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required />
        <button className="rounded-lg bg-utm px-4 py-2 text-sm font-semibold text-white">Apply to Join</button>
      </form>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr><th className="px-4 py-3">Club</th><th className="px-4 py-3">Applicant</th><th className="px-4 py-3">Reason</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
          </thead>
          <tbody className="divide-y">
            {data.applications.map((a) => (
              <tr key={a.application_id}>
                <td className="px-4 py-3 font-medium">{a.club_name}</td>
                <td className="px-4 py-3">{a.applicant_name}</td>
                <td className="px-4 py-3 text-gray-600">{a.reason}</td>
                <td className="px-4 py-3 font-semibold">{a.status}</td>
                <td className="px-4 py-3">
                  {a.status === 'Pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => review(a.application_id, 'Approved')} className="rounded bg-green-700 px-2.5 py-1 text-xs font-semibold text-white">Approve</button>
                      <button onClick={() => review(a.application_id, 'Rejected')} className="rounded bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">Reject</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
