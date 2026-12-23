# AMXWAVE AI — Engineering Student Learning Platform

An all-in-one, public-access AI-powered learning workspace built for B.Tech CSE and engineering students. No compulsory registration required.

## Core Modules

1. **AI Notes Summarizer** — Upload PDF, DOCX, PPTX, TXT, or paste text directly. Supports 12 output formats (short/medium/detailed summaries, unit-wise notes, topic-wise explanations, definitions, formulas, exam-oriented notes, revision notes, important Q&A, simple explanations) with strict source grounding (`[AI-Added Explanation]` tags), copy/export (`.md`, `.txt`, print), and one-click flashcard generation.
2. **DSA Pattern-Based Learning Engine** — All **21 core patterns** (Arrays, Strings, Two Pointers, Sliding Window, Binary Search, Sorting, Hashing, Prefix Sum, Recursion, Backtracking, Linked Lists, Stacks, Queues, Trees, Binary Search Trees, Heaps, Graphs, Dynamic Programming, Greedy Algorithms, Bit Manipulation, Tries) with identification cues, C++ templates, progressive hints, solutions, complexities, search/filters, and local progress tracking.
3. **Cinematic Career Roadmaps** — Interactive milestone journeys across **11 engineering paths** (SDE, Full Stack, AI Engineer, ML Engineer, Data Scientist, Data Analyst, Cybersecurity, Cloud, DevOps, Android, Competitive Programmer) with realistic timelines, projects, free resources, internship/placement prep, and AI customization.
4. **AI Interview Preparation** — Curated Technical, HR, DSA, DBMS, OS, CN, OOP, Languages, and Company-oriented bank plus a 1-on-1 **AI Mock Interview** system with scoring, follow-ups, weak-concept detection, and final performance report.
5. **AI Flashcards Studio** — Generate flip decks from uploaded PDF/DOCX/PPTX notes, summaries, or chapters with 3D flip animations, revision mode, difficulty levels, and mastery tracking.
6. **AI Doubt Solver & Code Coach** — Streaming doubt assistant integrated platform-wide with C++, Python, Java, and JavaScript support.
7. **Owner Admin Console (`/admin`)** — Completely separate HttpOnly session-protected dashboard for analytics, token usage, runtime rate limits, custom DSA publishing, sanitized logs, and CSV export.

## Managed Gemini API Provider

- **Powered by AMXWAVE AI** — All six AI features (Student Assistant, Notes Summarizer, Flashcards Generator, Career Roadmap Generator, DSA & Code Coach, and Interview Preparation) route exclusively through the protected Vercel serverless endpoint (`/api/ai/generate`) using the owner's server-side `GEMINI_API_KEY`.
- Students never enter or configure API keys. Client-supplied API key headers/fields are rejected with HTTP `400`.
- Protected by per-IP (minute/day) and per-session (hourly) rate limits, input/output caps, timeouts, and secret redaction.

## Local Development

```bash
npm install
cp .env.example .env
# Add your server-side GEMINI_API_KEY and ADMIN_PASSWORD inside .env (never commit .env!)
npm run dev
```

## Build & Verify

```bash
npm run typecheck
npm run build
npm test
```

## Vercel Deployment Instructions

1. Push this repository to GitHub (verify `.env` is ignored by `.gitignore` and contains zero real keys).
2. Import the project in **Vercel Dashboard** (Vite preset, build command `npm run build`, output directory `dist`).
3. Configure environment variables via **Vercel Dashboard → Project → Settings → Environment Variables**:
   - `GEMINI_API_KEY` — Your real shared Gemini API key (**never** name it `VITE_GEMINI_API_KEY`).
   - `ADMIN_USERNAME` — Optional admin username (defaults to `owner`).
   - `ADMIN_PASSWORD` or `ADMIN_PASSWORD_HASH` — Dedicated strong passphrase (never your personal Gmail password).
   - `ADMIN_SESSION_SECRET` — Random secret string of 32+ characters used to sign HttpOnly admin cookies.
   - Optional persistent analytics store: `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` (or Vercel KV equivalents `KV_REST_API_URL` & `KV_REST_API_TOKEN`).
4. Never expose `GEMINI_API_KEY` in client code, git commits, or `VITE_*` variables.
5. Deploy! All `/api/*` serverless endpoints run automatically on Vercel Node runtime.

### Optional: Generating a scrypt `ADMIN_PASSWORD_HASH`

```bash
node -e "const c=require('crypto'),s=c.randomBytes(16).toString('hex');console.log(s+':'+c.scryptSync(process.argv[1],s,64).toString('hex'))" "your-strong-passphrase"
```
