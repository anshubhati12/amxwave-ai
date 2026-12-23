import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

function readText(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkFiles(full));
    else results.push(full);
  }
  return results;
}

test('Never uses VITE_GEMINI_API_KEY anywhere in source code or env template', () => {
  const files = walkFiles(root).filter((f) => /\.(ts|tsx|js|mjs|json|html|example)$/.test(f));
  for (const file of files) {
    if (file.endsWith('.env.example')) continue;
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(
      /import\.meta\.env\.VITE_GEMINI_API_KEY/.test(content),
      false,
      `Forbidden VITE_GEMINI_API_KEY reference found in ${file}`,
    );
  }
});

test('All BYOK and personal API key files are completely removed', () => {
  assert.equal(fs.existsSync(path.join(root, 'src/components/layout/AIProviderModal.tsx')), false);
  assert.equal(fs.existsSync(path.join(root, 'src/services/ai/byokProvider.ts')), false);
  assert.equal(fs.existsSync(path.join(root, 'src/services/ai/memoryKeyStore.ts')), false);
});

test('No student-facing BYOK or personal API key references exist in src/', () => {
  const srcFiles = walkFiles(path.join(root, 'src')).filter((f) => /\.(ts|tsx|css)$/.test(f));
  const forbidden = /byok|memoryKeyStore|AIProviderModal|Connect Your Own|connectPersonalKey|disconnectPersonalKey|aistudio\.google\.com|x-goog-api-key|generativelanguage\.googleapis\.com/i;
  for (const file of srcFiles) {
    const code = stripComments(fs.readFileSync(file, 'utf8'));
    assert.equal(forbidden.test(code), false, `Forbidden BYOK reference in ${file}`);
  }
});

test('Shared backend rejects client-supplied API keys and implements rate limits + redaction', () => {
  const gen = readText('api/ai/generate.ts');
  assert.equal(gen.includes('detectForbiddenKeyInPayload'), true);
  assert.equal(gen.includes('enforceSharedAiRateLimit'), true);
  assert.equal(gen.includes('redactSecrets'), true);

  const sec = readText('api/_lib/security.ts');
  assert.equal(sec.includes('REDACTED_KEY'), true);
  assert.equal(sec.includes('rateLimitPerMin'), true);
  assert.equal(sec.includes('rateLimitPerDay'), true);
  assert.equal(sec.includes('sessionLimitPerHour'), true);
  assert.equal(/connect your own/i.test(sec), false);

  const gem = readText('api/_lib/gemini.ts');
  assert.equal(/connect your own/i.test(gem), false);
});

test('All AI features route through centralized aiService abstraction', () => {
  const featurePages = [
    'src/pages/NotesSummarizerPage.tsx',
    'src/pages/RoadmapsPage.tsx',
    'src/pages/InterviewPrepPage.tsx',
    'src/pages/FlashcardsPage.tsx',
    'src/pages/DoubtSolverPage.tsx',
    'src/components/assistant/GlobalAssistantDrawer.tsx',
  ];
  for (const rel of featurePages) {
    const src = readText(rel);
    assert.equal(src.includes('generateAiResponse'), true, `${rel} must use centralized generateAiResponse`);
    assert.equal(src.includes('generativelanguage.googleapis.com'), false, `${rel} must not call Gemini directly`);
    assert.equal(src.includes('/api/ai/generate'), false, `${rel} must not bypass aiService`);
  }
});

test('No dangerouslySetInnerHTML in MarkdownRenderer (XSS protection)', () => {
  const code = stripComments(readText('src/components/ui/MarkdownRenderer.tsx'));
  assert.equal(code.includes('dangerouslySetInnerHTML'), false);
});

test('All 21 required DSA patterns exist', () => {
  const combined = readText('src/data/dsaPatternsA.ts') + '\n' + readText('src/data/dsaPatternsB.ts');
  const required = [
    'arrays', 'strings', 'two-pointers', 'sliding-window', 'binary-search',
    'sorting', 'hashing', 'prefix-sum', 'recursion', 'backtracking',
    'linked-lists', 'stacks', 'queues', 'trees', 'bst', 'heaps',
    'graphs', 'dynamic-programming', 'greedy', 'bit-manipulation', 'tries',
  ];
  for (const id of required) {
    assert.equal(combined.includes(`id: '${id}'`), true, `Missing DSA pattern: ${id}`);
  }
});

test('All 11 required career roadmaps exist', () => {
  const src = readText('src/data/roadmaps.ts');
  const required = [
    'sde', 'fullstack', 'ai-engineer', 'ml-engineer', 'data-scientist',
    'data-analyst', 'cybersecurity', 'cloud-engineer', 'devops', 'android', 'competitive-programmer',
  ];
  for (const id of required) {
    assert.equal(src.includes(`id: '${id}'`), true, `Missing roadmap: ${id}`);
  }
});

test('Admin auth uses HttpOnly SameSite=Strict cookies and timingSafeEqual', () => {
  const auth = readText('api/_lib/auth.ts');
  assert.equal(auth.includes('HttpOnly'), true);
  assert.equal(auth.includes('SameSite=Strict'), true);
  assert.equal(auth.includes('timingSafeEqual'), true);
});
