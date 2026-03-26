---
name: workflow-ui-builder
description: >
  Build any production-ready frontend UI from an AI workflow, automation, or user requirement.
  Reads the workflow first, then generates a complete, visually distinctive interface — dashboards,
  chat interfaces, admin panels, data explorers, wizard flows, log viewers, SaaS apps, or any
  interactive frontend. Use this skill whenever the user has a workflow, script, or process and
  wants a UI built around it, or when building any polished web interface. Triggers on: "build a
  UI", "create an interface", "dashboard for this", "chat interface", "make a frontend", "SaaS
  app", "admin panel", or any time a workflow + UI need are present — even implicitly.
---

# Workflow UI Builder

Read any workflow (code, prose, or mixed), understand it fully, then generate a complete,
polished interface tailored to it. Output is always a **Next.js app** — App Router structure,
TypeScript, Tailwind CSS, with API routes for backend logic.

---

## Phase 1 — Analyze the Workflow (do this BEFORE any code)

Read everything the user provided. Extract:

1. **Task**: What does it do? What triggers it? What does it output? How long does it run?
2. **Data flow**: Inputs (user provides), outputs (system returns), intermediate states, history needs.
3. **Audience**: Personal or multi-user? Technical or not? Auth needed?
4. **Actions**: What must the user do? (trigger, configure, view, export, monitor)

### Identify the UI type

Pick one or combine freely:

| Type | When | Pattern |
|---|---|---|
| Run & Result | Manual trigger, quick output | Input form → action button → output panel |
| Chat Interface | Conversational AI, Q&A, agents | Message thread + input bar + typing indicator |
| Monitor & Alert | Scheduled workflow, status watching | Status cards + log feed + alert list |
| Queue & Progress | Long-running jobs | Job table + progress bars + result viewer |
| Data Explorer | Structured data to browse | Filters + sortable table + detail drawer |
| Config & Deploy | Settings before running | Settings form + deploy button + history |
| Multi-step Wizard | Multiple user-facing stages | Stepper with one stage per screen |

---

## Phase 2 — Design Direction (commit BEFORE writing code)

Generic output is a failure. State your design decisions before touching code.

### 2.1 — Purpose, tone, ONE memorable thing

- **Purpose**: What problem does this solve? For whom?
- **Tone** — pick one extreme, commit fully:
  Industrial (control room) · Editorial (magazine) · Terminal (developer dense) ·
  Approachable SaaS (friendly) · Luxury minimal (quiet) · Retro-futuristic (CRT glow) ·
  Brutalist (stark, raw)
- **ONE unforgettable element** — name it explicitly. Examples: "pulsing status beacon",
  "full-bleed terminal log", "oversized animated stat counter", "floating chat bubbles with
  typing shimmer", "glassmorphism sidebar with live activity pulse".

Match aesthetic to domain: scraper → industrial dark, content gen → editorial light,
data pipeline → terminal, customer SaaS → approachable, AI chat → luxury minimal.

### 2.2 — Typography

Never use Inter, Roboto, Arial, system-ui, or Helvetica — they signal "no designer touched this."
Always import from Google Fonts. Pick one display + one body font reinforcing the aesthetic.

Quick reference:

| Aesthetic | Display | Body |
|---|---|---|
| Industrial | Barlow Condensed, Saira | DM Mono, IBM Plex Mono |
| Editorial | Playfair Display, Cormorant | Lora, Source Serif 4 |
| Terminal | Share Tech Mono, VT323 | IBM Plex Mono, Inconsolata |
| Approachable | Plus Jakarta Sans, Outfit | Nunito, DM Sans |
| Luxury minimal | Cormorant Garamond, Bodoni Moda | Jost, Raleway |
| Retro-futuristic | Orbitron, Exo 2 | Share Tech Mono, Rajdhani |

Sizes: app name 3–6rem weight 700+, headings 1.5–2rem, eyebrow labels 0.65–0.75rem uppercase
letter-spaced, body 0.9rem, monospace for all data/logs/timestamps.

### 2.3 — Color + atmosphere

