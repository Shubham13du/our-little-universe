/* =====================================================
   finale.js  |  New Year countdown + fireworks + "Aakhri sawaal"
   Koi library nahi. Apne sections aur CSS khud page mein daal leta hai.
   Test: URL ke aakhir mein ?test lagao (countdown sirf 10 second ka ho jayega)
   ===================================================== */
(function () {
  "use strict";

  /* ---------- yahan apna content badlo ---------- */
  const CFG = {
    target: "2027-01-01T00:00:00",                      // tumhare local time (India) mein
    countTitle: "Naye saal mein bas itna waqt baaki hai ⏳",
    countSub: "Jab ghadi 12 bajayegi, aasman jagmaga uthega ✨",
    celebrateBtn: "🎆 Abhi celebrate karo",
    doneTitle: "Happy New Year 2027! 🎆",
    doneSub: "Naya saal, nayi yaadein, aur hum saath ❤️",
    pre: "Ek aakhri sawaal…",
    question: "Kya tum 2027 mein bhi mere saath rahogi? 💖",
    yes: "Haan! 💗",
    no: ["Nahi", "Pakka?", "Soch lo na 🥺", "Phir se soch lo", "Aise mat karo 😭", "Yes dabao na 💗"],
    hint: "Ab to maan jao 😄",
    yesTitle: "Pata tha! 💖",
    yesText: "2027 bhi hamara hai. Main har din tumhe aur zyada pyaar karunga."
  };

  const TAU = Math.PI * 2;
  const mobile = matchMedia("(max-width: 700px)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const $ = (s, r) => (r || document).querySelector(s);
  const testMode = /[?&]test/.test(location.search);

  /* =====================================================
     STYLE
     ===================================================== */
  const css = `
.countdown, .finale { position: relative; padding: 90px 16px 50px; text-align: center; }
.fin-title { font-family: "Playfair Display", serif; font-size: clamp(26px, 5vw, 40px); margin: 0 0 28px; text-shadow: 0 2px 18px rgba(0,0,0,.5); }
.fin-reveal { opacity: 0; transform: translateY(28px); transition: opacity 1s ease, transform 1s ease; }
.fin-reveal.fin-in { opacity: 1; transform: none; }
.cd-grid { display: flex; justify-content: center; gap: clamp(8px, 2vw, 18px); flex-wrap: wrap; }
.cd-box { min-width: clamp(70px, 19vw, 122px); padding: 18px 10px 13px; border-radius: 20px; border: 1px solid rgba(255,255,255,.16);
  background: rgba(255,255,255,.06); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); box-shadow: 0 0 30px rgba(var(--accent), .18); }
.cd-num { display: block; font-family: "Playfair Display", serif; font-weight: 700; font-size: clamp(34px, 8vw, 64px); line-height: 1;
  color: #fff; text-shadow: 0 0 22px rgba(var(--accent), .7); font-variant-numeric: tabular-nums; }
.cd-num.pop { animation: cdPop .45s ease; }
@keyframes cdPop { 0% { transform: translateY(-9px) scale(1.12); opacity: .4; } 100% { transform: none; opacity: 1; } }
.cd-lab { margin-top: 9px; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: rgba(255,255,255,.65); }
.cd-sub { margin: 24px 0 0; color: rgba(255,255,255,.75); font-weight: 300; }
.fin-btn { margin-top: 22px; padding: 11px 22px; border-radius: 999px; border: 1px solid rgba(255,255,255,.3); background: rgba(255,255,255,.08);
  color: #fff; font-family: inherit; font-size: 14px; cursor: pointer; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); transition: background .3s, border-color .3s, transform .2s; }
.fin-btn:hover { background: rgba(var(--accent), .35); border-color: rgb(var(--accent)); transform: translateY(-2px); }
.cd-done { display: none; }
.countdown.done .cd-grid, .countdown.done .cd-sub { display: none; }
.countdown.done .cd-done { display: block; }
.cd-done h3 { font-family: "Caveat", cursive; font-weight: 700; font-size: clamp(44px, 10vw, 84px); line-height: 1.05; margin: 0; color: #fff; text-shadow: 0 0 30px rgba(var(--accent), .8); animation: doneGlow 3s ease-in-out infinite; }
.cd-done p { margin: 12px 0 0; font-family: "Caveat", cursive; font-size: clamp(24px, 5vw, 34px); color: rgba(255,255,255,.88); }
@keyframes doneGlow { 0%,100% { text-shadow: 0 0 24px rgba(var(--accent), .6); } 50% { text-shadow: 0 0 44px rgba(var(--accent), 1); } }

.finale-card { position: relative; max-width: 720px; margin: 0 auto; padding: 44px 22px 40px; border-radius: 28px; border: 1px solid rgba(255,255,255,.14);
  background: linear-gradient(160deg, rgba(255,255,255,.09), rgba(255,255,255,.02)); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 30px 80px rgba(0,0,0,.4), 0 0 60px rgba(var(--accent), .15); }
.fin-pre { font-family: "Caveat", cursive; font-weight: 700; font-size: clamp(30px, 6vw, 42px); color: rgb(var(--accent)); text-shadow: 0 0 20px rgba(var(--accent), .6); }
.fin-q { font-family: "Playfair Display", serif; font-size: clamp(24px, 5.4vw, 40px); margin: 10px 0 30px; line-height: 1.25; }
.fin-row { position: relative; height: 170px; }
.fin-yes, .fin-no { position: absolute; top: 24px; padding: 14px 30px; border-radius: 999px; font-family: inherit; font-size: 16px; font-weight: 500; cursor: pointer; white-space: nowrap; touch-action: manipulation; }
.fin-yes { left: calc(50% - 125px); border: none; color: #fff; background: linear-gradient(135deg, #ff6aa8, #ff9ccf); box-shadow: 0 0 28px rgba(255,106,168,.7);
  transform: scale(var(--ys, 1)); transform-origin: center; transition: transform .35s cubic-bezier(.3,1.5,.5,1); animation: yesPulse 2s ease-in-out infinite; z-index: 2; }
@keyframes yesPulse { 0%,100% { box-shadow: 0 0 20px rgba(255,106,168,.55); } 50% { box-shadow: 0 0 40px rgba(255,106,168,.95); } }
.fin-no { left: calc(50% + 35px); border: 1px solid rgba(255,255,255,.35); color: #fff; background: rgba(255,255,255,.08); transition: left .28s cubic-bezier(.3,1.4,.5,1), top .28s cubic-bezier(.3,1.4,.5,1); }
.fin-hint { min-height: 22px; margin: 0; font-size: 14px; color: rgba(255,255,255,.65); }
.fin-yes-box { display: none; }
.finale-card.yes .fin-pre, .finale-card.yes .fin-q, .finale-card.yes .fin-row, .finale-card.yes .fin-hint { display: none; }
.finale-card.yes .fin-yes-box { display: block; animation: yesIn 1s cubic-bezier(.2,1.3,.4,1); }
@keyframes yesIn { from { opacity: 0; transform: scale(.7); } to { opacity: 1; transform: none; } }
.fin-yes-box h3 { font-family: "Caveat", cursive; font-weight: 700; font-size: clamp(52px, 12vw, 92px); margin: 0; color: #fff; text-shadow: 0 0 34px rgba(255,106,168,.9); }
.fin-yes-box p { margin: 10px 0 0; font-family: "Caveat", cursive; font-size: clamp(26px, 5.4vw, 36px); color: rgba(255,255,255,.92); line-height: 1.35; }
#fireworks { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 70; pointer-events: none; }
.fin-heart { position: fixed; top: -40px; z-index: 80; pointer-events: none; animation: finFall var(--d) linear var(--dl) forwards; }
@keyframes finFall { to { transform: translate3d(var(--dx), 112vh, 0) rotate(var(--r)); opacity: .9; } }
@media (max-width: 700px) { .fin-row { height: 190px; } .fin-yes { left: calc(50% - 112px); } .fin-no { left: calc(50% + 20px); } }
`;
  const st = document.createElement("style");
  st.id = "finale-style"; st.textContent = css;
  document.head.appendChild(st);

  /* =====================================================
     SECTIONS (footer se pehle)
     ===================================================== */
  const footer = $("#main > footer") || $("footer");
  const mk = (html) => { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; };
  const cd = mk(`
    <section class="countdown" id="countdown">
      <h2 class="fin-title fin-reveal" id="cdTitle"></h2>
      <div class="cd-grid fin-reveal">
        <div class="cd-box"><span class="cd-num" data-k="d">00</span><div class="cd-lab">Din</div></div>
        <div class="cd-box"><span class="cd-num" data-k="h">00</span><div class="cd-lab">Ghante</div></div>
        <div class="cd-box"><span class="cd-num" data-k="m">00</span><div class="cd-lab">Minute</div></div>
        <div class="cd-box"><span class="cd-num" data-k="s">00</span><div class="cd-lab">Second</div></div>
      </div>
      <p class="cd-sub fin-reveal" id="cdSub"></p>
      <div class="cd-done fin-reveal"><h3 id="cdDoneT"></h3><p id="cdDoneS"></p></div>
      <button class="fin-btn fin-reveal" id="cdBtn" type="button"></button>
    </section>`);
  const fin = mk(`
    <section class="finale" id="finale">
      <div class="finale-card fin-reveal" id="finCard">
        <div class="fin-pre" id="finPre"></div>
        <h2 class="fin-q" id="finQ"></h2>
        <div class="fin-row" id="finRow">
          <button class="fin-yes" id="finYes" type="button"></button>
          <button class="fin-no" id="finNo" type="button"></button>
        </div>
        <p class="fin-hint" id="finHint"></p>
        <div class="fin-yes-box"><h3 id="finYesT"></h3><p id="finYesP"></p></div>
      </div>
    </section>`);
  if (footer && footer.parentNode) { footer.parentNode.insertBefore(cd, footer); footer.parentNode.insertBefore(fin, footer); }
  else { document.body.appendChild(cd); document.body.appendChild(fin); }

  $("#cdTitle").textContent = CFG.countTitle; $("#cdSub").textContent = CFG.countSub; $("#cdBtn").textContent = CFG.celebrateBtn;
  $("#cdDoneT").textContent = CFG.doneTitle; $("#cdDoneS").textContent = CFG.doneSub;
  $("#finPre").textContent = CFG.pre; $("#finQ").textContent = CFG.question; $("#finYes").textContent = CFG.yes; $("#finNo").textContent = CFG.no[0];
  $("#finYesT").textContent = CFG.yesTitle; $("#finYesP").textContent = CFG.yesText;

  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add("fin-in"); }), { threshold: 0.2 });
  document.querySelectorAll(".fin-reveal").forEach((el) => io.observe(el));

  /* =====================================================
     FIREWORKS
     ===================================================== */
  const FWK = (function () {
    let cv, g, W = 0, H = 0, DPR = 1, running = false, loopOn = false, until = 0, last = 0, nextL = 0, heartBias = 0, lastBoom = 0;
    const rockets = [], sparks = [], flashes = [];
    const COLS = [[255, 214, 120], [255, 140, 190], [190, 150, 255], [120, 230, 255], [255, 255, 255], [255, 170, 110], [150, 255, 200]];
    const CAP = mobile ? 650 : 1400;
    let ac = null;

    function muted() { const m = document.querySelector("#mute"); return !!m && m.textContent.indexOf("🔇") >= 0; }
    function boom(v) {
      const now = performance.now();
      if (muted() || now - lastBoom < 130) return;
      lastBoom = now;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        const sr = ac.sampleRate, len = (sr * 0.5) | 0, buf = ac.createBuffer(1, len, sr), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
        const src = ac.createBufferSource(); src.buffer = buf;
        const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 240 + Math.random() * 220;
        const gn = ac.createGain(); gn.gain.value = v;
        src.connect(f); f.connect(gn); gn.connect(ac.destination); src.start();
      } catch (e) { /* audio na chale to bhi chalega */ }
    }

    function setup() {
      cv = document.createElement("canvas"); cv.id = "fireworks"; document.body.appendChild(cv);
      g = cv.getContext("2d"); resize(); addEventListener("resize", resize);
    }
    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      W = innerWidth; H = innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    }

    function launch(x, type) {
      const ty = H * rnd(0.12, 0.5);
      rockets.push({ x: x, x0: x, y: H + 10, ty: ty, p: 0, dur: rnd(0.85, 1.35), drift: rnd(-40, 40), col: COLS[(Math.random() * COLS.length) | 0], type: type || pickType(), px: x, py: H });
    }
    function pickType() {
      const r = Math.random();
      if (r < heartBias) return "heart";
      return ["peony", "peony", "ring", "willow", "crackle"][(Math.random() * 5) | 0];
    }
    function add(x, y, ang, sp, col, life, gv, sz, drag) {
      if (sparks.length >= CAP) return;
      sparks.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0, max: life, col: col, gv: gv, sz: sz, drag: drag, tw: rnd(0, TAU) });
    }
    function explode(x, y, col, type) {
      const k = mobile ? 0.62 : 1, scale = Math.min(W, H) / 720 + 0.55;
      flashes.push({ x: x, y: y, life: 0, col: col });
      boom(0.22);
      const c2 = COLS[(Math.random() * COLS.length) | 0];
      if (type === "heart") {
        const n = Math.round(74 * k);
        for (let i = 0; i < n; i++) {
          const t = (i / n) * TAU, hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const sp = Math.hypot(hx, hy) * 5.4 * scale, a = Math.atan2(hy, hx);
          add(x, y, a, sp, [255, 120, 175], rnd(1.7, 2.3), 38, 2.2, 0.985);
        }
        for (let i = 0; i < 18 * k; i++) add(x, y, rnd(0, TAU), rnd(10, 60), [255, 220, 235], rnd(1, 1.6), 30, 1.4, 0.96);
      } else if (type === "ring") {
        const n = Math.round(64 * k);
        for (let i = 0; i < n; i++) add(x, y, (i / n) * TAU, 130 * scale, col, rnd(1.5, 2.0), 40, 2.1, 0.985);
        for (let i = 0; i < n * 0.6; i++) add(x, y, (i / (n * 0.6)) * TAU + 0.2, 68 * scale, c2, rnd(1.3, 1.8), 40, 1.9, 0.985);
      } else if (type === "willow") {
        const n = Math.round(80 * k);
        for (let i = 0; i < n; i++) add(x, y, rnd(0, TAU), rnd(40, 150) * scale, [255, 205, 120], rnd(2.4, 3.4), 95, 1.8, 0.978);
      } else if (type === "crackle") {
        const n = Math.round(70 * k);
        for (let i = 0; i < n; i++) add(x, y, rnd(0, TAU), rnd(40, 170) * scale, col, rnd(1.1, 1.7), 55, 2, 0.98);
        for (let i = 0; i < 26 * k; i++) add(x + rnd(-50, 50), y + rnd(-50, 50), rnd(0, TAU), rnd(5, 30), [255, 255, 255], rnd(0.5, 1.1), 20, 1.3, 0.95);
      } else {
        const n = Math.round(96 * k);
        for (let i = 0; i < n; i++) add(x, y, rnd(0, TAU), Math.sqrt(Math.random()) * 175 * scale, Math.random() < 0.35 ? c2 : col, rnd(1.4, 2.2), 55, rnd(1.6, 2.6), 0.982);
      }
    }

    function frame(t) {
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = "rgba(0,0,0,0.26)"; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "lighter";

      // launches
      if (running) {
        const left = (until - t) / 1000;
        if (left <= 0) running = false;
        else {
          nextL -= dt;
          if (nextL <= 0) {
            const volley = left < 3.5;
            const n = volley ? (mobile ? 2 : 3) : (Math.random() < 0.3 ? 2 : 1);
            for (let i = 0; i < n; i++) launch(rnd(0.1, 0.9) * W);
            nextL = volley ? rnd(0.1, 0.22) : rnd(0.35, 0.85);
          }
        }
      }
      // rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.p += dt / r.dur;
        const e = 1 - Math.pow(1 - Math.min(1, r.p), 2.2);
        r.px = r.x; r.py = r.y;
        r.y = lerp(H + 10, r.ty, e); r.x = r.x0 + r.drift * e;
        g.strokeStyle = "rgba(255,230,180,0.85)"; g.lineWidth = 2; g.lineCap = "round";
        g.beginPath(); g.moveTo(r.px, r.py); g.lineTo(r.x, r.y); g.stroke();
        if (r.p >= 1) { rockets.splice(i, 1); explode(r.x, r.y, r.col, r.type); }
      }
      // flashes
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i]; f.life += dt;
        if (f.life > 0.32) { flashes.splice(i, 1); continue; }
        const u = f.life / 0.32, rad = 40 + 90 * u;
        const gr = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, rad);
        gr.addColorStop(0, "rgba(255,255,255," + (0.55 * (1 - u)).toFixed(3) + ")");
        gr.addColorStop(0.4, "rgba(" + f.col.join(",") + "," + (0.22 * (1 - u)).toFixed(3) + ")");
        gr.addColorStop(1, "rgba(" + f.col.join(",") + ",0)");
        g.fillStyle = gr; g.fillRect(f.x - rad, f.y - rad, rad * 2, rad * 2);
      }
      // sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.max) { sparks.splice(i, 1); continue; }
        const u = s.life / s.max, dr = Math.pow(s.drag, dt * 60);
        s.vx *= dr; s.vy = s.vy * dr + s.gv * dt;
        s.x += s.vx * dt; s.y += s.vy * dt;
        const al = Math.pow(1 - u, 0.85) * (0.65 + 0.35 * Math.sin(t * 0.03 + s.tw));
        g.fillStyle = "rgba(" + s.col[0] + "," + s.col[1] + "," + s.col[2] + "," + al.toFixed(3) + ")";
        const r = s.sz * (1 - 0.45 * u);
        g.beginPath(); g.arc(s.x, s.y, r, 0, TAU); g.fill();
      }
      g.globalCompositeOperation = "source-over";

      if (running || rockets.length || sparks.length || flashes.length) requestAnimationFrame(frame);
      else { loopOn = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); }
    }

    function ensureLoop() { if (!loopOn) { loopOn = true; last = performance.now(); requestAnimationFrame(frame); } }
    return {
      init: setup,
      start: function (seconds, opts) {
        heartBias = opts && opts.hearts ? 0.45 : 0.08;
        running = true; until = performance.now() + seconds * 1000; nextL = 0; ensureLoop();
      },
      heart: function () { launch(rnd(0.3, 0.7) * W, "heart"); ensureLoop(); },
      stop: function () { running = false; }
    };
  })();
  FWK.init();

  /* =====================================================
     COUNTDOWN
     ===================================================== */
  const target = testMode ? Date.now() + 10000 : new Date(CFG.target).getTime();
  const nums = { d: $('[data-k="d"]'), h: $('[data-k="h"]'), m: $('[data-k="m"]'), s: $('[data-k="s"]') };
  const sect = $("#countdown");
  let isDone = false, firedOnce = false;
  const pad = (n) => (n < 10 ? "0" : "") + n;

  function hearts(n) {
    const sym = ["💖", "💗", "💕", "✨", "🌸", "💫"];
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "fin-heart"; s.textContent = sym[(Math.random() * sym.length) | 0];
      s.style.left = rnd(0, 100) + "vw"; s.style.fontSize = rnd(16, 34) + "px";
      s.style.setProperty("--d", rnd(3.8, 7) + "s"); s.style.setProperty("--dl", rnd(0, 1.8) + "s");
      s.style.setProperty("--dx", rnd(-80, 80) + "px"); s.style.setProperty("--r", rnd(-240, 240) + "deg");
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 9500);
    }
  }
  function cheer() { if (window.Companion && window.Companion.celebrate) window.Companion.celebrate(); }

  function setDone(live) {
    if (isDone) return;
    isDone = true; sect.classList.add("done");
    if (live) { FWK.start(45); hearts(mobile ? 18 : 34); cheer(); firedOnce = true; }
  }
  function tick() {
    const diff = Math.max(0, target - Date.now());
    if (diff <= 0) { setDone(true); return; }
    const v = { d: Math.floor(diff / 86400000), h: Math.floor(diff / 3600000) % 24, m: Math.floor(diff / 60000) % 60, s: Math.floor(diff / 1000) % 60 };
    for (const k in v) {
      const t = pad(v[k]);
      if (nums[k].textContent !== t) { nums[k].textContent = t; nums[k].classList.remove("pop"); void nums[k].offsetWidth; nums[k].classList.add("pop"); }
    }
  }
  tick();
  if (target <= Date.now()) { isDone = true; sect.classList.add("done"); }
  setInterval(tick, 1000);

  // agar page 12 ke baad khula ho, to section dikhte hi ek baar aatishbaazi
  new IntersectionObserver((es) => {
    if (es[0].isIntersecting && isDone && !firedOnce) { firedOnce = true; FWK.start(18); hearts(mobile ? 12 : 22); cheer(); }
  }, { threshold: 0.45 }).observe(sect);

  $("#cdBtn").addEventListener("click", () => { FWK.start(14); cheer(); });

  /* =====================================================
     AAKHRI SAWAAL (No button bhaagta hai)
     ===================================================== */
  const row = $("#finRow"), yes = $("#finYes"), no = $("#finNo"), hint = $("#finHint"), card = $("#finCard");
  let tries = 0, lastMove = 0;

  function moveNo() {
    const now = performance.now();
    if (now - lastMove < 160) return;
    lastMove = now; tries++;
    const rw = row.clientWidth || 600, rh = row.clientHeight || 170, bw = no.offsetWidth || 90, bh = no.offsetHeight || 48;
    const yr = { x: yes.offsetLeft, y: yes.offsetTop, w: (yes.offsetWidth || 120) * 1.4, h: (yes.offsetHeight || 48) * 1.4 };
    let nx = 0, ny = 0;
    for (let k = 0; k < 14; k++) {
      nx = rnd(6, Math.max(7, rw - bw - 6)); ny = rnd(4, Math.max(5, rh - bh - 4));
      const hit = nx < yr.x + yr.w && nx + bw > yr.x - yr.w * 0.2 && ny < yr.y + yr.h && ny + bh > yr.y - yr.h * 0.2;
      if (!hit) break;
    }
    no.style.left = nx + "px"; no.style.top = ny + "px";
    no.textContent = CFG.no[Math.min(tries, CFG.no.length - 1)];
    yes.style.setProperty("--ys", Math.min(1.75, 1 + tries * 0.1).toFixed(2));
    if (tries >= 5) hint.textContent = CFG.hint;
  }
  no.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") moveNo(); });
  no.addEventListener("pointerdown", (e) => { e.preventDefault(); moveNo(); });
  no.addEventListener("click", (e) => { e.preventDefault(); moveNo(); });
  row.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = no.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (Math.hypot(e.clientX - cx, e.clientY - cy) < 78) moveNo();
  });

  yes.addEventListener("click", () => {
    card.classList.add("yes");
    FWK.start(30, { hearts: true });
    FWK.heart();
    hearts(mobile ? 26 : 48);
    cheer();
  });

  window.Finale = { fireworks: FWK, hearts: hearts };
})();
