(() => {
  "use strict";

  /* =========================================================
     VERIFIED SINHALA & TAMIL NEW YEAR DATES (2026–2031)
     Main New Year's Day (Aluth Avurudu / Puthandu, April 14).
     Edit easily below if you wish to target April 13 Eve or a
     custom auspicious Nakath date.
     ========================================================= */
  const DATES = {
    2026: "2026-04-14",
    2027: "2027-04-14",
    2028: "2028-04-14",
    2029: "2029-04-14",
    2030: "2030-04-14",
    2031: "2031-04-14"
  };

  const FUN_FACTS = [
    "Aluth Avurudu and Puthandu celebrate the sun's auspicious transit from Meena (Pisces) to Mesha (Aries).",
    "Boiling fresh milk in a clay pot until it overflows symbolizes overflowing abundance and prosperity for the household.",
    "The melodic call of the Asian koel (koha) announces the arrival of Avurudu season across Sri Lanka every April.",
    "Festive tables overflow with kiribath (milk rice), crispy kokis rosettes, kavum oil cakes, and mung kavum.",
    "Intricate kolam patterns drawn with rice flour greet guests at doorways with harmony and warmth.",
    "Families play traditional Avurudu games like raban gaseema (drum playing), kana mutti, and pillow fighting.",
    "Tap anywhere to scatter sunrise gold sparks and festive marigold petals."
  ];

  const canvas = document.getElementById("bg-canvas");
  const ctx = canvas.getContext("2d");
  const targetDateLabel = document.getElementById("target-date-label");
  const milestoneBadge = document.getElementById("milestone-badge");
  const finalPulseEl = document.getElementById("final-pulse");
  const progressFill = document.getElementById("progress-fill");
  const progressPercent = document.getElementById("progress-percent");
  const progressLabel = document.getElementById("progress-label");
  const factEl = document.getElementById("fact-text");
  const celebrationEl = document.getElementById("celebration");
  const stageEl = document.getElementById("stage");
  const soundBtn = document.getElementById("sound-btn");
  const shareBtn = document.getElementById("share-btn");
  const fullscreenBtn = document.getElementById("fullscreen-btn");
  const toastEl = document.getElementById("toast");

  const digitContainers = {
    days: document.getElementById("days-digits"),
    hours: document.getElementById("hours-digits"),
    minutes: document.getElementById("minutes-digits"),
    seconds: document.getElementById("seconds-digits")
  };

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const params = new URLSearchParams(window.location.search);
  const testSeconds = parseInt(params.get("test"), 10);
  const isTestMode = Number.isFinite(testSeconds) && testSeconds > 0;
  const testTargetMs = isTestMode ? Date.now() + testSeconds * 1000 : null;
  const testStartMs = isTestMode ? Date.now() : null;
  let celebrationTriggered = false;

  function parseLocalDate(str) {
    const [y, m, d] = str.split("-").map(Number);
    return new Date(y, m - 1, d, 0, 0, 0, 0);
  }
  function formatFriendlyDate(date) {
    return date.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
  }

  function getTargetInfo(now) {
    if (isTestMode) {
      return {
        isCelebration: testTargetMs - now.getTime() <= 0,
        target: new Date(testTargetMs),
        prev: new Date(testStartMs),
        year: now.getFullYear()
      };
    }
    const entries = Object.keys(DATES).map(Number).sort((a, b) => a - b).map((y) => ({ year: y, date: parseLocalDate(DATES[y]) }));
    for (let i = 0; i < entries.length; i++) {
      const start = entries[i].date;
      const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
      const prev = i > 0 ? entries[i - 1].date : new Date(start.getFullYear() - 1, 3, 14);
      if (now >= start && now < end) return { isCelebration: true, target: start, prev, year: entries[i].year };
      if (now < start) return { isCelebration: false, target: start, prev, year: entries[i].year };
    }
    const nextYear = now.getFullYear() + 1;
    const next = new Date(nextYear, 3, 14);
    return { isCelebration: false, target: next, prev: entries[entries.length - 1].date, year: nextYear };
  }

  const prevStrings = { days: "", hours: "", minutes: "", seconds: "" };
  function renderDigits(unit, valueStr) {
    const container = digitContainers[unit];
    const prev = prevStrings[unit];
    if (prev === valueStr) return;

    if (container.children.length !== valueStr.length) {
      container.innerHTML = "";
      for (let i = 0; i < valueStr.length; i++) {
        const slot = document.createElement("span");
        slot.className = "digit-slot";
        const ch = document.createElement("span");
        ch.className = "digit-char active";
        ch.textContent = valueStr[i];
        slot.appendChild(ch);
        container.appendChild(slot);
      }
      prevStrings[unit] = valueStr;
      return;
    }

    for (let i = 0; i < valueStr.length; i++) {
      if (prev[i] === valueStr[i]) continue;
      const slot = container.children[i];
      if (prefersReducedMotion) { slot.firstChild.textContent = valueStr[i]; continue; }
      slot.querySelectorAll(".digit-char").forEach((el) => {
        el.classList.remove("active", "enter");
        el.classList.add("exit");
        setTimeout(() => el.remove(), 360);
      });
      const nextEl = document.createElement("span");
      nextEl.className = "digit-char enter";
      nextEl.textContent = valueStr[i];
      slot.appendChild(nextEl);
      void nextEl.offsetHeight;
      nextEl.classList.remove("enter");
      nextEl.classList.add("active");
    }
    prevStrings[unit] = valueStr;
  }

  /* Web Audio: Warm Festive Raban Drum + Melodic Chime */
  let audioCtx = null;
  let soundEnabled = false;
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  }

  function playRabanBeat(freq = 165, delay = 0) {
    if (!soundEnabled || !audioCtx) return;
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.62, t + 0.2);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  function playAvuruduChime() {
    playRabanBeat(185, 0);
    playRabanBeat(245, 0.12);
    if (!soundEnabled || !audioCtx) return;
    const t = audioCtx.currentTime + 0.05;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(587.33, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.7);
  }

  /* Sunrise Gold Sparks & Festive Petals Canvas */
  let w = 0, h = 0, dpr = 1;
  const mouse = { x: -9999, y: -9999, active: false };
  const motes = [];
  const bursts = [];
  const palette = ["#ffe07d", "#f4bd3c", "#ff7722", "#fff5d6", "#ff4747"];

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initMotes() {
    motes.length = 0;
    const count = prefersReducedMotion ? 18 : 66;
    for (let i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.5 + Math.random() * 3.4,
        vy: 0.3 + Math.random() * 0.85,
        phase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function spawnAvuruduBurst(x, y, count = 26) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const spd = 1.6 + Math.random() * 4.8;
      bursts.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 1.1,
        r: 2.5 + Math.random() * 4.2,
        life: 1,
        decay: 0.015 + Math.random() * 0.014,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  let frame = 0;
  function animate() {
    frame++;
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      if (!prefersReducedMotion) {
        m.y -= m.vy;
        m.x += Math.sin(frame * 0.018 + m.phase) * 0.6;
        if (mouse.active) {
          const dx = m.x - mouse.x;
          const dy = m.y - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d < 135 && d > 1) {
            m.x += (dx / d) * (1 - d / 135) * 2.4;
            m.y += (dy / d) * (1 - d / 135) * 2.4;
          }
        }
        if (m.y < -14) { m.y = h + 14; m.x = Math.random() * w; }
      }
      ctx.globalAlpha = 0.45 + Math.sin(frame * 0.04 + m.phase) * 0.35;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.045;
      b.vx *= 0.98;
      b.life -= b.decay;
      if (b.life <= 0) { bursts.splice(i, 1); continue; }
      ctx.globalAlpha = b.life;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    if (celebrationTriggered && !prefersReducedMotion && frame % 36 === 0) {
      spawnAvuruduBurst(w * (0.2 + Math.random() * 0.6), h * (0.2 + Math.random() * 0.45), 26);
    }
    requestAnimationFrame(animate);
  }

  let factIdx = 0;
  factEl.textContent = FUN_FACTS[0];
  setInterval(() => {
    factIdx = (factIdx + 1) % FUN_FACTS.length;
    factEl.classList.add("fading");
    setTimeout(() => {
      factEl.textContent = FUN_FACTS[factIdx];
      factEl.classList.remove("fading");
    }, prefersReducedMotion ? 0 : 300);
  }, 6000);

  let lastFinalSec = null;
  function tick() {
    const now = new Date();
    const info = getTargetInfo(now);

    if (info.isCelebration) {
      if (!celebrationTriggered) {
        celebrationTriggered = true;
        document.body.classList.remove("final-ten");
        celebrationEl.hidden = false;
        stageEl.style.opacity = "0.14";
        progressFill.style.width = "100%";
        progressPercent.textContent = "100%";
        playRabanBeat(180, 0);
        playRabanBeat(240, 0.16);
        playRabanBeat(180, 0.32);
        playAvuruduChime();
        if (!prefersReducedMotion) spawnAvuruduBurst(w * 0.5, h * 0.44, 52);
      }
      return;
    }

    if (celebrationTriggered) {
      celebrationTriggered = false;
      celebrationEl.hidden = true;
      stageEl.style.opacity = "1";
    }

    targetDateLabel.textContent = isTestMode
      ? `Test Mode (${testSeconds}s Preview)`
      : `Aluth Avurudu · ${formatFriendlyDate(info.target)}`;

    const diffMs = Math.max(0, info.target.getTime() - now.getTime());
    const totalSec = Math.ceil(diffMs / 1000);
    const days = Math.floor(diffMs / 86400000);
    const hours = Math.floor((diffMs / 3600000) % 24);
    const minutes = Math.floor((diffMs / 60000) % 60);
    const seconds = Math.floor((diffMs / 1000) % 60);

    const p2 = (n) => String(n).padStart(2, "0");
    renderDigits("days", days >= 100 ? String(days) : p2(days));
    renderDigits("hours", p2(hours));
    renderDigits("minutes", p2(minutes));
    renderDigits("seconds", p2(seconds));

    const span = Math.max(1, info.target.getTime() - info.prev.getTime());
    const pct = Math.min(100, Math.max(0, ((now.getTime() - info.prev.getTime()) / span) * 100));
    progressFill.style.width = `${pct.toFixed(2)}%`;
    progressPercent.textContent = `${pct.toFixed(1)}%`;
    progressLabel.textContent = isTestMode ? "Avurudu preview" : `Awaiting Avurudu ${info.year}`;

    if (totalSec <= 10 && totalSec > 0) {
      milestoneBadge.textContent = "Final 10 Seconds — Auspicious Dawn!";
      milestoneBadge.hidden = false;
      document.body.classList.add("final-ten");
      if (lastFinalSec !== totalSec) {
        lastFinalSec = totalSec;
        finalPulseEl.textContent = String(totalSec);
        finalPulseEl.classList.remove("pop");
        void finalPulseEl.offsetWidth;
        finalPulseEl.classList.add("pop");
        playRabanBeat(180 + (10 - totalSec) * 18, 0);
      }
    } else {
      document.body.classList.remove("final-ten");
      lastFinalSec = null;
      if ([100, 50, 10, 1].includes(days)) {
        milestoneBadge.textContent = days === 1 ? "Tomorrow Is Aluth Avurudu!" : `${days} Days Until Avurudu`;
        milestoneBadge.hidden = false;
      } else {
        milestoneBadge.hidden = true;
      }
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  soundBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    soundEnabled = !soundEnabled;
    soundBtn.setAttribute("aria-pressed", String(soundEnabled));
    soundBtn.title = soundEnabled ? "Sound: On" : "Sound: Off";
    if (soundEnabled) { ensureAudio(); playAvuruduChime(); showToast("Avurudu chimes enabled"); }
    else showToast("Sound muted");
  });

  shareBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    try { await navigator.clipboard.writeText(window.location.href); showToast("Avurudu link copied!"); }
    catch { showToast("Copy URL from address bar"); }
  });

  fullscreenBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  });
  document.addEventListener("fullscreenchange", () => document.body.classList.toggle("is-fullscreen", Boolean(document.fullscreenElement)));

  window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; });
  window.addEventListener("pointerleave", () => { mouse.active = false; });
  window.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".controls")) return;
    spawnAvuruduBurst(e.clientX, e.clientY, 26);
    if (soundEnabled) { ensureAudio(); playAvuruduChime(); }
  });
  window.addEventListener("resize", () => { resize(); initMotes(); });

  resize();
  initMotes();
  animate();
  tick();
  setInterval(tick, 200);
})();
