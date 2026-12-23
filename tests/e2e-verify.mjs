import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';

// Configure temporary admin secrets in-memory only (do NOT overwrite .env)
process.env.ADMIN_USERNAME = 'owner';
process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'E2EVerifyPass!2026';
process.env.ADMIN_SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET || 'e2e_session_secret_at_least_32_characters_long_99';
// Keep high enough for the 6 feature tests, then lower via admin PUT for rate-limit check
process.env.AMX_RATE_LIMIT_PER_MIN = '25';
process.env.AMX_RATE_LIMIT_PER_DAY = '100';

const server = await createServer({
  server: { host: '127.0.0.1', port: 4183, strictPort: true },
  logLevel: 'error',
});

await server.listen();
const base = 'http://127.0.0.1:4183';
const report = [];

function record(step, status, detail) {
  report.push({ step, status, detail });
  console.log(`[${status}] ${step} :: ${detail}`);
}

function parseSse(raw) {
  const events = [];
  for (const block of raw.split('\n\n')) {
    let evt = 'message';
    const data = [];
    for (const line of block.split('\n')) {
      if (line.startsWith('event:')) evt = line.slice(6).trim();
      else if (line.startsWith('data:')) data.push(line.slice(5).trim());
    }
    if (data.length) {
      try {
        events.push({ event: evt, data: JSON.parse(data.join('\n')) });
      } catch {
        events.push({ event: evt, data: data.join('\n') });
      }
    }
  }
  return events;
}

