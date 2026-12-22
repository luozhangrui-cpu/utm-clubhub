// Event Calendar module (Sprint 3 — LUO ZHANGRUI)
import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function EventCalendar() {
  const [data, setData] = useState({ events: [], clubs: [], categories: [] });
  const [clubId, setClubId] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    const params = new URLSearchParams();
    if (clubId) params.set('club_id', clubId);
    if (category) params.set('category', category);
    api(`/calendar?${params.toString()}`).then(setData).catch(() => {});
  }, [clubId, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-gray-900">Campus Event Calendar</h1><p className="text-sm text-gray-500">Browse all published UTM KL club events by club and category.</p></div>
        <div className="flex gap-2">
          <select className="rounded border bg-white px-3 py-2 text-sm" value={clubId} onChange={(e) => setClubId(e.target.value)}>
            <option value="">All Clubs</option>
            {data.clubs.map((c) => <option key={c.club_id} value={c.club_id}>{c.name}</option>)}
          </select>
          <select className="rounded border bg-white px-3 py-2 text-sm" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            {data.categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {data.events.map((ev) => (
          <div key={ev.event_id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-4">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-utm px-3 py-2 text-center text-white">
                <div className="text-xs uppercase">{ev.event_date.slice(0, 7)}</div>
                <div className="text-xl font-bold">{ev.event_date.slice(8, 10)}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-utm">{ev.club_name} · {ev.category}</div>
                <div className="text-lg font-bold text-gray-900">{ev.title}</div>
                <div className="text-xs text-gray-500">{ev.start_time}–{ev.end_time} · {ev.venue}</div>
              </div>
            </div>
            <div className="text-sm font-semibold text-gray-700">{ev.registered_count} / {ev.max_participants} registered</div>
          </div>
        ))}
      </div>
    </div>
  );
}
