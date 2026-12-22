// Automated Integration Test Suite for UTM ClubHub Sprint 2 (TC16–TC30)
const BASE = 'http://127.0.0.1:5000/api';

async function req(path, { method = 'GET', userId = 1, body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-User-Id': String(userId) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

const results = [];
function check(id, name, pass, detail) {
  results.push({ id, name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} | ${id} | ${name} -> ${detail}`);
}

async function run() {
  // Sprint 1 regression sanity
  const h = await req('/health');
  if (h.status !== 200) throw new Error('Backend not healthy');

  // --- Module 1: Profile Management (TC16–TC18) ---
  const t16 = await req('/profile', { userId: 1 });
  check('TC16', 'View own profile & summary', t16.status === 200 && t16.data.profile?.email === 'ali@graduate.utm.my', `status=${t16.status}, merit=${t16.data.total_merit}`);

  const t17 = await req('/profile', { method: 'PUT', userId: 1, body: { full_name: 'Ali bin Ahmad', faculty: 'MJIIT', phone: '012-9998888', bio: 'Updated bio', interests: 'AI, Cloud' } });
  check('TC17', 'Update profile valid fields', t17.status === 200 && t17.data.profile?.phone === '012-9998888', `status=${t17.status}`);

  const t18 = await req('/profile', { method: 'PUT', userId: 1, body: { full_name: '   ', phone: 'bad' } });
  check('TC18', 'Reject empty full_name on profile update', t18.status === 400, `status=${t18.status}, err=${t18.data.error}`);

  // --- Module 2: Committee Management (TC19–TC21) ---
  const t19 = await req('/committees?club_id=1', { userId: 2 });
  check('TC19', 'List committee members for club 1', t19.status === 200 && t19.data.committees.length >= 1, `status=${t19.status}, count=${t19.data.committees?.length}`);

  const t20 = await req('/committees', { method: 'POST', userId: 2, body: { club_id: 1, user_id: 5, position: 'Treasurer', term: '2026/2027' } });
  check('TC20', 'Add committee member to own club', t20.status === 201, `status=${t20.status}`);

  const t21 = await req('/committees', { method: 'POST', userId: 2, body: { club_id: 2, user_id: 5, position: 'President', term: '2026/2027' } });
  check('TC21', 'Block cross-club committee modification (403)', t21.status === 403, `status=${t21.status}, err=${t21.data.error}`);

  // --- Module 3: Event Publishing & Registration (TC22–TC25) ---
  const t22 = await req('/events/publish', { method: 'POST', userId: 2, body: { proposal_id: 5, max_participants: 1, category: 'Clinic' } });
  check('TC22', 'Publish Approved proposal #5 (cap=1)', t22.status === 201, `status=${t22.status}`);

  const t23 = await req('/events/publish', { method: 'POST', userId: 2, body: { proposal_id: 1, max_participants: 20 } });
  check('TC23', 'Reject publishing non-Approved proposal #1', t23.status === 400, `status=${t23.status}, err=${t23.data.error}`);

  const t24a = await req('/events/5/register', { method: 'POST', userId: 1 });
  const t24b = await req('/events/5/register', { method: 'POST', userId: 1 });
  check('TC24', 'Register student & block duplicate registration (409)', t24a.status === 201 && t24b.status === 409, `first=${t24a.status}, dup=${t24b.status}`);

  const t25 = await req('/events/5/register', { method: 'POST', userId: 5 });
  check('TC25', 'Block registration when event is at max capacity (400)', t25.status === 400, `status=${t25.status}, err=${t25.data.error}`);

  // --- Module 4: Merit Point Tracking (TC26–TC28) ---
  const t26 = await req('/merit/award', { method: 'POST', userId: 2, body: { event_id: 4, user_id: 5, points: 5, role_type: 'Participant' } });
  check('TC26', 'Award merit to QR-checked-in student (event 4, user 5)', t26.status === 201, `status=${t26.status}`);

  const t27 = await req('/merit/award', { method: 'POST', userId: 2, body: { event_id: 4, user_id: 5, points: 5 } });
  check('TC27', 'Block duplicate merit award for same event (409)', t27.status === 409, `status=${t27.status}, err=${t27.data.error}`);

  const t28 = await req('/merit/award', { method: 'POST', userId: 2, body: { event_id: 3, user_id: 6, points: 5 } });
  check('TC28', 'Block merit award for student without QR attendance (400)', t28.status === 400, `status=${t28.status}, err=${t28.data.error}`);

  // --- Module 5: Participation Analytics (TC29–TC30) ---
  const t29 = await req('/analytics/participation?club_id=1', { userId: 3 });
  check('TC29', 'Advisor views participation analytics & conversion rate', t29.status === 200 && t29.data.summary.total_events >= 3, `status=${t29.status}, conv=${t29.data.summary?.conversion_rate}%`);

  const t30 = await req('/analytics/participation', { userId: 1 });
  check('TC30', 'Block Student role from analytics endpoint (403)', t30.status === 403, `status=${t30.status}, err=${t30.data.error}`);

  const failed = results.filter((r) => !r.pass);
  console.log(`\nSUMMARY: ${results.length - failed.length}/${results.length} PASSED`);
  if (failed.length) process.exit(1);
}

run().catch((e) => { console.error(e); process.exit(1); });
