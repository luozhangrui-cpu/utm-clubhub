// e-Certificate Generation module (Sprint 3 — LIU LIKAI)
import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function ECertificate() {
  const [certs, setCerts] = useState([]);
  const [preview, setPreview] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api('/certificates/my').then((r) => setCerts(r.certificates)).catch((e) => setErr(e.message));
  }, []);

  async function openCert(eventId) {
    setErr('');
    try { setPreview(await api(`/certificates/${eventId}/download`)); } catch (e) { setErr(e.message); }
  }

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-gray-900">e-Certificate Generation</h1><p className="text-sm text-gray-500">Download official UTM ClubHub e-certificates for your QR-verified events.</p></div>
      {err && <div className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}

      <div className="grid gap-4 md:grid-cols-2">
        {certs.length ? certs.map((c) => (
          <div key={c.serial_no} className="flex items-center justify-between rounded-xl border bg-white p-5">
            <div>
              <div className="text-xs font-mono text-gray-400">{c.serial_no}</div>
              <div className="text-lg font-bold text-gray-900">{c.event_title}</div>
              <div className="text-xs text-gray-500">{c.club_name} · {c.event_date} · {c.role_type}</div>
            </div>
            <button onClick={() => openCert(c.event_id)} className="rounded-lg bg-utm px-4 py-2 text-sm font-semibold text-white">View Certificate</button>
          </div>
        )) : <p className="text-sm text-gray-400">No QR-verified events found for this account yet.</p>}
      </div>

      {preview && (
        <div className="rounded-xl border-4 border-utm bg-amber-50/40 p-8 text-center">
          <div className="text-xs font-bold tracking-widest text-utm uppercase">Universiti Teknologi Malaysia Kuala Lumpur</div>
          <h2 className="mt-2 text-3xl font-extrabold text-gray-900">Certificate of Participation</h2>
          <p className="mt-3 text-sm text-gray-600">This certifies that</p>
          <div className="mt-1 text-2xl font-bold text-utm">{preview.recipient}</div>
          <p className="mt-2 text-sm text-gray-600">actively participated in <strong>{preview.event_title}</strong> ({preview.club_name}) on {preview.event_date}.</p>
          <div className="mt-4 text-xs font-mono text-gray-500">Serial: {preview.serial_no} · Issued by {preview.issued_by}</div>
          <button onClick={() => window.print()} className="mt-4 rounded-lg bg-utm px-5 py-2 text-sm font-semibold text-white">Print / Save as PDF</button>
        </div>
      )}
    </div>
  );
}
