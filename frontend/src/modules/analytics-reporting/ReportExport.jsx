// Report Generation and Export module (Sprint 3 — YU HANG)
import { useEffect, useState } from 'react';
import { api, getCurrentUserId } from '../../api.js';

export default function ReportExport() {
  const [data, setData] = useState({ rows: [], clubs: [] });
  const [clubId, setClubId] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    setErr('');
    const q = clubId ? `?club_id=${clubId}` : '';
    api(`/reports/summary${q}`).then(setData).catch((e) => setErr(e.message));
  }, [clubId]);

  async function downloadCsv() {
    const q = clubId ? `?club_id=${clubId}` : '';
    const res = await fetch(`/api/reports/export${q}`, { headers: { 'X-User-Id': getCurrentUserId() } });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'utm-clubhub-report.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  if (err) return <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{err} (Switch to Committee, Advisor, or HEP)</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-gray-900">Report Generation &amp; Export</h1><p className="text-sm text-gray-500">Export semester club activity and participation reports as CSV or PDF.</p></div>
        <div className="flex gap-2">
          <select className="rounded border bg-white px-3 py-2 text-sm" value={clubId} onChange={(e) => setClubId(e.target.value)}>
            <option value="">All Clubs</option>
            {data.clubs.map((c) => <option key={c.club_id} value={c.club_id}>{c.name}</option>)}
          </select>
          <button onClick={downloadCsv} className="rounded-lg bg-utm px-4 py-2 text-sm font-semibold text-white">Export CSV</button>
          <button onClick={() => window.print()} className="rounded-lg border border-utm px-4 py-2 text-sm font-semibold text-utm">Print PDF</button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr><th className="px-4 py-3">Club</th><th className="px-4 py-3">Event</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Reg</th><th className="px-4 py-3">Check-In</th><th className="px-4 py-3">Conv %</th><th className="px-4 py-3">Merit</th></tr>
          </thead>
          <tbody className="divide-y">
            {data.rows.map((r) => (
              <tr key={r.event_id}>
                <td className="px-4 py-3 font-medium">{r.club}</td>
                <td className="px-4 py-3">{r.title}</td>
                <td className="px-4 py-3">{r.date}</td>
                <td className="px-4 py-3">{r.registered}</td>
                <td className="px-4 py-3">{r.checked_in}</td>
                <td className="px-4 py-3 font-semibold text-green-700">{r.conversion_pct}%</td>
                <td className="px-4 py-3">{r.merit_points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
