import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { api, getCurrentUserId, setCurrentUserId } from './api.js';
import { subsystems } from './modules.js';

function UserSwitcher() {
  const [users, setUsers] = useState([]);
  const [current, setCurrent] = useState(getCurrentUserId());

  useEffect(() => {
    api('/demo/users').then(setUsers).catch(() => setUsers([]));
  }, []);

  function choose(id) {
    setCurrentUserId(id);
    setCurrent(id);
    window.location.reload();
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="opacity-80">Acting as</span>
      <select
        className="rounded bg-white px-2 py-1 text-gray-900"
        value={current}
        onChange={(e) => choose(e.target.value)}
      >
        <option value="">Choose a demo user</option>
        {users.map((u) => (
          <option key={u.user_id} value={u.user_id}>
            {u.full_name} ({u.role})
          </option>
        ))}
      </select>
    </label>
  );
}

function Home() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">UTM ClubHub</h1>
        <p className="mt-2 text-gray-600">
          One place for club activities at UTM KL. Choose a demo user at the top right, then open a module.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {subsystems.map((s) => (
          <div key={s.name} className="rounded-xl border bg-white p-5">
            <h2 className="font-semibold">{s.name}</h2>
            <p className="text-sm text-gray-500">{s.owner}</p>
            <ul className="mt-3 space-y-1">
              {s.modules.map((m) => (
                <li key={m.path}>
                  <Link className="text-utm hover:underline" to={`/${m.path}`}>
                    {m.title}
                  </Link>
                  <span className="ml-2 text-xs text-gray-400">Sprint {m.sprint}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const modules = subsystems.flatMap((s) => s.modules);
  return (
    <div className="min-h-screen">
      <header className="bg-utm text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="text-lg font-bold">
            UTM ClubHub
          </Link>
          <nav className="flex flex-wrap gap-3 text-sm">
            {modules
              .filter((m) => m.sprint === 1)
              .map((m) => (
                <NavLink key={m.path} to={`/${m.path}`} className={({ isActive }) => (isActive ? 'underline' : 'opacity-90')}>
                  {m.title}
                </NavLink>
              ))}
          </nav>
          <UserSwitcher />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          {modules.map((m) => (
            <Route key={m.path} path={`/${m.path}`} element={<m.component />} />
          ))}
        </Routes>
      </main>
    </div>
  );
}
