# The Useless Button 🚫🔘

A giant button that does dramatic, meaningless things — with a **live global click counter** shared by everyone in the world.

**[Live Demo](https://app.theuselessbutton.workers.dev/)**

## What is this?

It's a joke app. You press the button. It does something random and dramatic (confetti, screen shake, the button runs away, fake errors). The global counter goes up. Nothing of value is accomplished.

## Features

- **DO NOT PRESS** — a big, satisfying button you will absolutely press
- **Live global counter** — powered by a Cloudflare Durable Object (atomic, persistent, shared across all visitors)
- **Random dramatic effects** — confetti bursts, screen shakes, button teleportation, color inversion, achievement toasts, fake errors, and more
- **Personal counter** — your own shameful click count, stored in localStorage
- **Time wasted estimator** — see how many collective hours humanity has lost
- **Rotating absurd messages** — because you need motivation to keep clicking
- **Click sound** — a tiny generated tone (toggleable with the 🔊 button)
- **Polling updates** — the global count climbs in real-time as others click

## Stack

- [Hono](https://hono.dev/) — lightweight web framework with JSX for server-rendered HTML
- [Cloudflare Workers](https://workers.cloudflare.com/) — edge deployment
- [Durable Objects](https://developers.cloudflare.com/durable-objects/) — atomic global counter (not KV!)
- TypeScript (backend) + vanilla JS (frontend)
- No React, no bundler, no npm frontend deps

## Prerequisites

- Node.js ≥ 18
- A Cloudflare account (free tier works — Durable Objects are included)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) (installed as a dev dependency)

## Getting started

```bash
# Install dependencies
npm install

# Run locally (starts wrangler dev server)
npm run dev
```

Then open http://localhost:8787 in your browser.

## Deploying

```bash
npm run deploy
```

This deploys to Cloudflare Workers. The Durable Object binding and migration are already configured in `wrangler.toml`.

> **Note:** Durable Objects require a paid Workers plan (the $5/mo plan, which has a generous free tier). The rest of the app works on the free plan.

## Project structure

```
├── src/
│   ├── index.ts        # Hono app, routes, and server-rendered HTML
│   └── counter.ts      # GlobalCounter Durable Object
├── public/
│   └── app.js          # Client-side effects and fetch logic
├── wrangler.toml       # Cloudflare Workers config + DO bindings
├── tsconfig.json
├── package.json
└── README.md
```

## How it works

1. `GET /` — Hono renders the full HTML page with inline styles (server-side JSX)
2. Client JS polls `GET /count` every 4 seconds for live updates
3. On click, client sends `POST /click` → the Durable Object atomically increments the counter
4. The Durable Object stores the count in its persistent storage (not KV!)
5. Random effects fire client-side — confetti, shake, teleport, toasts, etc.

## License

Do whatever you want with it. It's a useless button. 🎉
