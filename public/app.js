/**
 * The Useless Button — client-side logic.
 * Handles clicks, effects, polling, and localStorage persistence.
 * Redesigned with "Forgotten Web" aesthetic.
 */
(function () {
  "use strict";

  // ─── DOM refs ─────────────────────────────────────────────────────────────
  const button      = document.getElementById("the-button");
  const globalEl    = document.getElementById("global-count");
  const personalEl  = document.getElementById("personal-count");
  const wastedEl    = document.getElementById("time-wasted");
  const msgEl       = document.getElementById("rotating-msg");
  const toastEl     = document.getElementById("toast");
  const toastText   = document.getElementById("toast-text");
  const toastClose  = document.getElementById("toast-close");
  const toastOk     = document.getElementById("toast-ok");
  const muteBtn     = document.getElementById("mute-btn");
  const statusZone  = document.getElementById("status-zone");
  const canvas      = document.getElementById("confetti-canvas");
  const ctx         = canvas.getContext("2d");

  // ─── State ────────────────────────────────────────────────────────────────
  let globalCount   = 0;
  let personalCount = parseInt(localStorage.getItem("useless-personal") || "0", 10);
  let muted         = localStorage.getItem("useless-muted") === "true";
  let clicking      = false;

  // ─── Mute ─────────────────────────────────────────────────────────────────
  function updateMuteBtn() {
    muteBtn.innerHTML = muted ? "&#128264;" : "&#128266;";
  }
  updateMuteBtn();

  muteBtn.addEventListener("click", () => {
    muted = !muted;
    localStorage.setItem("useless-muted", muted);
    updateMuteBtn();
  });

  // ─── Sound (Web Audio API — retro click tone) ─────────────────────────────
  let audioCtx;
  function playClick() {
    if (muted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc  = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      // Square wave for that retro PC speaker vibe
      osc.type = "square";
      osc.frequency.setValueAtTime(600 + Math.random() * 800, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
      osc.start(audioCtx.currentTime);
      osc.stop(audioCtx.currentTime + 0.08);
    } catch (_) { /* audio not available */ }
  }

  // ─── Poll global count ───────────────────────────────────────────────────
  async function fetchCount() {
    try {
      statusZone.textContent = "Transferring data from http://app.theuselessbutton.workers.dev/count ...";
      const res = await fetch("/count");
      const data = await res.json();
      globalCount = data.count;
      render();
      statusZone.textContent = "Document: Done";
    } catch (_) {
      statusZone.textContent = "Error: connection refused";
    }
  }

  fetchCount();
  setInterval(fetchCount, 4000);

  // ─── Render ──────────────────────────────────────────────────────────────
  function render() {
    globalEl.innerHTML =
      '<span class="label">total useless presses recorded</span>' +
      globalCount.toLocaleString();
    personalEl.innerHTML = "<strong>YOU:</strong> " + personalCount.toLocaleString() + " presses";
    wastedEl.innerHTML = "<strong>COLLECTIVE WASTE:</strong> " + formatTime(globalCount * 0.5);
  }

  function formatTime(seconds) {
    if (seconds < 60) return Math.round(seconds) + "s";
    const mins = seconds / 60;
    if (mins < 60)  return Math.round(mins) + " min";
    const hrs = mins / 60;
    if (hrs < 24)   return hrs.toFixed(1) + " hrs";
    const days = hrs / 24;
    if (days < 365) return days.toFixed(1) + " days";
    const yrs = days / 365.25;
    return yrs.toFixed(1) + " YEARS";
  }

  // ─── Marquee messages ────────────────────────────────────────────────────
  const messages = [
    "⚠ You're making a difference. Not a good one. ⚠",
    "• Every click counts. Literally no one knows why. •",
    "• Scientists agree: this is pointless. •",
    "• Your contribution to society: +1 useless click. •",
    "• Fun fact: this button has no purpose. •",
    "• Achievement progress: meaningless. •",
    "• You could be sleeping right now. •",
    "• The button appreciates your sacrifice. •",
    "• Interns were harmed in the making of this counter. (Not really.) •",
    "• Loading more reasons to stop… failed. •",
    "• Congratulations! You've unlocked: nothing. •",
    "• This message will self-destruct. (It won't.) •",
    "• Pat yourself on the back. Or don't. •",
    "• The button has been pressed more times than your luck has run out. •",
    "• In an alternate universe, you didn't click this. •",
  ];
  let msgIdx = 0;

  function rotateMessage() {
    msgIdx = (msgIdx + 1) % messages.length;
    msgEl.textContent = messages[msgIdx];
  }
  setInterval(rotateMessage, 9000);

  // ─── Achievement toasts ──────────────────────────────────────────────────
  const achievements = [
    "Achievement: Wasted 0.4 seconds",
    "Achievement: Pointless Persistence",
    "Achievement: First of Many Regrets",
    "Achievement: Finger Workout Complete",
    "Achievement: Contributed Nothing",
    "Achievement: Master of the Obvious",
    "Achievement: Professional Time Waster",
    "Achievement: Click Addict",
    "Achievement: Zero Impact Hero",
    "Achievement: You Thought Something Would Happen?",
    "Achievement: Web 0.0 Pioneer",
    "Achievement: Visitor #" + (Math.floor(Math.random() * 9999) + 1),
  ];

  function showToast(text) {
    toastText.textContent = text;
    toastEl.classList.add("show");
  }

  function hideToast() {
    toastEl.classList.remove("show");
  }

  toastClose.addEventListener("click", hideToast);
  toastOk.addEventListener("click", hideToast);
  // Auto-dismiss after 3s
  let toastTimer;
  const origShowToast = showToast;
  // Override showToast to include auto-dismiss
  window._showToast = function(text) {
    origShowToast(text);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 3000);
  };

  // ─── Useless stats ───────────────────────────────────────────────────────
  const uselessStats = [
    "You could have blinked twice.",
    "That's 0.4 seconds you'll never get back.",
    "In that time, a snail moved 2mm.",
    "You just burned 0.003 calories. Maybe.",
    "A hamster wheel turned once somewhere.",
    "Your keyboard is judging you.",
    "0.000001% of your life, gone.",
    "The server sighed.",
    "Your ISP is watching. (They're bored too.)",
    "This click traveled through 12 routers for nothing.",
    "A packet was lost in your honor.",
    "404: Purpose not found.",
  ];

  // ─── Effects pool ────────────────────────────────────────────────────────
  const effects = [
    () => spawnConfetti(),
    () => {
      document.body.classList.add("shaking");
      setTimeout(() => document.body.classList.remove("shaking"), 400);
    },
    () => teleportButton(),
    () => window._showToast(achievements[Math.floor(Math.random() * achievements.length)]),
    () => window._showToast(uselessStats[Math.floor(Math.random() * uselessStats.length)]),
    () => fakeError(),
    () => {
      document.body.classList.add("inverted");
      setTimeout(() => document.body.classList.remove("inverted"), 200);
    },
    () => {
      button.style.transform = "scale(1.15) rotate(2deg)";
      setTimeout(() => { button.style.transform = ""; }, 200);
    },
    () => {
      // Double shake
      document.body.classList.add("shaking");
      setTimeout(() => {
        document.body.classList.remove("shaking");
        setTimeout(() => {
          document.body.classList.add("shaking");
          setTimeout(() => document.body.classList.remove("shaking"), 250);
        }, 80);
      }, 250);
    },
    () => fakeCrash(),
    () => cursorTrail(),
    () => fakeBSOD(),
    () => popUnder(),
  ];

  // ─── Teleport button ─────────────────────────────────────────────────────
  function teleportButton() {
    const pad = 40;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = button.getBoundingClientRect();
    const x = pad + Math.random() * (vw - rect.width - pad * 2);
    const y = pad + Math.random() * (vh - rect.height - pad * 2);
    button.style.position = "fixed";
    button.style.left = x + "px";
    button.style.top  = y + "px";
    button.style.zIndex = "9000";
    setTimeout(() => {
      button.style.position = "";
      button.style.left = "";
      button.style.top  = "";
      button.style.zIndex = "";
    }, 1200);
  }

  // ─── Fake error (dialog-box style) ───────────────────────────────────────
  function fakeError() {
    const errors = [
      "Error 418: I'm a teapot",
      "Error 0x000000: Click overflow",
      "Fatal: button.exe has stopped working",
      "segfault at 0xCLICK (useless memory access)",
      "Error: insufficient purpose",
      "KERNEL PANIC: too many clicks",
    ];
    window._showToast(errors[Math.floor(Math.random() * errors.length)]);
  }

  // ─── Fake crash ──────────────────────────────────────────────────────────
  function fakeCrash() {
    const orig = button.textContent;
    button.textContent = "NOT RESPONDING";
    button.style.background = "#888";
    button.style.color = "#ccc";
    setTimeout(() => {
      button.textContent = "Recovering...";
      setTimeout(() => {
        button.textContent = orig;
        button.style.background = "";
        button.style.color = "";
      }, 600);
    }, 800);
  }

  // ─── Fake BSOD ──────────────────────────────────────────────────────────
  function fakeBSOD() {
    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;background:#0000AA;color:#fff;z-index:10000;" +
      "display:flex;flex-direction:column;align-items:center;justify-content:center;" +
      "font-family:'Courier New',monospace;padding:2rem;text-align:center;";
    overlay.innerHTML =
      '<div style="font-size:2rem;margin-bottom:1rem;">:(</div>' +
      '<div style="font-size:0.85rem;line-height:1.6;max-width:400px;">' +
      'A problem has been detected and this button has been shut down to prevent damage to your productivity.' +
      '<br><br>USELESS_CLICK_EXCEPTION' +
      '<br><br>If this is the first time you\'ve seen this stop error, restart your expectations.' +
      '<br><br>Technical information:<br>*** STOP: 0x0000000A (0xCLICK, 0x0000, 0x0000, 0x0000)' +
      '</div>';
    document.body.appendChild(overlay);
    setTimeout(() => {
      overlay.style.transition = "opacity 0.3s";
      overlay.style.opacity = "0";
      setTimeout(() => overlay.remove(), 300);
    }, 2000);
  }

  // ─── Cursor trail ────────────────────────────────────────────────────────
  function cursorTrail() {
    const trails = [];
    const colors = ["#0000EE", "#551A8B", "#CC0000", "#FF6600"];
    for (let i = 0; i < 8; i++) {
      const el = document.createElement("div");
      el.style.cssText =
        "position:fixed;width:8px;height:8px;border-radius:50%;pointer-events:none;z-index:800;" +
        "background:" + colors[i % colors.length] + ";opacity:0.8;" +
        "transition:opacity 0.5s;transform:scale(" + (1 - i * 0.1) + ");";
      document.body.appendChild(el);
      trails.push(el);
    }
    function move(e) {
      trails.forEach((t, i) => {
        setTimeout(() => {
          t.style.left = (e.clientX - 4) + "px";
          t.style.top  = (e.clientY - 4) + "px";
        }, i * 30);
      });
    }
    document.addEventListener("mousemove", move);
    setTimeout(() => {
      document.removeEventListener("mousemove", move);
      trails.forEach(t => { t.style.opacity = "0"; setTimeout(() => t.remove(), 500); });
    }, 2000);
  }

  // ─── Pop-under ad parody ─────────────────────────────────────────────────
  function popUnder() {
    const popup = document.createElement("div");
    popup.style.cssText =
      "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) scale(0.9);" +
      "z-index:7000;opacity:0;transition:all 0.2s;border:3px outset #ddd;background:#f0f0f0;" +
      "box-shadow:6px 6px 0 rgba(0,0,0,0.2);width:260px;";
    popup.innerHTML =
      '<div style="background:linear-gradient(90deg,#000080,#1084d0);color:#fff;' +
      'font:700 11px Tahoma,sans-serif;padding:3px 6px;display:flex;justify-content:space-between;' +
      'align-items:center;"><span>Special Offer!</span>' +
      '<button style="background:#c0c0c0;border:2px outset #ddd;font-size:10px;width:16px;height:16px;' +
      'cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;" ' +
      'onclick="this.closest(\'div\').parentElement.remove()">x</button></div>' +
      '<div style="padding:16px;font:13px Tahoma,sans-serif;text-align:center;color:#000;">' +
      '<div style="font-size:28px;margin-bottom:8px;">&#127881;</div>' +
      '<b>CONGRATULATIONS!</b><br><br>You are the <b>1,000,000th</b> visitor!<br><br>' +
      '<span style="font-size:11px;color:#666;">(You\'re not. There is no prize.)</span></div>';
    document.body.appendChild(popup);
    requestAnimationFrame(() => {
      popup.style.opacity = "1";
      popup.style.transform = "translate(-50%, -50%) scale(1)";
    });
    setTimeout(() => {
      popup.style.opacity = "0";
      popup.style.transform = "translate(-50%, -50%) scale(0.8)";
      setTimeout(() => popup.remove(), 300);
    }, 2500);
  }

  // ─── Confetti ────────────────────────────────────────────────────────────
  let confettiPieces = [];
  let animating = false;

  function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function spawnConfetti() {
    // Use the web-nostalgic color palette
    const colors = ["#0000EE", "#551A8B", "#CC0000", "#FF6600", "#008000", "#FFD700"];
    for (let i = 0; i < 70; i++) {
      confettiPieces.push({
        x: Math.random() * canvas.width,
        y: -10 - Math.random() * 60,
        w: 4 + Math.random() * 6,
        h: 8 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        vy: 2 + Math.random() * 4,
        vx: (Math.random() - 0.5) * 3,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12,
        life: 1,
      });
    }
    if (!animating) {
      animating = true;
      requestAnimationFrame(drawConfetti);
    }
  }

  function drawConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiPieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.life -= 0.008;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    confettiPieces = confettiPieces.filter((p) => p.life > 0 && p.y < canvas.height + 20);
    if (confettiPieces.length > 0) {
      requestAnimationFrame(drawConfetti);
    } else {
      animating = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  // ─── Click handler ───────────────────────────────────────────────────────
  async function handleClick() {
    if (clicking) return;
    clicking = true;

    personalCount++;
    globalCount++;
    localStorage.setItem("useless-personal", personalCount);
    render();
    playClick();

    // Random effect
    const effect = effects[Math.floor(Math.random() * effects.length)];
    effect();

    // Update status bar
    statusZone.textContent = "POST /click ...";

    try {
      const res = await fetch("/click", { method: "POST" });
      const data = await res.json();
      globalCount = data.count;
      render();
      statusZone.textContent = "200 OK (" + Math.round(Math.random() * 120 + 20) + "ms)";
    } catch (_) {
      statusZone.textContent = "Error: network failure";
    }

    clicking = false;
  }

  button.addEventListener("click", handleClick);

  // ─── Initial render ──────────────────────────────────────────────────────
  render();
})();
