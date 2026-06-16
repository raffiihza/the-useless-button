import { Hono } from "hono";
import { html } from "hono/html";
// Re-export the Durable Object so Wrangler can see it.
export { GlobalCounter } from "./counter";

/**
 * Bindings available in the Hono context.
 * `COUNTER` is the Durable Object namespace declared in wrangler.toml.
 */
type Bindings = {
  COUNTER: DurableObjectNamespace;
};

const app = new Hono<{ Bindings: Bindings }>();

/**
 * Helper: grab the single GlobalCounter DO stub.
 * We use a fixed ID ("global") so every request hits the same instance.
 */
function getCounter(c: { env: Bindings }) {
  const id = c.env.COUNTER.idFromName("global");
  return c.env.COUNTER.get(id);
}

// ─── Routes ───────────────────────────────────────────────────────────────────

/** POST /click — atomically increment and return new count. */
app.post("/click", async (c) => {
  const counter = getCounter(c);
  const res = await counter.fetch(new Request("https://do/click", { method: "POST" }));
  const { count } = (await res.json()) as { count: number };
  return c.json({ count });
});

/** GET /count — return the current global count. */
app.get("/count", async (c) => {
  const counter = getCounter(c);
  const res = await counter.fetch(new Request("https://do/count"));
  const { count } = (await res.json()) as { count: number };
  return c.json({ count });
});

