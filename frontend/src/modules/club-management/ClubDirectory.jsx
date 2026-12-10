// Club Directory and Profile module
// Subsystem: Club Management
// Owner: LIU ZHUOHAN
// Sprint 1 — UC04 Search Clubs, UC05 View Club Profile, UC06 Edit Club Profile

import { useEffect, useState } from 'react';
import { api, getCurrentUserId } from '../../api.js';

const inputClass = 'mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-utm focus:outline-none';

function Logo({ club, size = 'h-12 w-12 text-lg' }) {
  if (club.logo_url) return <img src={club.logo_url} alt="" className={`${size} rounded-lg object-cover`} />;
  const initials = club.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return <div className={`${size} flex items-center justify-center rounded-lg bg-utm font-bold text-white`}>{initials}</div>;
}

// ---------------------------------------------------------------- UC06
function EditForm({ club, onSaved, onCancel }) {
  const [form, setForm] = useState({
    description: club.description || '',
    logo_url: club.logo_url || '',
    contact_email: club.contact_email || '',
  });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setError('');
    try {
      const updated = await api(`/clubs/${club.club_id}`, { method: 'PUT', body: form });
      onSaved(updated);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4 rounded-xl border bg-white p-6">
      <h2 className="text-xl font-semibold">Edit club profile</h2>
      <label className="block">
        <span className="text-sm text-gray-600">Description *</span>
        <textarea rows={4} className={inputClass} value={form.description} onChange={set('description')} />
      </label>
      <label className="block">
        <span className="text-sm text-gray-600">Logo link (optional)</span>
        <input className={inputClass} placeholder="https://..." value={form.logo_url} onChange={set('logo_url')} />
      </label>
      <label className="block">
        <span className="text-sm text-gray-600">Contact email *</span>
        <input className={inputClass} value={form.contact_email} onChange={set('contact_email')} />
      </label>
      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="flex gap-3">
        <button className="rounded bg-utm px-5 py-2 font-semibold text-white hover:bg-utm-dark">Save</button>
        <button type="button" onClick={onCancel} className="rounded border border-utm px-5 py-2 font-semibold text-utm">Cancel</button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------- UC05
function ClubProfile({ clubId, onBack }) {
  const [club, setClub] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState('');

  useEffect(() => {
    api(`/clubs/${clubId}`).then(setClub).catch((e) => setError(e.message));
  }, [clubId]);

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="text-sm text-utm hover:underline">← Back to Club Directory</button>
      {error && <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>}
      {club && !editing && (
        <div className="space-y-4 rounded-xl border bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <Logo club={club} size="h-16 w-16 text-xl" />
              <div>
                <h1 className="text-2xl font-bold">{club.name}</h1>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">{club.category}</span>
              </div>
            </div>
            {club.can_edit && (
              <button onClick={() => { setEditing(true); setSaved(''); }} className="rounded bg-utm px-4 py-2 text-sm font-semibold text-white">Edit</button>
            )}
          </div>
          {saved && <p className="rounded bg-green-50 p-3 text-sm text-green-700">{saved}</p>}
          <p className="text-gray-700">{club.description}</p>
          <div className="grid gap-2 text-sm md:grid-cols-2">
            <p><span className="text-gray-500">Advisor:</span> {club.advisor_name || '—'}</p>
            <p><span className="text-gray-500">Contact:</span> {club.contact_email || '—'}</p>
          </div>
          <div>
            <h2 className="mb-2 font-semibold">Past events</h2>
            {club.past_events.length ? (
              <ul className="space-y-1 text-sm">
                {club.past_events.map((e) => (
                  <li key={e.proposal_id}>• {e.title} <span className="text-gray-500">· {e.event_date} · {e.venue}</span></li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">No past events yet.</p>
            )}
          </div>
        </div>
      )}
      {club && editing && (
        <EditForm
          club={club}
          onCancel={() => setEditing(false)}
          onSaved={(updated) => { setClub(updated); setEditing(false); setSaved('Club profile updated.'); }}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- UC04
export default function ClubDirectory() {
  const [clubs, setClubs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const loggedIn = Boolean(getCurrentUserId());

  useEffect(() => {
    if (!loggedIn) return;
    api('/clubs/categories').then(setCategories).catch(() => setCategories([]));
  }, [loggedIn]);

  useEffect(() => {
    if (!loggedIn) return;
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (category) params.set('category', category);
    const t = setTimeout(() => {
      api(`/clubs?${params}`).then(setClubs).catch((e) => setError(e.message));
    }, 200);
    return () => clearTimeout(t);
  }, [keyword, category, loggedIn, selected]);

  if (!loggedIn) return <p className="text-gray-600">Choose a demo user at the top right to use this module.</p>;
  if (selected) return <ClubProfile clubId={selected} onBack={() => setSelected(null)} />;

  const clearFilter = () => { setKeyword(''); setCategory(''); };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Club Directory</h1>
        <p className="text-gray-600">Find a club or society at UTM Kuala Lumpur.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <input className={inputClass + ' mt-0 flex-1'} placeholder="Search by name or keyword" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
        <select className={inputClass + ' mt-0 w-auto'} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      {error && <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>}
      {clubs.length === 0 ? (
        <div className="rounded-xl border bg-white p-6 text-center">
          <p className="mb-3 text-gray-600">No clubs found</p>
          <button onClick={clearFilter} className="rounded border border-utm px-4 py-2 text-sm font-semibold text-utm">Clear filter</button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {clubs.map((c) => (
            <button key={c.club_id} onClick={() => setSelected(c.club_id)} className="flex gap-4 rounded-xl border bg-white p-5 text-left hover:border-utm">
              <Logo club={c} />
              <div>
                <h3 className="font-semibold">{c.name}</h3>
                <p className="text-xs text-gray-500">{c.category}</p>
                <p className="mt-1 line-clamp-2 text-sm text-gray-700">{c.description}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
