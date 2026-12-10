// QR Attendance module
// Subsystem: Attendance and Merit
// Owner: LIU LIKAI
// Sprint 1 — UC10 Generate Event QR Code (Committee), UC11 Check In by QR (Student), UC12 View Live Attendance (Committee)

import { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Html5Qrcode } from 'html5-qrcode';
import { api, getCurrentUserId } from '../../api.js';

const STATUS_STYLE = {
     'Pending Advisor': 'bg-amber-100 text-amber-800',
     'Pending HEP': 'bg-blue-100 text-blue-800',
     Approved: 'bg-green-100 text-green-800',
     Rejected: 'bg-red-100 text-red-800',
};

function StatusBadge({ status }) {
     return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[status] || ''}`}>{status}</span>;
}

const inputClass = 'mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-utm focus:outline-none';
const formatDateTime = (value) => new Date(value).toLocaleString();

// ---------------------------------------------------------------- UC10
function QrPanel({ event, demo }) {
     const [qr, setQr] = useState(null);
     const [error, setError] = useState('');

     useEffect(() => {
          setQr(null);
          setError('');
          api(`/attendance/events/${event.proposal_id}/qr`, { method: 'POST', body: { demo_active_now: demo } })
               .then(setQr)
               .catch((err) => setError(err.message));
     }, [event.proposal_id, demo]);

     if (error) return <p className="mt-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>;
     if (!qr) return <p className="mt-3 text-sm text-gray-500">Generating QR code…</p>;

     return (
          <div className="mt-3 flex flex-wrap items-center gap-6 border-t pt-4">
               <div className="rounded-lg border bg-white p-3">
                    <QRCodeSVG value={qr.token} size={200} />
               </div>
               <div className="space-y-1 text-sm">
                    <p className="font-semibold">Show this code at the venue</p>
                    <p className="text-gray-600">Active from {formatDateTime(qr.valid_from)}</p>
                    <p className="text-gray-600">Active until {formatDateTime(qr.valid_until)}</p>
                    <p className="text-gray-600">Token: <code className="break-all rounded bg-gray-100 px-1">{qr.token}</code></p>
                    {qr.demo_override && <p className="text-amber-700">Demo mode: the active time was moved to now so you can test check-in.</p>}
               </div>
          </div>
     );
}

// ---------------------------------------------------------------- UC12
function AttendancePanel({ event }) {
     const [data, setData] = useState(null);
     const [error, setError] = useState('');
     const [updatedAt, setUpdatedAt] = useState(null);

     useEffect(() => {
          let stopped = false;
          const load = () => api(`/attendance/events/${event.proposal_id}/attendance`)
               .then((d) => {
                    if (stopped) return;
                    setData(d);
                    setError('');
                    setUpdatedAt(new Date());
               })
               .catch((err) => {
                    if (!stopped) setError(err.message);
               });
          load();
          const timer = setInterval(load, 10000); // refresh every 10 seconds
          return () => {
               stopped = true;
               clearInterval(timer);
          };
     }, [event.proposal_id]);

     if (error) return <p className="mt-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>;
     if (!data) return <p className="mt-3 text-sm text-gray-500">Loading attendance…</p>;

     return (
          <div className="mt-3 border-t pt-4">
               <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">Total checked in: {data.total}</p>
                    <p className="text-xs text-gray-500">
                         Refreshes every 10 seconds{updatedAt ? ` · last updated ${updatedAt.toLocaleTimeString()}` : ''}
                    </p>
               </div>
               {data.records.length === 0 ? (
                    <p className="mt-2 text-gray-500">No check-ins yet</p>
               ) : (
                    <div className="mt-2 overflow-x-auto">
                         <table className="w-full text-left text-sm">
                              <thead className="text-gray-500">
                                   <tr>
                                        <th className="py-1 pr-4">#</th>
                                        <th className="py-1 pr-4">Name</th>
                                        <th className="py-1 pr-4">Email</th>
                                        <th className="py-1 pr-4">Faculty</th>
                                        <th className="py-1">Checked in at</th>
                                   </tr>
                              </thead>
                              <tbody>
                                   {data.records.map((r, i) => (
                                        <tr key={r.attendance_id} className="border-t">
                                             <td className="py-1 pr-4">{i + 1}</td>
                                             <td className="py-1 pr-4">{r.full_name}</td>
                                             <td className="py-1 pr-4">{r.email}</td>
                                             <td className="py-1 pr-4">{r.faculty || '-'}</td>
                                             <td className="py-1">{formatDateTime(r.checked_in_at)}</td>
                                        </tr>
                                   ))}
                              </tbody>
                         </table>
                    </div>
               )}
          </div>
     );
}

function CommitteeEventCard({ event, demoMode }) {
     const [panel, setPanel] = useState(null); // null | { kind: 'qr', demo: boolean } | { kind: 'attendance' }

     return (
          <div className="rounded-xl border bg-white p-5">
               <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                         <h3 className="font-semibold">{event.title}</h3>
                         <p className="text-sm text-gray-500">
                              {event.club_name} · {event.event_date} · {event.start_time}–{event.end_time} · {event.venue}
                         </p>
                    </div>
                    <StatusBadge status={event.status} />
               </div>
               <div className="mt-3 flex flex-wrap gap-3">
                    <button onClick={() => setPanel({ kind: 'qr', demo: false })} className="rounded bg-utm px-4 py-2 text-sm font-semibold text-white hover:bg-utm-dark">
                         Generate QR
                    </button>
                    {demoMode && (
                         <button onClick={() => setPanel({ kind: 'qr', demo: true })} className="rounded border border-utm px-4 py-2 text-sm font-semibold text-utm">
                              Generate QR (demo: active now)
                         </button>
                    )}
                    <button onClick={() => setPanel({ kind: 'attendance' })} className="rounded border border-utm px-4 py-2 text-sm font-semibold text-utm">
                         View attendance
                    </button>
                    {panel && <button onClick={() => setPanel(null)} className="text-sm text-utm hover:underline">Close</button>}
               </div>
               {panel?.kind === 'qr' && <QrPanel event={event} demo={panel.demo} />}
               {panel?.kind === 'attendance' && <AttendancePanel event={event} />}
          </div>
     );
}

function CommitteeView({ demoMode }) {
     const [events, setEvents] = useState([]);
     const [error, setError] = useState('');

     useEffect(() => {
          api('/attendance/events').then(setEvents).catch((err) => setError(err.message));
     }, []);

     return (
          <section className="space-y-3">
               <h2 className="text-xl font-semibold">Your club’s events</h2>
               <p className="text-sm text-gray-500">QR codes can only be generated for approved events.</p>
               {error && <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>}
               {events.length === 0 && !error && <p className="text-gray-500">No event proposals yet.</p>}
               {events.map((e) => <CommitteeEventCard key={e.proposal_id} event={e} demoMode={demoMode} />)}
          </section>
     );
}

// ---------------------------------------------------------------- UC11
const READER_ID = 'qr-reader';

function Scanner({ onScanned, onCameraError }) {
     // Refs keep the latest callbacks without restarting the camera.
     const scannedRef = useRef(onScanned);
     const errorRef = useRef(onCameraError);
     scannedRef.current = onScanned;
     errorRef.current = onCameraError;

     useEffect(() => {
          let scanner = null;
          let running = false;
          let cancelled = false;
          let handled = false;

          async function halt() {
               running = false;
               try {
                    await scanner.stop();
                    scanner.clear();
               } catch {
                    // the camera was already stopped
               }
          }

          // The timeout avoids starting the camera twice when React StrictMode re-runs the effect in development.
          const timer = setTimeout(async () => {
               scanner = new Html5Qrcode(READER_ID);
               try {
                    await scanner.start(
                         { facingMode: 'environment' },
                         { fps: 10, qrbox: { width: 220, height: 220 } },
                         (text) => {
                              if (handled) return;
                              handled = true;
                              scannedRef.current(text);
                         },
                         () => { },
                    );
                    running = true;
                    if (cancelled) await halt();
               } catch {
                    if (!cancelled) errorRef.current('Cannot open the camera. Allow camera access, or type the token below.');
               }
          }, 0);

          return () => {
               cancelled = true;
               clearTimeout(timer);
               if (running) halt();
          };
     }, []);

     return <div id={READER_ID} className="w-full max-w-sm overflow-hidden rounded-lg border" />;
}

function StudentView() {
     const [scanning, setScanning] = useState(false);
     const [token, setToken] = useState('');
     const [result, setResult] = useState(null); // { ok, text, detail }
     const [busy, setBusy] = useState(false);
     const [history, setHistory] = useState([]);
     const [refreshKey, setRefreshKey] = useState(0);

     useEffect(() => {
          api('/attendance/my-checkins').then(setHistory).catch(() => setHistory([]));
     }, [refreshKey]);

     async function checkIn(value) {
          setBusy(true);
          setResult(null);
          try {
               const r = await api('/attendance/check-in', { method: 'POST', body: { token: value.trim() } });
               setResult({ ok: true, text: r.message, detail: `${r.event.title} · ${new Date(r.checked_in_at).toLocaleString()}` });
               setToken('');
               setRefreshKey((k) => k + 1);
          } catch (err) {
               setResult({ ok: false, text: err.message });
          } finally {
               setBusy(false);
          }
     }

     function handleScanned(text) {
          setScanning(false);
          checkIn(text);
     }

     function handleCameraError(message) {
          setScanning(false);
          setResult({ ok: false, text: message });
     }

     function submitToken(e) {
          e.preventDefault();
          checkIn(token);
     }

     return (
          <div className="space-y-6">
               <section className="space-y-4 rounded-xl border bg-white p-6">
                    <h2 className="text-xl font-semibold">Check in to an event</h2>
                    <div className="space-y-3">
                         {!scanning ? (
                              <button onClick={() => { setResult(null); setScanning(true); }} className="rounded bg-utm px-5 py-2 font-semibold text-white hover:bg-utm-dark">
                                   Scan to check in
                              </button>
                         ) : (
                              <>
                                   <Scanner onScanned={handleScanned} onCameraError={handleCameraError} />
                                   <button onClick={() => setScanning(false)} className="text-sm text-utm hover:underline">Stop camera</button>
                              </>
                         )}
                    </div>
                    <form onSubmit={submitToken} className="space-y-2 border-t pt-4">
                         <label className="block">
                              <span className="text-sm text-gray-600">No camera? Type the token shown under the QR code</span>
                              <input className={inputClass} value={token} onChange={(e) => setToken(e.target.value)} placeholder="Token" />
                         </label>
                         <button disabled={busy} className="rounded border border-utm px-4 py-2 text-sm font-semibold text-utm disabled:opacity-50">
                              Check in with token
                         </button>
                    </form>
                    {result && (
                         <div className={`rounded p-3 text-sm ${result.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                              <p className="font-semibold">{result.text}</p>
                              {result.detail && <p>{result.detail}</p>}
                         </div>
                    )}
               </section>

               <section className="space-y-3">
                    <h2 className="text-xl font-semibold">My check-ins</h2>
                    {history.length === 0 && <p className="text-gray-500">You have not checked in to any event yet.</p>}
                    {history.map((h) => (
                         <div key={h.attendance_id} className="rounded-xl border bg-white p-4 text-sm">
                              <p className="font-semibold">{h.event.title}</p>
                              <p className="text-gray-500">{h.event.club_name} · {h.event.event_date} · checked in {new Date(h.checked_in_at).toLocaleString()}</p>
                         </div>
                    ))}
               </section>
          </div>
     );
}

export default function QrAttendance() {
     const [me, setMe] = useState(null);
     const [demoMode, setDemoMode] = useState(false);

     useEffect(() => {
          const id = getCurrentUserId();
          api('/demo/users').then((us) => setMe(us.find((u) => String(u.user_id) === id) || null));
          api('/health').then((h) => setDemoMode(String(h.mode).startsWith('demo'))).catch(() => setDemoMode(false));
     }, []);

     if (!me) return <p className="text-gray-600">Choose a demo user at the top right to use this module.</p>;

     return (
          <div className="space-y-6">
               <div>
                    <h1 className="text-3xl font-bold">QR Attendance</h1>
                    <p className="text-gray-600">Signed in as {me.full_name} ({me.role})</p>
               </div>
               {me.role === 'Committee' && <CommitteeView demoMode={demoMode} />}
               {me.role === 'Student' && <StudentView />}
               {(me.role === 'Advisor' || me.role === 'HEP') && (
                    <p className="text-gray-600">QR attendance is used by club committees (to generate QR codes and view attendance) and students (to check in). Log in as one of them to try this module.</p>
               )}
          </div>
     );
}