/** GET / — server-rendered HTML page. */
app.get("/", (c) => {
  return c.html(html`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>THE USELESS BUTTON</title>
      <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🔘</text></svg>">
      <style>
        /* ── Reset ──────────────────────────────────────────── */
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #f0ebe0;
          --fg: #1a1a2e;
          --link: #0000EE;
          --visited: #551A8B;
          --red: #CC0000;
          --border: #888;
          --accent: #FF6600;
          --gray: #666;
          --light-gray: #ccc;
          --inset-shadow: inset 2px 2px 4px rgba(0,0,0,0.15), inset -1px -1px 2px rgba(255,255,255,0.5);
          --outset-shadow: 2px 2px 0 #555, -1px -1px 0 #fff, 1px -1px 0 #fff, -1px 1px 0 #fff;
        }

        body {
          font-family: 'Courier New', 'Lucida Console', monospace;
          background: var(--bg);
          color: var(--fg);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          overflow-x: hidden;
          user-select: none;
          position: relative;
        }

        /* ── Scanline overlay ───────────────────────────────── */
        body::before {
          content: '';
          position: fixed;
          inset: 0;
          background: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0,0,0,0.015) 2px,
            rgba(0,0,0,0.015) 4px
          );
          pointer-events: none;
          z-index: 9999;
        }

        /* ── Paper texture ──────────────────────────────────── */
        body::after {
          content: '';
          position: fixed;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
          pointer-events: none;
          z-index: 9998;
        }

        /* ── Top browser bar (decorative) ───────────────────── */
        .browser-bar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 28px;
          background: linear-gradient(180deg, #e8e8e8, #c0c0c0);
          border-bottom: 2px outset #ddd;
          display: flex;
          align-items: center;
          padding: 0 8px;
          gap: 6px;
          z-index: 100;
          font-family: 'Tahoma', 'Segoe UI', sans-serif;
          font-size: 11px;
          color: #333;
        }

        .browser-bar .dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          border: 1px solid #999;
        }
        .browser-bar .dot.r { background: #ff4444; }
        .browser-bar .dot.y { background: #ffbb33; }
        .browser-bar .dot.g { background: #00cc00; }

        .browser-bar .url-bar {
          flex: 1;
          background: #fff;
          border: 2px inset #aaa;
          padding: 1px 6px;
          font-size: 11px;
          color: #333;
          margin: 0 4px;
          height: 18px;
          display: flex;
          align-items: center;
          font-family: 'Tahoma', sans-serif;
        }

        .browser-bar .url-bar span {
          color: var(--link);
          text-decoration: underline;
        }

        /* ── Status bar (bottom) ────────────────────────────── */
        .status-bar {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          height: 24px;
          background: linear-gradient(180deg, #e0e0e0, #c8c8c8);
          border-top: 2px outset #ddd;
          display: flex;
          align-items: center;
          padding: 0 10px;
          z-index: 100;
          font-family: 'Tahoma', 'Segoe UI', sans-serif;
          font-size: 11px;
          color: #444;
          gap: 12px;
        }

        .status-bar .zone {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .status-bar .zone + .zone {
          border-left: 1px solid #aaa;
          padding-left: 12px;
        }

        /* ── Main content wrapper ───────────────────────────── */
        .page {
          position: relative;
          z-index: 10;
          width: min(680px, 92vw);
          margin-top: 40px;
          margin-bottom: 32px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        /* ── Decorative HR ──────────────────────────────────── */
        .fancy-hr {
          width: 100%;
          height: 6px;
          border: none;
          background: repeating-linear-gradient(
            90deg,
            var(--link) 0px,
            var(--link) 8px,
            transparent 8px,
            transparent 12px,
            var(--visited) 12px,
            var(--visited) 20px,
            transparent 20px,
            transparent 24px
          );
          margin: 1.2rem 0;
        }

        /* ── Title area ─────────────────────────────────────── */
        .title-block {
          text-align: center;
          margin-bottom: 0.6rem;
        }

        .title-block h1 {
          font-family: Georgia, 'Times New Roman', serif;
          font-size: clamp(2rem, 6vw, 3.5rem);
          font-weight: 700;
          letter-spacing: 0.02em;
          color: var(--fg);
          text-shadow: 2px 2px 0 rgba(0,0,0,0.08);
          line-height: 1.1;
        }

        .title-block h1 .blink-text {
          animation: blink-anim 1s step-end infinite;
        }

        @keyframes blink-anim {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }

        .subtitle {
          font-family: 'Courier New', monospace;
          font-size: clamp(0.75rem, 2vw, 0.95rem);
          color: var(--gray);
          margin-top: 0.3rem;
        }

        .subtitle a {
          color: var(--link);
          text-decoration: underline;
          cursor: help;
        }

        .subtitle a:visited {
          color: var(--visited);
        }

        /* ── Marquee-style rotating message ─────────────────── */
        .marquee-wrap {
          width: 100%;
          overflow: hidden;
          border: 2px inset #aaa;
          background: #fffff0;
          padding: 4px 0;
          margin: 1rem 0;
          position: relative;
        }

        .marquee-inner {
          display: inline-block;
          white-space: nowrap;
          animation: marquee-scroll 18s linear infinite;
          font-family: 'Courier New', monospace;
          font-size: clamp(0.7rem, 1.8vw, 0.85rem);
          color: var(--red);
          padding-left: 100%;
        }

        @keyframes marquee-scroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-100%); }
        }

        /* ── The Button ─────────────────────────────────────── */
        #the-button {
          position: relative;
          z-index: 50;
          font-family: 'Impact', 'Arial Black', Haettenschweiler, sans-serif;
          font-size: clamp(1.6rem, 5vw, 2.8rem);
          font-weight: 900;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #fff;
          background: var(--link);
          border: 4px outset #5555ff;
          border-radius: 0;
          padding: 0.7em 1.6em;
          cursor: pointer;
          box-shadow:
            4px 4px 0 #000088,
            8px 8px 0 rgba(0,0,0,0.1);
          text-shadow: 2px 2px 0 rgba(0,0,0,0.3);
          transition: none;
          margin: 1.5rem 0;
          outline: 3px solid var(--fg);
          outline-offset: 4px;
        }

        #the-button:hover {
          background: #0000CC;
          cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3Ctext y='28' font-size='28'%3E👆%3C/text%3E%3C/svg%3E") 16 0, pointer;
        }

        #the-button:active {
          border-style: inset;
          box-shadow: 2px 2px 0 #000088;
          transform: translate(2px, 2px);
        }

        /* ── Stats box ──────────────────────────────────────── */
        .stats-box {
          width: 100%;
          border: 3px ridge #aaa;
          background: #fffff0;
          padding: 1.2rem 1.5rem;
          margin: 1rem 0;
          position: relative;
        }

        .stats-box::before {
          content: '╔══ GLOBAL USELESSNESS REPORT ══╗';
          position: absolute;
          top: -12px;
          left: 50%;
          transform: translateX(-50%);
          background: #fffff0;
          padding: 0 8px;
          font-family: 'Courier New', monospace;
          font-size: 0.7rem;
          color: var(--gray);
          white-space: nowrap;
        }

        .global-count {
          font-family: Georgia, serif;
          font-size: clamp(2rem, 7vw, 4rem);
          font-weight: 700;
          color: var(--red);
          text-align: center;
          line-height: 1;
          text-shadow: 1px 1px 0 rgba(0,0,0,0.06);
        }

        .global-count .label {
          display: block;
          font-family: 'Courier New', monospace;
          font-size: clamp(0.65rem, 1.5vw, 0.8rem);
          font-weight: 400;
          color: var(--gray);
          text-shadow: none;
          margin-bottom: 0.3rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }

        .stats-details {
          margin-top: 0.8rem;
          padding-top: 0.8rem;
          border-top: 1px dashed var(--light-gray);
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 0.5rem;
        }

        .stat-item {
          font-family: 'Courier New', monospace;
          font-size: clamp(0.65rem, 1.5vw, 0.8rem);
          color: var(--gray);
        }

        .stat-item strong {
          color: var(--fg);
        }

        /* ── Under construction banner ──────────────────────── */
        .construction {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 6px 0;
          margin: 0.8rem 0;
          font-family: 'Courier New', monospace;
          font-size: 0.75rem;
          color: var(--accent);
          text-transform: uppercase;
          letter-spacing: 0.15em;
        }

        .construction .stripe {
          flex: 1;
          height: 8px;
          background: repeating-linear-gradient(
            -45deg,
            var(--accent) 0px,
            var(--accent) 8px,
            #1a1a2e 8px,
            #1a1a2e 16px
          );
        }

        /* ── Toast (popup-window style) ─────────────────────── */
        .toast {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) scale(0.8);
          z-index: 5000;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.2s, transform 0.2s;
          min-width: 280px;
          max-width: 420px;
        }

        .toast.show {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }

        .toast-frame {
          border: 3px outset #ddd;
          background: #f0f0f0;
          box-shadow: 6px 6px 0 rgba(0,0,0,0.2);
        }

        .toast-titlebar {
          background: linear-gradient(90deg, #000080, #1084d0);
          color: #fff;
          font-family: 'Tahoma', 'Segoe UI', sans-serif;
          font-size: 11px;
          font-weight: 700;
          padding: 3px 6px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .toast-close {
          background: #c0c0c0;
          border: 2px outset #ddd;
          color: #000;
          font-size: 10px;
          width: 16px;
          height: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-family: 'Tahoma', sans-serif;
          line-height: 1;
          padding: 0;
        }

        .toast-close:active {
          border-style: inset;
        }

        .toast-body {
          padding: 16px 20px;
          font-family: 'Tahoma', 'Segoe UI', sans-serif;
          font-size: 13px;
          color: #000;
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .toast-icon {
          font-size: 28px;
          flex-shrink: 0;
          line-height: 1;
        }

        .toast-text {
          flex: 1;
          line-height: 1.4;
        }

        .toast-buttons {
          display: flex;
          justify-content: center;
          padding: 0 16px 12px;
          gap: 8px;
        }

        .toast-btn {
          font-family: 'Tahoma', 'Segoe UI', sans-serif;
          font-size: 11px;
          padding: 3px 20px;
          background: #e0e0e0;
          border: 2px outset #ddd;
          cursor: pointer;
        }

        .toast-btn:active {
          border-style: inset;
        }

        /* ── Mute toggle ────────────────────────────────────── */
        .mute-btn {
          position: fixed;
          bottom: 32px;
          right: 10px;
          z-index: 200;
          background: #e0e0e0;
          border: 2px outset #ddd;
          color: #333;
          font-size: 14px;
          width: 28px;
          height: 28px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Tahoma', sans-serif;
        }

        .mute-btn:active {
          border-style: inset;
        }

        /* ── Confetti canvas ────────────────────────────────── */
        #confetti-canvas {
          position: fixed;
          inset: 0;
          z-index: 600;
          pointer-events: none;
        }

        /* ── Screen shake ───────────────────────────────────── */
        @keyframes shake {
          0%, 100% { transform: translate(0); }
          20%      { transform: translate(-5px, 3px); }
          40%      { transform: translate(4px, -5px); }
          60%      { transform: translate(-3px, 5px); }
          80%      { transform: translate(5px, -2px); }
        }

        body.shaking {
          animation: shake 0.35s ease-in-out;
        }

        /* ── Inversion flash ────────────────────────────────── */
        body.inverted {
          filter: invert(1);
          transition: filter 0.04s;
        }

        /* ── Glitch text effect ─────────────────────────────── */
        @keyframes glitch {
          0%   { clip-path: inset(40% 0 61% 0); transform: translate(-2px, 2px); }
          20%  { clip-path: inset(92% 0 1% 0); transform: translate(1px, -1px); }
          40%  { clip-path: inset(43% 0 1% 0); transform: translate(-1px, 3px); }
          60%  { clip-path: inset(25% 0 58% 0); transform: translate(3px, 1px); }
          80%  { clip-path: inset(54% 0 7% 0); transform: translate(-3px, -2px); }
          100% { clip-path: inset(58% 0 43% 0); transform: translate(2px, -3px); }
        }

        .glitch-wrap {
          position: relative;
          display: inline-block;
        }

        .glitch-wrap::after {
          content: attr(data-text);
          position: absolute;
          left: 2px;
          top: 0;
          color: var(--red);
          overflow: hidden;
          animation: glitch 2s infinite linear alternate-reverse;
          pointer-events: none;
        }

        /* ── Guestbook link ─────────────────────────────────── */
        .guestbook {
          margin-top: 1rem;
          font-family: 'Courier New', monospace;
          font-size: 0.75rem;
          color: var(--gray);
          text-align: center;
        }

        .guestbook a {
          color: var(--link);
          text-decoration: underline;
          cursor: help;
        }

        /* ── Counter digits animation ───────────────────────── */
        .digit-roll {
          display: inline-block;
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        /* ── Responsive tweaks ──────────────────────────────── */
        @media (max-width: 480px) {
          .browser-bar { font-size: 9px; height: 22px; }
          .status-bar { font-size: 9px; height: 20px; }
          .stats-box { padding: 0.8rem 1rem; }
          .stats-box::before { font-size: 0.6rem; }
          #the-button { padding: 0.5em 1em; }
        }
      </style>
    </head>
    <body>
      <!-- Decorative browser chrome -->
      <div class="browser-bar">
        <div class="dot r"></div>
        <div class="dot y"></div>
        <div class="dot g"></div>
        <div class="url-bar">
          <span>http://</span>app.theuselessbutton.workers.dev<b>/</b>
        </div>
      </div>

      <div class="page">
        <div class="title-block">
          <h1>
            <span class="glitch-wrap" data-text="THE USELESS">THE USELESS</span><br>
            BUTTON<span class="blink-text">_</span>
          </h1>
          <p class="subtitle">
            <!-- #echo var="DATE_LOCAL" -->est. 1996 &bull;
            <a href="#">this page has been viewed 0 times</a>
          </p>
        </div>

        <hr class="fancy-hr">

        <div class="marquee-wrap">
          <div class="marquee-inner" id="rotating-msg">
            &#9888; You're making a difference. Not a good one. &#9888;
            &nbsp;&nbsp;&bull;&nbsp;&nbsp;
            Every click counts. Literally no one knows why.
            &nbsp;&nbsp;&bull;&nbsp;&nbsp;
            Scientists agree: this is pointless.
            &nbsp;&nbsp;&bull;&nbsp;&nbsp;
            Your contribution to society: +1 useless click.
          </div>
        </div>

        <button id="the-button">DO NOT PRESS</button>

        <div class="construction">
          <div class="stripe"></div>
          <span>&#9888; under perpetual construction &#9888;</span>
          <div class="stripe"></div>
        </div>

        <div class="stats-box">
          <div class="global-count" id="global-count">
            <span class="label">total useless presses recorded</span>
            loading&hellip;
          </div>
          <div class="stats-details">
            <div class="stat-item" id="personal-count">
              <strong>YOU:</strong> 0 presses
            </div>
            <div class="stat-item" id="time-wasted">
              <strong>COLLECTIVE WASTE:</strong> calculating&hellip;
            </div>
          </div>
        </div>

        <hr class="fancy-hr">

        <div class="guestbook">
          <a href="#">&#9993; Sign the guestbook</a> &bull;
          <a href="#">Best viewed in Netscape Navigator 4.0</a> &bull;
          <a href="#">Webring</a>
        </div>
      </div>

      <div class="toast" id="toast">
        <div class="toast-frame">
          <div class="toast-titlebar">
            <span>system alert</span>
            <button class="toast-close" id="toast-close">x</button>
          </div>
          <div class="toast-body">
            <span class="toast-icon">&#9888;</span>
            <span class="toast-text" id="toast-text"></span>
          </div>
          <div class="toast-buttons">
            <button class="toast-btn" id="toast-ok">OK</button>
          </div>
        </div>
      </div>

      <canvas id="confetti-canvas"></canvas>

      <button class="mute-btn" id="mute-btn" title="Toggle sound">&#128266;</button>

      <!-- Decorative status bar -->
      <div class="status-bar">
        <div class="zone">&#128274; Not secure</div>
        <div class="zone" id="status-zone">Document: Done</div>
        <div class="zone">&#127760; Online</div>
      </div>

      <script src="/app.js"></script>
    </body>
    </html>
  `);
});

export default app;