2–3 colors max. Define everything as CSS custom properties in `:root`. Include: background,
surface, border, accent, accent-dim, text, text-muted, success/warning/error semantic colors,
and font-family variables.

Never use flat solid backgrounds — add depth with a noise texture, faint grid/dot pattern,
subtle vignette (dark themes), or tinted off-white (light themes). Never pure #ffffff.

### 2.4 — Layout + motion

**Layout**: Avoid predictable equal-column grids. Use at least one of: asymmetric panel splits,
one oversized element (number/label/indicator), controlled density extremes, or accent-color
structural dividers.

**Motion** — implement at least these:
1. Page load: staggered fade-up (0.05s delay per element)
2. State change: status indicator transforms between idle/running/done/error
3. Output reveal: fade/slide-in, never instant
4. Button feedback: hover lift + active press scale
5. List row hover: subtle bg shift with accent border flash

CSS `@keyframes` only. Durations: 150ms interactions, 300ms reveals, 600ms page load.

---

## Phase 3 — Build

Output a complete, runnable file. No partial snippets or "// TODO" placeholders (except the
workflow connection block).

### Technology

**Default: Next.js 15 (App Router) with TypeScript and Tailwind CSS.**

Project structure:
```
app/
  layout.tsx          # Root layout — imports fonts, global styles
  page.tsx            # Main UI page (or nested routes as needed)
  globals.css         # CSS custom properties + Tailwind base
  api/
    run/
      route.ts        # POST handler — connects to the real workflow
components/
  [ComponentName].tsx # Extracted UI components
lib/
  types.ts            # Shared TypeScript types
  utils.ts            # Helpers (formatDate, cn, etc.)
tailwind.config.ts
next.config.ts
package.json
```

**Key conventions:**
- Use `"use client"` only where browser APIs or interactivity require it — keep server components as the default
- State management: `useState` + `useReducer` for local state; no external state library unless complexity demands it
- Data fetching: Server Components for initial data, `fetch` in Route Handlers for workflow calls
- Fonts: load via `next/font/google` in `layout.tsx` — never `<link>` tags
- Styling: Tailwind utility classes + CSS custom properties in `globals.css` for theme tokens
- All API keys stay in `.env.local`, accessed server-side only (never exposed to the client)

**`package.json` dependencies** (include in output):
```json
{
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@types/node": "^22",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "tailwindcss": "^4.0.0",
    "@tailwindcss/postcss": "^4.0.0",
    "typescript": "^5"
  }
}
```

### Required sections (include all that apply to the UI type)

1. **Header**: App name in display font (large), one-line subtitle, status beacon.
2. **Input/trigger area**: Clearly labeled inputs with placeholders. Action button with
   domain-specific label ("Scrape Now", "Send Message", "Generate", "Run Pipeline") — never
   just "Submit". Accent color, hover lift, active press, disabled state during run.
3. **Status/progress**: Visual state machine (idle → running → done/error) with animation.
   If workflow has named steps, show a progress timeline.
4. **Output/results**: Match format to data — styled text area with copy button for text,
   sortable table with search/filter/export for data, monospace auto-scroll panel for logs,
   full-width preview with copy+regenerate for generated content, message thread with
   bubbles for chat.
5. **History**: Last 10 runs with timestamp, input summary, status badge, restore button.
   Stored in localStorage.
6. **Settings**: Hidden behind gear icon. Stores config in localStorage. Shows "Saved" flash.

### Chat interface specifics

When building a chat/conversational UI, include:
- Message thread with distinct user/assistant bubble styles and timestamps
- Auto-scroll to latest message, smooth scroll behavior
- Input bar pinned to bottom with send button and Enter-to-send
- Typing indicator animation during "response" state
- Message history in localStorage
- Empty state with welcome message or prompt suggestions

### State + data architecture

**Client component state pattern:**
```typescript
// lib/types.ts
export type RunStatus = 'idle' | 'running' | 'done' | 'error';

export interface RunRecord {
  id: string;
  inputs: Record<string, string>;
  output: unknown;
  startedAt: string;
  duration: number;
  status: RunStatus;
}
```

