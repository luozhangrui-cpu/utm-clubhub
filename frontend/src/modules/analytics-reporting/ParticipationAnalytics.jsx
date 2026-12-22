// Participation Analytics module (Sprint 2 — YU HANG)
import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function ParticipationAnalytics() {
  const [data, setData] = useState(null);
  const [clubId, setClubId] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    setErr('');
    const q = clubId ? `?club_id=${clubId}` : '';
    api(`/analytics/participation${q}`).then(setData).catch((e) => setErr(e.message));
  }, [clubId]);

  if (err) return <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{err} (Switch to Committee, Advisor, or HEP)</div>;
  if (!data) return <p className="text-gray-500">Loading participation analytics...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Participation Analytics</h1>
          <p className="text-sm text-gray-500">Registration-to-attendance conversion rates and faculty participation breakdown.</p>
        </div>
        <select className="rounded border bg-white px-3 py-2 text-sm" value={clubId} onChange={(e) => setClubId(e.target.value)}>
          <option value="">All Clubs</option>
          {data.clubs.map((c) => <option key={c.club_id} value={c.club_id}>{c.name}</option>)}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border bg-white p-4"><div className="text-xs text-gray-500">Published Events</div><div className="mt-1 text-2xl font-bold text-utm">{data.summary.total_events}</div></div>
        <div className="rounded-xl border bg-white p-4"><div className="text-xs text-gray-500">Total Registrations</div><div className="mt-1 text-2xl font-bold text-utm">{data.summary.total_registrations}</div></div>
        <div className="rounded-xl border bg-white p-4"><div className="text-xs text-gray-500">QR Check-Ins</div><div className="mt-1 text-2xl font-bold text-utm">{data.summary.total_checkins}</div></div>
        <div className="rounded-xl border bg-white p-4"><div className="text-xs text-gray-500">Conversion Rate</div><div className="mt-1 text-2xl font-bold text-green-700">{data.summary.conversion_rate}%</div></div>
      </div>

      <div className="rounded-xl border bg-white p-5">
        <h2 className="font-semibold">Event Registration vs. QR Check-In Conversion</h2>
        <div className="mt-4 space-y-4">
          {data.per_event.map((ev) => (
            <div key={ev.event_id} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{ev.title} <span className="text-xs text-gray-400">({ev.event_date})</span></span>
                <span className="text-xs font-semibold text-gray-700">{ev.checked_in} / {ev.registered} checked in ({ev.conversion_rate}%) · {ev.merit_awarded} merit pts</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100">
                <div className="h-full rounded-full bg-utm" style={{ width: `${Math.min(100, ev.conversion_rate)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border bg-white p-5">
        <h2 className="font-semibold">Participation by Faculty</h2>
        <table className="mt-3 w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr><th className="px-3 py-2">Faculty</th><th className="px-3 py-2">Registered</th><th className="px-3 py-2">Checked In</th></tr>
          </thead>
          <tbody className="divide-y">
            {data.by_faculty.map((f) => (
              <tr key={f.faculty}><td className="px-3 py-2 font-medium">{f.faculty}</td><td className="px-3 py-2">{f.registered}</td><td className="px-3 py-2">{f.checked_in}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