try {
  // Health check
  const hRes = await fetch(`${base}/api/health`);
  const hJson = await hRes.json();
  record(
    'Server Health & Shared Key Loaded',
    hRes.ok && hJson.sharedAiConfigured === true ? 'PASS' : 'FAIL',
    `status=${hRes.status} sharedAiConfigured=${hJson.sharedAiConfigured} storage=${hJson.storageMode}`,
  );

  // 1. Live non-streaming Gemini request
  try {
    const r1 = await fetch(`${base}/api/ai/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        task: 'assistant',
        prompt: 'Reply with exactly: AMXWAVE_OK and state in one sentence what a binary search invariant is.',
        maxOutputTokens: 120,
        sessionId: 'e2e_s1',
      }),
    });
    const j1 = await r1.json();
    record(
      '1. Live Gemini API Request (non-stream)',
      r1.status === 200 && typeof j1.text === 'string' && j1.text.length > 0 ? 'PASS' : 'FAIL',
      `status=${r1.status} len=${j1.text?.length ?? 0} tokens=${j1.usage?.totalTokens ?? 'n/a'} sample=${JSON.stringify((j1.text || j1.error || '').slice(0, 120))}`,
    );
  } catch (err) {
    record('1. Live Gemini API Request (non-stream)', 'ERROR', err instanceof Error ? err.message : String(err));
  }

  // 2. Live streaming SSE request
  try {
    const rs = await fetch(`${base}/api/ai/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify({
        task: 'assistant',
        prompt: 'List the 4 Coffman conditions for deadlock in 4 short bullet points.',
        maxOutputTokens: 200,
        stream: true,
        sessionId: 'e2e_s2',
      }),
    });
    const raw = await rs.text();
    const events = parseSse(raw);
    const deltas = events.filter((e) => e.event === 'delta');
    const done = events.find((e) => e.event === 'done');
    const errEvt = events.find((e) => e.event === 'error');
    const text = deltas.map((d) => d.data?.text || '').join('');
    record(
      '2. Live Streaming AI Response (SSE)',
      rs.status === 200 && deltas.length > 0 && Boolean(done) && !errEvt ? 'PASS' : 'FAIL',
      `status=${rs.status} deltas=${deltas.length} done=${Boolean(done)} err=${errEvt ? JSON.stringify(errEvt.data) : 'none'} len=${text.length} tokens=${done?.data?.usage?.totalTokens ?? 'n/a'}`,
    );
  } catch (err) {
    record('2. Live Streaming AI Response (SSE)', 'ERROR', err instanceof Error ? err.message : String(err));
  }

  // 3. Test all 6 features via /api/ai/generate
  const featureTests = [
    {
      name: '3a. AI Student Assistant',
      task: 'assistant',
      prompt: 'Give a 2-sentence explanation of why unordered_map lookup is O(1) average in C++.',
      maxOutputTokens: 150,
    },
    {
      name: '3b. Notes Summarizer',
      task: 'notes',
      prompt: 'Subject: DBMS\nSummarize in 3 bullets: "ACID guarantees Atomicity (all or nothing), Consistency (valid state transitions), Isolation (concurrent transactions do not interfere), Durability (committed writes survive crashes)."',
      systemInstruction: 'Stay strictly grounded in the source. Tag extra context as [AI-Added Explanation].',
      maxOutputTokens: 220,
    },
    {
      name: '3c. Flashcards Generator (JSON)',
      task: 'flashcards',
      prompt: 'Return ONLY a JSON array of 2 flashcards on TCP vs UDP with keys: question, answer, difficulty, topic.',
      maxOutputTokens: 300,
    },
    {
      name: '3d. Career Roadmap Generator',
      task: 'roadmap',
      prompt: 'Create a 3-bullet realistic beginner roadmap for a Cloud Engineer (do not guarantee placement).',
      maxOutputTokens: 220,
    },
    {
      name: '3e. DSA & Code Coach',
      task: 'dsa',
      prompt: 'Name the best DSA pattern for "Longest Substring Without Repeating Characters" and its time complexity.',
      maxOutputTokens: 180,
    },
    {
      name: '3f. Interview Preparation',
      task: 'interview',
      prompt: 'Ask exactly 1 medium Operating Systems interview question (no answer).',
      maxOutputTokens: 120,
    },
  ];

  for (const ft of featureTests) {
    try {
      const r = await fetch(`${base}/api/ai/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: ft.task,
          prompt: ft.prompt,
          systemInstruction: ft.systemInstruction,
          maxOutputTokens: ft.maxOutputTokens,
          sessionId: `e2e_${ft.task}`,
        }),
      });
      const j = await r.json();
      let extra = '';
      let ok = r.status === 200 && typeof j.text === 'string' && j.text.trim().length > 0;
      if (ft.task === 'flashcards' && ok) {
        const match = j.text.match(/```(?:json)?\s*([\s\S]*?)```/i);
        const rawJson = match ? match[1].trim() : j.text.trim();
        try {
          const parsed = JSON.parse(rawJson);
          ok = Array.isArray(parsed) && parsed.length >= 1;
          extra = ` parsedCards=${parsed.length}`;
        } catch {
          ok = false;
          extra = ' jsonParseFailed';
        }
      }
      record(
        ft.name,
        ok ? 'PASS' : 'FAIL',
        `status=${r.status} len=${j.text?.length ?? 0} tokens=${j.usage?.totalTokens ?? 'n/a'}${extra} preview=${JSON.stringify((j.text || j.error || '').slice(0, 90))}`,
      );
    } catch (err) {
      record(ft.name, 'ERROR', err instanceof Error ? err.message : String(err));
    }
  }

  // 6. Request validation & rate limiting
  const badEmpty = await fetch(`${base}/api/ai/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task: 'assistant', prompt: '   ' }),
  });
  const badTask = await fetch(`${base}/api/ai/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task: 'hack_mode', prompt: 'hi' }),
  });
  const tooBig = await fetch(`${base}/api/ai/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task: 'assistant', prompt: 'a'.repeat(30000) }),
  });
  const clientKey = await fetch(`${base}/api/ai/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task: 'assistant', prompt: 'hi', apiKey: 'AQ.FakeKey12345678901234567890' }),
  });
  record(
    '6a. Input Validation (empty/invalid task/oversized/clientKey)',
    badEmpty.status === 400 && badTask.status === 400 && tooBig.status === 413 && clientKey.status === 400 ? 'PASS' : 'FAIL',
    `empty=${badEmpty.status} badTask=${badTask.status} tooBig=${tooBig.status} clientKey=${clientKey.status}`,
  );

  // 7. Admin authentication & runtime rate limit test
  const unauth = await fetch(`${base}/api/admin/analytics`);
  const wrongPw = await fetch(`${base}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'owner', password: 'wrong-password-123' }),
  });
  const loginRes = await fetch(`${base}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'owner', password: process.env.ADMIN_PASSWORD }),
  });
  const setCookie = loginRes.headers.get('set-cookie') || '';
  const cookiePair = setCookie.split(';')[0];
  const meRes = await fetch(`${base}/api/admin/me`, { headers: { Cookie: cookiePair } });
  const meJson = await meRes.json();

  record(
    '7. Admin Authentication (401/401/200 HttpOnly SameSite=Strict)',
    unauth.status === 401 &&
      wrongPw.status === 401 &&
      loginRes.status === 200 &&
      setCookie.includes('HttpOnly') &&
      setCookie.includes('SameSite=Strict') &&
      meJson.authenticated === true
      ? 'PASS'
      : 'FAIL',
    `unauth=${unauth.status} wrongPw=${wrongPw.status} login=${loginRes.status} me=${meJson.authenticated}`,
  );

  // Lower rate limit to 1/min to verify friendly 429 response
  await fetch(`${base}/api/admin/limits`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: cookiePair },
    body: JSON.stringify({ rateLimitPerMin: 1 }),
  });
  const rlRes = await fetch(`${base}/api/ai/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task: 'assistant', prompt: 'Should trigger rate limit', sessionId: 'e2e_rl' }),
  });
  const rlJson = await rlRes.json();
  record(
    '6b. Rate Limit Enforcement & Friendly 429 Message',
    rlRes.status === 429 && Boolean(rlRes.headers.get('retry-after')) && /rate limit|wait|limit/i.test(rlJson.error || '')
      ? 'PASS'
      : 'FAIL',
    `status=${rlRes.status} retryAfter=${rlRes.headers.get('retry-after')} error=${JSON.stringify(rlJson.error || '')}`,
  );

  // Admin logs & analytics check
  const logsRes = await fetch(`${base}/api/admin/logs`, { headers: { Cookie: cookiePair } });
  const logsText = await logsRes.text();
  const realKey = (process.env.GEMINI_API_KEY || '').trim();
  const keyLeakedInLogs = realKey.length > 8 && logsText.includes(realKey.slice(0, 12));
  record(
    '7b. Admin Logs & Secret Redaction',
    logsRes.status === 200 && !keyLeakedInLogs ? 'PASS' : 'FAIL',
    `status=${logsRes.status} keyLeaked=${keyLeakedInLogs}`,
  );

  // Logout
  const outRes = await fetch(`${base}/api/admin/logout`, { method: 'POST', headers: { Cookie: cookiePair } });
  record(
    '7c. Admin Logout Clears Cookie',
    outRes.status === 200 && (outRes.headers.get('set-cookie') || '').includes('Max-Age=0') ? 'PASS' : 'FAIL',
    `status=${outRes.status}`,
  );

  // 8. Scan dist/ for exposed credentials
  const distDir = path.join(process.cwd(), 'dist');
  let distLeaks = 0;
  let distExists = fs.existsSync(distDir);
  if (distExists && realKey.length > 8) {
    const prefix = realKey.slice(0, 10);
    const walk = (dir) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const f = path.join(dir, e.name);
        if (e.isDirectory()) walk(f);
        else if (/\.(js|css|html|mjs|json)$/.test(e.name)) {
          const content = fs.readFileSync(f, 'utf8');
          if (content.includes(prefix) || /AQ\.[0-9A-Za-z\-_.]{20,}/.test(content)) distLeaks += 1;
        }
      }
    };
    walk(distDir);
  }
  record(
    '8. Production Bundle Credential Scan (dist/)',
    distExists && distLeaks === 0 ? 'PASS' : 'FAIL',
    `distExists=${distExists} exposedMatches=${distLeaks}`,
  );
} finally {
  await server.close();
}

const fails = report.filter((r) => r.status !== 'PASS').length;
console.log(`\nSUMMARY: ${report.length - fails}/${report.length} passed, ${fails} non-PASS.`);
process.exit(fails > 0 ? 1 : 0);
