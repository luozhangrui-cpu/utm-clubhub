// Event Publishing and Registration module (Sprint 2 — LUO ZHANGRUI)
import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function EventRegistration() {
  const [data, setData] = useState({ events: [], publishable_proposals: [] });
  const [pubForm, setPubForm] = useState({ proposal_id: '', max_participants: 30, category: 'Workshop' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function load() {
    try {
      const res = await api('/events');
      setData(res);
      if (res.publishable_proposals.length && !pubForm.proposal_id) {
        setPubForm((f) => ({ ...f, proposal_id: String(res.publishable_proposals[0].proposal_id) }));
      }
    } catch (e) { setErr(e.message); }
  }

  useEffect(() => { load(); }, []);

  async function publish(e) {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const res = await api('/events/publish', { method: 'POST', body: pubForm });
      setMsg(res.message);
      load();
    } catch (e2) { setErr(e2.message); }
  }

  async function register(eventId) {
    setMsg(''); setErr('');
    try {
      const res = await api(`/events/${eventId}/register`, { method: 'POST' });
      setMsg(res.message);
      load();
    } catch (e2) { setErr(e2.message); }
  }

  async function cancel(eventId) {
    setMsg(''); setErr('');
    try {
      const res = await api(`/events/${eventId}/register`, { method: 'DELETE' });
      setMsg(res.message);
      load();
    } catch (e2) { setErr(e2.message); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Event Publishing &amp; Registration</h1>
        <p className="text-sm text-gray-500">Publish HEP-approved event proposals and manage student registrations with capacity enforcement.</p>
      </div>

      {msg && <div className="rounded bg-green-50 px-3 py-2 text-sm text-green-700">{msg}</div>}
      {err && <div className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}

      {data.publishable_proposals.length > 0 && (
        <form onSubmit={publish} className="space-y-3 rounded-xl border bg-white p-5">
          <h2 className="font-semibold text-utm">Publish Approved Proposal</h2>
          <div className="grid gap-3 sm:grid-cols-4">
            <select className="rounded border px-3 py-2 text-sm sm:col-span-2" value={pubForm.proposal_id} onChange={(e) => setPubForm({ ...pubForm, proposal_id: e.target.value })}>
              {data.publishable_proposals.map((p) => <option key={p.proposal_id} value={p.proposal_id}>#{p.proposal_id} {p.title} ({p.event_date})</option>)}
            </select>
            <input type="number" min={1} className="rounded border px-3 py-2 text-sm" value={pubForm.max_participants} onChange={(e) => setPubForm({ ...pubForm, max_participants: Number(e.target.value) })} placeholder="Max seats" />
            <button className="rounded-lg bg-utm px-4 py-2 text-sm font-semibold text-white hover:opacity-90">Publish Event</button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {data.events.map((ev) => (
          <div key={ev.event_id} className="flex flex-col justify-between rounded-xl border bg-white p-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded bg-red-50 px-2 py-0.5 text-xs font-semibold text-utm">{ev.club_name} · {ev.category}</span>
                <span className={`text-xs font-semibold ${ev.is_full ? 'text-red-600' : 'text-green-700'}`}>
                  {ev.registered_count} / {ev.max_participants} seats {ev.is_full ? '(FULL)' : `(${ev.spots_left} left)`}
                </span>
              </div>
              <h3 className="mt-2 text-lg font-bold text-gray-900">{ev.title}</h3>
              <p className="mt-1 text-sm text-gray-600">{ev.description}</p>
              <div className="mt-2 text-xs text-gray-500">{ev.event_date} · {ev.start_time}–{ev.end_time} · {ev.venue}</div>
            </div>
            <div className="mt-4 flex gap-2">
              {ev.is_registered ? (
                <button onClick={() => cancel(ev.event_id)} className="rounded-lg border border-red-300 px-3 py-1.5 text-sm font-semibold text-red-600 hover:bg-red-50">Cancel Registration</button>
              ) : (
                <button onClick={() => register(ev.event_id)} disabled={ev.is_full} className="rounded-lg bg-utm px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-40">
                  {ev.is_full ? 'Event Full' : 'Register Now'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
