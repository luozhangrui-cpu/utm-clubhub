// Event Proposal and Approval module
// Subsystem: Event Management
// Owner: LUO ZHANGRUI
// Sprint 1 — UC07 Submit Event Proposal, UC08 Review Proposal (Advisor), UC09 Approve Proposal (HEP)

import { useEffect, useState } from 'react';
import { api } from '../../api.js';

const STATUS_STYLE = {
  'Pending Advisor': 'bg-amber-100 text-amber-800',
  'Pending HEP': 'bg-blue-100 text-blue-800',
  Approved: 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800',
};

function StatusBadge({ status }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[status] || ''}`}>{status}</span>;
}

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="text-sm text-gray-600">{label}</span>
      {children}
      {error && <span className="text-sm text-red-600">{error}</span>}
    </label>
  );
}

const inputClass = 'mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-utm focus:outline-none';

// ---------------------------------------------------------------- UC07
function ProposalForm({ onSubmitted }) {
  const empty = { club_id: '', title: '', description: '', event_date: '', start_time: '', end_time: '', venue: '', expected_participants: '', budget: '' };
  const [form, setForm] = useState(empty);
  const [clubs, setClubs] = useState([]);
  const [error, setError] = useState('');
  const [badFields, setBadFields] = useState([]);
  const [done, setDone] = useState('');

  useEffect(() => {
    api('/proposals/my-clubs').then((cs) => {
      setClubs(cs);
      if (cs[0]) setForm((f) => ({ ...f, club_id: cs[0].club_id }));
    });
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBadFields([]);
    setDone('');
    try {
      const p = await api('/proposals', { method: 'POST', body: form });
      setDone(`"${p.title}" was submitted and is now ${p.status}.`);
      setForm({ ...empty, club_id: form.club_id });
      onSubmitted();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border bg-white p-6">
      <h2 className="text-xl font-semibold">New event proposal</h2>
      <p className="text-sm text-gray-500">Proposals must be submitted at least 14 days before the event.</p>
      <Field label="Club">
        <select className={inputClass} value={form.club_id} onChange={set('club_id')}>
          {clubs.map((c) => <option key={c.club_id} value={c.club_id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Event title"><input className={inputClass} value={form.title} onChange={set('title')} /></Field>
      <Field label="Description"><textarea className={inputClass} rows={3} value={form.description} onChange={set('description')} /></Field>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Date"><input type="date" className={inputClass} value={form.event_date} onChange={set('event_date')} /></Field>
        <Field label="Start time"><input type="time" className={inputClass} value={form.start_time} onChange={set('start_time')} /></Field>
        <Field label="End time"><input type="time" className={inputClass} value={form.end_time} onChange={set('end_time')} /></Field>
      </div>
      <Field label="Venue"><input className={inputClass} value={form.venue} onChange={set('venue')} /></Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Expected participants"><input type="number" min="1" className={inputClass} value={form.expected_participants} onChange={set('expected_participants')} /></Field>
        <Field label="Budget (RM)"><input type="number" min="0" step="0.01" className={inputClass} value={form.budget} onChange={set('budget')} /></Field>
      </div>
      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {done && <p className="rounded bg-green-50 p-3 text-sm text-green-700">{done}</p>}
      <button className="rounded bg-utm px-5 py-2 font-semibold text-white hover:bg-utm-dark">Submit proposal</button>
    </form>
  );
}

// ---------------------------------------------------------------- UC08 / UC09
function ReviewBox({ proposal, onDone }) {
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  async function decide(decision) {
    setError('');
    try {
      await api(`/proposals/${proposal.proposal_id}/review`, { method: 'POST', body: { decision, comment } });
      onDone();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mt-3 space-y-2 border-t pt-3">
      <textarea className={inputClass} rows={2} placeholder="Comment to the committee (required when rejecting)" value={comment} onChange={(e) => setComment(e.target.value)} />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button onClick={() => decide('Approve')} className="rounded bg-utm px-4 py-2 text-sm font-semibold text-white">Approve</button>
        <button onClick={() => decide('Reject')} className="rounded border border-utm px-4 py-2 text-sm font-semibold text-utm">Reject</button>
      </div>
    </div>
  );
}

function ProposalCard({ p, canReview, onChange }) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(null);

  async function toggle() {
    if (!open) setDetail(await api(`/proposals/${p.proposal_id}`));
    setOpen(!open);
  }

  return (
    <div className="rounded-xl border bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold">{p.title}</h3>
          <p className="text-sm text-gray-500">
            {p.club_name} · {p.event_date} · {p.start_time}–{p.end_time} · {p.venue}
          </p>
        </div>
        <StatusBadge status={p.status} />
      </div>
      <button onClick={toggle} className="mt-2 text-sm text-utm hover:underline">{open ? 'Hide details' : 'Show details'}</button>
      {open && detail && (
        <div className="mt-2 space-y-1 text-sm">
          <p>{detail.description}</p>
          <p>Expected participants: {detail.expected_participants} · Budget: RM {Number(detail.budget).toFixed(2)}</p>
          {detail.reviews.map((r) => (
            <p key={r.review_id} className="text-gray-600">
              {r.level}: {r.decision}{r.comment ? ` — ${r.comment}` : ''}
            </p>
          ))}
        </div>
      )}
      {canReview && <ReviewBox proposal={p} onDone={onChange} />}
    </div>
  );
}

function Notifications({ refreshKey }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api('/proposals/notifications').then(setItems).catch(() => setItems([]));
  }, [refreshKey]);
  if (!items.length) return null;
  return (
    <div className="rounded-xl border bg-white p-5">
      <h2 className="mb-2 font-semibold">Notifications</h2>
      <ul className="space-y-1 text-sm text-gray-700">
        {items.map((n) => <li key={n.notification_id}>• {n.message}</li>)}
      </ul>
    </div>
  );
}

export default function EventProposal() {
  const [me, setMe] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const id = localStorage.getItem('clubhub-user-id');
    api('/demo/users').then((us) => setMe(us.find((u) => String(u.user_id) === id) || null));
  }, []);

  useEffect(() => {
    if (!me || me.role === 'Student') return;
    api('/proposals').then(setProposals).catch((e) => setError(e.message));
  }, [me, refreshKey]);

  const reload = () => setRefreshKey((k) => k + 1);

  if (!me) return <p className="text-gray-600">Choose a demo user at the top right to use this module.</p>;
  if (me.role === 'Student') return <p className="text-gray-600">Event proposals are handled by club committees, advisors and HEP. Log in as one of them to try this module.</p>;

  const waitingFor = me.role === 'Advisor' ? 'Pending Advisor' : me.role === 'HEP' ? 'Pending HEP' : null;
  const pending = waitingFor ? proposals.filter((p) => p.status === waitingFor) : [];
  const others = waitingFor ? proposals.filter((p) => p.status !== waitingFor) : proposals;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Event Proposals</h1>
        <p className="text-gray-600">Signed in as {me.full_name} ({me.role})</p>
      </div>
      {error && <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>}
      <Notifications refreshKey={refreshKey} />

      {me.role === 'Committee' && <ProposalForm onSubmitted={reload} />}

      {waitingFor && (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Waiting for your review ({pending.length})</h2>
          {pending.length === 0 && <p className="text-gray-500">Nothing to review right now.</p>}
          {pending.map((p) => <ProposalCard key={p.proposal_id} p={p} canReview onChange={reload} />)}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{me.role === 'Committee' ? 'My club’s proposals' : 'Other proposals'}</h2>
        {others.length === 0 && <p className="text-gray-500">No proposals yet.</p>}
        {others.map((p) => <ProposalCard key={p.proposal_id} p={p} />)}
      </section>
    </div>
  );
}
