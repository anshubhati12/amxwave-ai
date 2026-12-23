import { createServer } from 'vite';

process.env.ADMIN_USERNAME = 'owner';
process.env.ADMIN_PASSWORD = 'TestStrongPassword!99';
process.env.ADMIN_SESSION_SECRET = 'abcdefghijklmnopqrstuvwxyz0123456789';
process.env.AMX_RATE_LIMIT_PER_MIN = '2';

const server = await createServer({
  server: { host: '127.0.0.1', port: 4179, strictPort: true },
  logLevel: 'error',
});

await server.listen();
const base = 'http://127.0.0.1:4179';
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok, detail });

try {
  // 1. Health endpoint
  const h = await fetch(`${base}/api/health`);
  const hJson = await h.json();
  check('GET /api/health returns 200 ok', h.status === 200 && hJson.ok === true && hJson.sharedAiConfigured === false, JSON.stringify(hJson));

  // 2. AI status endpoint
  const s = await fetch(`${base}/api/ai/status`);
  const sJson = await s.json();
  check('GET /api/ai/status exposes limits safely', s.status === 200 && Boolean(sJson.limits) && !JSON.stringify(sJson).includes('GEMINI_API_KEY'));

  // 3. Reject forbidden client-supplied API key in body
  const fk = await fetch(`${base}/api/ai/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task: 'assistant', prompt: 'hi', apiKey: 'AIzaSyFakeKey123456789012345' }),
  });
  check('POST /api/ai/generate rejects body.apiKey (400)', fk.status === 400, `status=${fk.status}`);

  // 4. Reject forbidden client-supplied API key in header
  const fh = await fetch(`${base}/api/ai/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': 'AIzaSyFakeKey123456789012345' },
    body: JSON.stringify({ task: 'assistant', prompt: 'hi' }),
  });
  check('POST /api/ai/generate rejects x-goog-api-key header (400)', fh.status === 400, `status=${fh.status}`);

  // 5. Missing GEMINI_API_KEY returns safe 503
  const g1 = await fetch(`${base}/api/ai/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task: 'assistant', prompt: 'hello', sessionId: 'ses1' }),
  });
  const g1Json = await g1.json();
  check('POST /api/ai/generate safe 503 when shared key unset', g1.status === 503 && typeof g1Json.error === 'string', `${g1.status}: ${g1Json.error}`);

  // 6. Rate limiting triggers on 3rd request (limit = 2/min)
  await fetch(`${base}/api/ai/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task: 'assistant', prompt: 'hello 2', sessionId: 'ses1' }),
  });
  const g3 = await fetch(`${base}/api/ai/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task: 'assistant', prompt: 'hello 3', sessionId: 'ses1' }),
  });
  check('Rate limiter returns 429 + Retry-After on 3rd req/min', g3.status === 429 && Boolean(g3.headers.get('retry-after')), `status=${g3.status}`);

  // 7. Protected admin route rejects unauthenticated access
  const ua = await fetch(`${base}/api/admin/analytics`);
  check('GET /api/admin/analytics returns 401 unauthenticated', ua.status === 401, `status=${ua.status}`);

  // 8. Admin login rejects wrong password
  const badL = await fetch(`${base}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'owner', password: 'wrong' }),
  });
  check('POST /api/admin/login rejects bad password (401)', badL.status === 401, `status=${badL.status}`);

  // 9. Admin login succeeds and returns HttpOnly SameSite=Strict cookie
  const okL = await fetch(`${base}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'owner', password: 'TestStrongPassword!99' }),
  });
  const setCookie = okL.headers.get('set-cookie') || '';
  check(
    'Admin login sets HttpOnly SameSite=Strict cookie',
    okL.status === 200 && setCookie.includes('HttpOnly') && setCookie.includes('SameSite=Strict'),
    `status=${okL.status} cookie=${setCookie}`,
  );
  const cookiePair = setCookie.split(';')[0];

  // 10. Authenticated admin can fetch analytics & export CSV
  const aa = await fetch(`${base}/api/admin/analytics`, { headers: { Cookie: cookiePair } });
  const aaJson = await aa.json();
  check('GET /api/admin/analytics works with valid session', aa.status === 200 && aaJson.analytics && aaJson.analytics.aiRequests.rateLimited >= 1);

  const csvRes = await fetch(`${base}/api/admin/analytics?export=csv`, { headers: { Cookie: cookiePair } });
  const csvTxt = await csvRes.text();
  check('Admin CSV export returns Metric,Value CSV', csvRes.status === 200 && csvTxt.startsWith('Metric,Value'));

  // 11. Admin can update runtime limits
  const limRes = await fetch(`${base}/api/admin/limits`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: cookiePair },
    body: JSON.stringify({ rateLimitPerMin: 20 }),
  });
  const limJson = await limRes.json();
  check('Admin PUT /api/admin/limits updates runtime cap', limRes.status === 200 && limJson.limits?.rateLimitPerMin === 20);

  // 12. Admin can publish & delete custom DSA problem
  const pub = await fetch(`${base}/api/admin/content`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookiePair },
    body: JSON.stringify({ kind: 'dsa', patternId: 'arrays', title: 'Smoke Test Problem', difficulty: 'Beginner', summary: 'Verify persistence' }),
  });
  const pubJson = await pub.json();
  check('Admin can publish custom DSA problem', pub.status === 201 && Boolean(pubJson.item?.id));

  const pubList = await (await fetch(`${base}/api/content`)).json();
  check('Public /api/content reflects published DSA problem', Array.isArray(pubList.dsa) && pubList.dsa.some((d) => d.id === pubJson.item.id));

  const del = await fetch(`${base}/api/admin/content?kind=dsa&id=${pubJson.item.id}`, {
    method: 'DELETE',
    headers: { Cookie: cookiePair },
  });
  check('Admin can delete custom DSA problem', del.status === 200);

  // 13. Admin logs contain zero leaked API keys
  const lg = await (await fetch(`${base}/api/admin/logs`, { headers: { Cookie: cookiePair } })).json();
  check('Admin logs contain zero raw API keys', !JSON.stringify(lg).includes('AIzaSyFakeKey'));
} finally {
  await server.close();
}

const failed = results.filter((r) => !r.ok);
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'} | ${r.name}${r.ok ? '' : ` :: ${r.detail}`}`);
}
process.exit(failed.length ? 1 : 0);
