// Automated Integration Test Suite for UTM ClubHub Sprint 3 (TC31–TC45)
const BASE = 'http://127.0.0.1:5000/api';

async function req(path, { method = 'GET', userId = 1, body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-User-Id': String(userId) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = {};
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  return { status: res.status, data };
}

const results = [];
function check(id, name, pass, detail) {
  results.push({ id, name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} | ${id} | ${name} -> ${detail}`);
}

async function run() {
  // --- Membership Management (TC31–TC34) ---
  const t31 = await req('/memberships/apply', { method: 'POST', userId: 1, body: { club_id: 3, reason: 'Love badminton' } });
  check('TC31', 'Student applies to active club 3', t31.status === 201, `status=${t31.status}`);

  const t32 = await req('/memberships/apply', { method: 'POST', userId: 1, body: { club_id: 3, reason: 'Dup' } });
  check('TC32', 'Block duplicate pending application (409)', t32.status === 409, `status=${t32.status}`);

  const t33 = await req('/memberships/apply', { method: 'POST', userId: 1, body: { club_id: 5, reason: 'Inactive' } });
  check('TC33', 'Block application to inactive club 5 (400)', t33.status === 400, `status=${t33.status}`);

  const appId = t31.data.application?.application_id;
  const t34 = await req(`/memberships/${appId}/review`, { method: 'PUT', userId: 3, body: { decision: 'Approved' } });
  check('TC34', 'Advisor approves membership application', t34.status === 200 && t34.data.application?.status === 'Approved', `status=${t34.status}`);

  // --- Announcement & Notification (TC35–TC37) ---
  const t35 = await req('/announcements', { method: 'POST', userId: 2, body: { club_id: 1, title: 'Sprint 3 Launch', body: 'ClubHub is live!' } });
  check('TC35', 'Committee posts club 1 announcement & notifies members', t35.status === 201 && t35.data.notified_count >= 1, `status=${t35.status}, notified=${t35.data.notified_count}`);

  const t36 = await req('/announcements', { method: 'POST', userId: 2, body: { club_id: 2, title: 'Cross-club', body: 'Blocked' } });
  check('TC36', 'Block cross-club announcement posting (403)', t36.status === 403, `status=${t36.status}`);

  const t37 = await req('/announcements/notifications/1/read', { method: 'PUT', userId: 1 });
  check('TC37', 'Student marks notification as read', t37.status === 200 && t37.data.notification?.is_read === true, `status=${t37.status}`);

  // --- Event Calendar (TC38–TC39) ---
  const t38 = await req('/calendar?club_id=1', { userId: 1 });
  check('TC38', 'List calendar events filtered by club 1', t38.status === 200 && t38.data.events.length >= 2, `status=${t38.status}, count=${t38.data.events?.length}`);

  const t39 = await req('/calendar?category=Workshop', { userId: 1 });
  check('TC39', 'Filter calendar events by category=Workshop', t39.status === 200 && t39.data.events.every((e) => e.category === 'Workshop'), `status=${t39.status}, count=${t39.data.events?.length}`);

  // --- e-Certificate Generation (TC40–TC42) ---
  const t40 = await req('/certificates/my', { userId: 1 });
  check('TC40', 'Student lists QR-verified certificates', t40.status === 200 && t40.data.certificates.length >= 1, `status=${t40.status}, count=${t40.data.certificates?.length}`);

  const t41 = await req('/certificates/3/download', { userId: 1 });
  check('TC41', 'Download certificate for attended event 3', t41.status === 200 && t41.data.serial_no === 'CERT-UTM-3-1', `status=${t41.status}, serial=${t41.data.serial_no}`);

  const t42 = await req('/certificates/3/download', { userId: 6 });
  check('TC42', 'Block certificate download for non-attendee (403)', t42.status === 403, `status=${t42.status}`);

  // --- Report Generation & Export (TC43–TC45) ---
  const t43 = await req('/reports/summary?club_id=1', { userId: 3 });
  check('TC43', 'Advisor views report summary table', t43.status === 200 && t43.data.rows.length >= 2, `status=${t43.status}, rows=${t43.data.rows?.length}`);

  const t44 = await req('/reports/export?club_id=1', { userId: 4 });
  check('TC44', 'HEP exports CSV report', t44.status === 200 && String(t44.data.raw || '').includes('Event ID,Club,Title'), `status=${t44.status}`);

  const t45 = await req('/reports/export', { userId: 1 });
  check('TC45', 'Block Student role from report export (403)', t45.status === 403, `status=${t45.status}`);

  const failed = results.filter((r) => !r.pass);
  console.log(`\nSUMMARY: ${results.length - failed.length}/${results.length} PASSED`);
  if (failed.length) process.exit(1);
}

run().catch((e) => { console.error(e); process.exit(1); });
