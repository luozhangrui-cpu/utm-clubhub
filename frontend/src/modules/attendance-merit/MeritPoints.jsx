// Merit Point Tracking module (Sprint 2 — LIU LIKAI)
import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function MeritPoints() {
  const [myMerit, setMyMerit] = useState({ total_points: 0, records: [] });
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [attendees, setAttendees] = useState([]);
  const [points, setPoints] = useState(5);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function loadBase() {
    try {
      const [m, ev] = await Promise.all([api('/merit/my'), api('/events')]);
      setMyMerit(m);
      setEvents(ev.events);
      if (ev.events.length && !selectedEvent) setSelectedEvent(String(ev.events[0].event_id));
    } catch (e) { setErr(e.message); }
  }

  async function loadAttendees(eid) {
    if (!eid) return;
    try {
      const res = await api(`/merit/event/${eid}`);
      setAttendees(res.attendees);
    } catch {
      setAttendees([]);
    }
  }

  useEffect(() => { loadBase(); }, []);
  useEffect(() => { loadAttendees(selectedEvent); }, [selectedEvent]);

  async function award(userId) {
    setMsg(''); setErr('');
    try {
      const res = await api('/merit/award', { method: 'POST', body: { event_id: Number(selectedEvent), user_id: userId, points: Number(points) } });
      setMsg(res.message);
      loadBase();
      loadAttendees(selectedEvent);
    } catch (e2) { setErr(e2.message); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Merit Point Tracking</h1>
        <p className="text-sm text-gray-500">Track student merit points earned from verified QR attendance and award points without duplication.</p>
      </div>

      {msg && <div className="rounded bg-green-50 px-3 py-2 text-sm text-green-700">{msg}</div>}
      {err && <div className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}

      <div className="rounded-xl border bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">My Merit Summary</h2>
          <span className="rounded-full bg-utm px-4 py-1 text-sm font-bold text-white">{myMerit.total_points} Points</span>
        </div>
        <ul className="mt-3 space-y-2 text-sm">
          {myMerit.records.length ? myMerit.records.map((r) => (
            <li key={r.merit_id} className="flex justify-between border-b pb-1">
              <span>{r.event_title} <span className="text-xs text-gray-400">({r.club_name} · {r.role_type})</span></span>
              <span className="font-semibold text-green-700">+{r.points} pts</span>
            </li>
          )) : <li className="text-gray-400">No merit points recorded yet.</li>}
        </ul>
      </div>

      <div className="space-y-3 rounded-xl border bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Award Merit to QR-Verified Attendees (Committee / Advisor / HEP)</h2>
          <div className="flex items-center gap-2">
            <select className="rounded border px-3 py-1.5 text-sm" value={selectedEvent} onChange={(e) => setSelectedEvent(e.target.value)}>
              {events.map((ev) => <option key={ev.event_id} value={ev.event_id}>{ev.title}</option>)}
            </select>
            <input type="number" min={1} max={20} className="w-20 rounded border px-2 py-1.5 text-sm" value={points} onChange={(e) => setPoints(e.target.value)} />
          </div>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr><th className="px-3 py-2">Attendee</th><th className="px-3 py-2">Faculty</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Action</th></tr>
          </thead>
          <tbody className="divide-y">
            {attendees.length ? attendees.map((a) => (
              <tr key={a.user_id}>
                <td className="px-3 py-2 font-medium">{a.full_name}</td>
                <td className="px-3 py-2">{a.faculty}</td>
                <td className="px-3 py-2">{a.awarded ? <span className="text-green-700">Awarded (+{a.points} pts)</span> : <span className="text-amber-600">Pending</span>}</td>
                <td className="px-3 py-2">
                  {!a.awarded && <button onClick={() => award(a.user_id)} className="rounded bg-utm px-3 py-1 text-xs font-semibold text-white">Award +{points} pts</button>}
                </td>
              </tr>
            )) : <tr><td colSpan={4} className="px-3 py-4 text-center text-gray-400">Switch to Committee / Advisor / HEP to view and award attendees.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