```typescript
// In your "use client" page/component
const [status, setStatus] = useState<RunStatus>('idle');
const [output, setOutput] = useState<unknown>(null);
const [history, setHistory] = useState<RunRecord[]>(() => {
  if (typeof window === 'undefined') return [];
  return JSON.parse(localStorage.getItem('wf_history') || '[]');
});

async function handleRun(inputs: Record<string, string>) {
  setStatus('running');
  try {
    const res = await fetch('/api/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(inputs),
    });
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    setOutput(data);
    setStatus('done');
    // persist to history...
  } catch (err) {
    setStatus('error');
  }
}
```

**API route — connect the real workflow here:**
```typescript
// app/api/run/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const inputs = await req.json();

  // ============================================================
  // CONNECT YOUR REAL WORKFLOW HERE
  // Replace the mock below with your actual workflow call:
  //
  // import { runMyWorkflow } from '@/lib/workflow';
  // const result = await runMyWorkflow(inputs);
  // return NextResponse.json(result);
  // ============================================================

  // Mock: replace with real implementation
  await new Promise(r => setTimeout(r, 1200));
  return NextResponse.json({ result: 'mock output', inputs });
}
```

### Full interactivity

The UI must be a working prototype, not a mockup:
- Action button shows loading state, then populates output with realistic mock data matching
  the workflow's actual output format (real column names, plausible values)
- Status indicator animates through states in real time
- History persists across refresh (localStorage)
- Forms validate inline (border turns error color) — no browser alerts
- Copy buttons write to clipboard with brief "Copied!" tooltip
- Export/download generates a real file (Blob URL) with mock data
- All interactive elements have distinct hover + active + focus states

---

## Phase 4 — Quality Checklist

Verify before outputting. Failure on any design item means it's not done.

**Functionality**: Run/action triggers loading → output · Status animates through states ·
History persists · Settings save/reload · Inline validation · Copy/export work · All elements
have hover+active states.

**Design**: Google Fonts imported (not defaults) · CSS custom properties for all colors ·
Visual identity matches domain · ONE memorable element is prominent · Oversized typographic
element exists · Status uses semantic colors · Background has depth · 3+ motion moments ·
Layout has intentional composition · Responsive at 375px.

**Code**: Next.js App Router structure present · TypeScript throughout (no `any`) ·
`"use client"` only where needed · API route with "CONNECT YOUR REAL WORKFLOW HERE" comment ·
`next/font/google` used for fonts (no `<link>` tags) · Env vars accessed server-side only ·
localStorage keys namespaced · No placeholder text — all labels and mock data reflect the actual workflow.

---

## Phase 5 — Deliver

1. Write all project files to a named subdirectory (e.g., `dashboard/`, `chat-interface/`,
   `admin-panel/`) with the full Next.js structure.
2. Tell the user to run:
   ```bash
   cd <project-dir>
   npm install
   npm run dev
   ```
3. Write 3–5 sentences: what's included, how to wire up the real workflow (reference
   `app/api/run/route.ts`), what to configure in `.env.local`, what to do next. Keep it short.

---

## Edge Cases

- **Prose-only workflow**: Extract inputs/outputs/steps from description. Use details for labels
  and mock data format.
- **No clear output**: Default to a timestamped log viewer.
- **Multi-tenant SaaS**: Add login modal placeholder, user avatar dropdown, plan/usage badge.
  Note Clerk + Supabase as recommended auth/db stack.
- **Specific framework requested**: Output in that framework. If the user explicitly requests
  plain HTML or a single-file prototype, produce a self-contained `index.html` with CSS+JS inline.
- **File upload workflow**: Drag-and-drop zone with dashed border, hover highlight, file name
  display. Accept the file types the workflow uses.
- **AI content generator**: Full-width readable output (not monospace), char count, copy +
  regenerate buttons.
- **Data table output**: Columns from actual workflow fields, alternating rows, search/filter,
  sortable headers, export CSV.
- **Chat/conversational AI**: Follow the chat interface specifics in Phase 3.
