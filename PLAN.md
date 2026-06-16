Build a complete, deployable Cloudflare Workers app called "The Useless Button" using the Hono framework + TypeScript. It's a joke app: one giant button that does dramatic, meaningless things, plus a LIVE GLOBAL click counter shared by everyone in the world.



\## Stack \& constraints

\- Hono (with hono/jsx for server-side rendered HTML — no React, no build-heavy frontend framework).

\- TypeScript, deployed via Wrangler. No bundler beyond what Wrangler/Hono need.

\- Use a Durable Object as the global counter store (atomic increments — do NOT use KV for the counter, since KV can't handle concurrent increments reliably).

\- Keep it to a small number of files. No database, no auth, no external APIs.

\- All client-side JS should be small and inline (or a single served /app.js). No npm frontend deps.



\## Core features

1\. GET / — server-rendered page with:

&#x20;  - A huge, satisfying, center-screen button labeled something like "DO NOT PRESS".

&#x20;  - The current global click count displayed prominently ("This button has been uselessly pressed 1,234,567 times").

&#x20;  - Clean, fun, slightly absurd styling (big gradients, playful fonts, dark mode by default).

2\. POST /click — atomically increments the global counter via the Durable Object and returns the new count as JSON.

3\. GET /count — returns the current global count as JSON (so the page can poll/refresh).

4\. On each press (client-side):

&#x20;  - Increment optimistically, then sync with the POST /click response.

&#x20;  - Trigger a RANDOM dramatic-but-meaningless effect each time, chosen from a pool, e.g.: confetti burst, screen shake, the button briefly runs away/teleports, a random "achievement unlocked" toast ("Achievement: Wasted 0.4 seconds"), a random useless stat ("You could have blinked twice"), a fake error that resolves itself, color inversion flash.

&#x20;  - A rotating pool of absurd messages near the button.

5\. Track a PERSONAL click count in localStorage and show "You personally: N presses" alongside the global count.



\## Nice-to-haves (implement if quick)

\- A mute/unmute toggle for a tiny click sound (Web Audio API, generated tone — no audio files).

\- "Time wasted" estimator derived from total clicks (e.g., clicks \* 0.5s, shown in a human-readable format).

\- Subtle live-ish updates: poll GET /count every few seconds so the global number visibly climbs.



\## Project structure

\- src/index.ts — Hono app + routes + JSX page.

\- src/counter.ts — the Durable Object class (e.g., GlobalCounter) with increment + get methods.

\- public/app.js (or inline) — client effects + fetch logic.

\- wrangler.toml — correct Durable Object binding + migration config, compatibility\_date set.

\- package.json — scripts: dev (wrangler dev), deploy (wrangler deploy).

\- tsconfig.json.

\- README.md — what it is, the joke, how to install (npm install), run locally (npm run dev), and deploy (npm run deploy), plus a note that it needs a paid-free Workers account and that Durable Objects are used for the counter.



\## Acceptance criteria

\- `npm install` then `npm run dev` runs locally without errors and the button works + counter increments.

\- Refreshing the page preserves the global count (persisted in the Durable Object).

\- Opening in two tabs and clicking in one shows the higher count in the other after a refresh/poll.

\- `npm run deploy` is configured correctly (wrangler.toml has the DO binding + migration).

\- Code is clean, commented where non-obvious, and the README is accurate.



Build the whole thing end to end, make sure it typechecks, and tell me the exact commands to run it locally and deploy it.

