import { useEffect, useState } from 'react';
import { api } from '../../api.js';

function useDashboardData(path) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!path) return;
    let active = true;
    api(path).then(
      (data) => { if (active) setResult({ path, data }); },
      (error) => { if (active) setResult({ path, error: error.message }); },
    );
    return () => { active = false; };
  }, [path]);

  return path && result?.path === path ? result : null;
}

function AttendanceBars({ rows, onSelect, selectedId }) {
  const largest = Math.max(1, ...rows.map((row) => row.attendance));

  return (
    <ul className="space-y-4">
      {rows.map(({ id, label, date, attendance }) => (
        <li key={id}>
          <div className="mb-1 flex items-baseline justify-between gap-4">
            <div>
              {onSelect ? (
                <button
                  type="button"
                  aria-pressed={selectedId === id}
                  className="text-left font-medium text-utm underline"
                  onClick={() => onSelect(id)}
                >
                  {label}
                </button>
              ) : <span className="font-medium">{label}</span>}
              {date && <time dateTime={date} className="ml-2 text-sm text-gray-600">{date}</time>}
            </div>
            <span className="tabular-nums">{attendance}</span>
          </div>
          <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-rose-50">
            <div className="h-full rounded-full bg-utm" style={{ width: `${attendance / largest * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function EventBreakdown({ path }) {
  const result = useDashboardData(path);

  return (
    <section className="rounded-xl border bg-white p-5" aria-live="polite">
      <h2 className="mb-4 text-lg font-semibold">Attendance by faculty</h2>
      {!result && <p role="status">Loading event breakdown…</p>}
      {result?.error && <p role="alert" className="text-red-800">{result.error}</p>}
      {result?.data && (
        <>
          <p className="mb-4 text-gray-700">{result.data.title}</p>
          {result.data.faculties.length ? (
            <AttendanceBars rows={result.data.faculties.map(({ faculty, attendance }) => ({
              id: faculty, label: faculty, attendance,
            }))} />
          ) : <p role="status" className="text-gray-600">No attendance recorded for this event.</p>}
        </>
      )}
    </section>
  );
}

function DashboardResults({ clubId, semester, canViewBreakdown }) {
  const [eventId, setEventId] = useState(null);
  const path = `/dashboard/${clubId}`;
  const query = `?semester=${encodeURIComponent(semester)}`;
  const result = useDashboardData(path + query);

  if (!result) return <p role="status">Loading dashboard…</p>;
  if (result.error) return <p role="alert" className="text-red-800">{result.error}</p>;

  const { totalEvents, totalMembers, totalAttendance, events } = result.data;

  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-3">
        {[
          ['Events held', totalEvents],
          ['Club members', totalMembers],
          ['Total check-ins', totalAttendance],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border bg-white p-5">
            <dt className="text-sm text-gray-600">{label}</dt>
            <dd className="mt-1 text-3xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <section className="rounded-xl border bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold">Attendance per event</h2>
        {events.length ? (
          <AttendanceBars
            rows={events.map(({ event_id, title, event_date, attendance }) => ({
              id: event_id, label: title, date: event_date, attendance,
            }))}
            onSelect={canViewBreakdown ? setEventId : undefined}
            selectedId={eventId}
          />
        ) : <p role="status" className="text-gray-600">No activity in this semester.</p>}
      </section>
      {eventId !== null && <EventBreakdown key={eventId} path={`${path}/events/${eventId}${query}`} />}
    </>
  );
}

function DashboardFilters({ options }) {
  const { clubs, semesters, currentSemester, canViewBreakdown } = options;
  const [clubId, setClubId] = useState(clubs[0].club_id);
  const [semester, setSemester] = useState(currentSemester);
  const selectClass = 'rounded-md border border-gray-300 bg-white px-3 py-2 font-normal';

  if (!semesters.length) return <p role="status">No semesters have been configured.</p>;

  return (
    <>
      <div className="flex flex-wrap gap-4">
        <label className="grid gap-1 text-sm font-medium">
          Club
          <select className={selectClass} value={clubId} onChange={(e) => setClubId(Number(e.target.value))}>
            {clubs.map(({ club_id, name }) => <option key={club_id} value={club_id}>{name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Semester
          <select className={selectClass} value={semester} onChange={(e) => setSemester(e.target.value)}>
            {semesters.map(({ semester: id }) => {
              const [year, term] = id.split('-');
              return <option key={id} value={id}>Semester {term} · {year}</option>;
            })}
          </select>
        </label>
      </div>
      <DashboardResults
        key={`${clubId}/${semester}`}
        clubId={clubId}
        semester={semester}
        canViewBreakdown={canViewBreakdown}
      />
    </>
  );
}

export default function ClubDashboard() {
  const result = useDashboardData('/dashboard/options');

  return (
    <section className="space-y-5">
      <h1 className="text-3xl font-bold">Club Activity Dashboard</h1>
      {!result && <p role="status">Loading dashboard…</p>}
      {result?.error && <p role="alert" className="text-red-800">{result.error}</p>}
      {result?.data && <DashboardFilters options={result.data} />}
    </section>
  );
}
