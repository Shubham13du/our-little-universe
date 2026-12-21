/* =====================================================
   CONFIG: yahan apna content badlo
   ===================================================== */
const CONFIG = {
  title: "Happy New Year 2027",
  subtitle: "Ye website sirf tumhare liye ✨",
  introVideo: "media/intro.mp4",

  // Gallery se bahar (hero/messages) ka default theme aur music
  base: { accent: [255, 120, 160], bg1: "#2a0a1f", bg2: "#05020a", song: "media/song1.mp3" },

  // Ring apne aap next photo par jaye? (user chhune par ruk jata hai)
  autoplay: true,
  autoplayMs: 9000,

  messages: [
    "Ye saal tumhare saath bahut khoobsurat tha. Har din thoda aur special laga.",
    "Tumhari hansi meri sabse favourite cheez hai. Umeed hai naye saal mein aur zyada hanso.",
    "Naye saal mein tumhare saare sapne pure hon, aur main har kadam par tumhare saath rahu.",
    "Tum mere liye sirf ek insaan nahi, ek poori duniya ho. Happy New Year, meri jaan ❤️"
  ],

  /*
    Har memory ke fields:
    img, title, date, desc  -> content (date apni asli date se badlo)
    song   -> optional; na do to base song chalta rahega
    accent -> [R,G,B] light/glow ka rang
    bg1/bg2 -> poore page ke background ke rang
    scene  -> particles: "sparkles" | "hearts" | "rain" | "petals" | "fireflies" | "embers" | "snow"
  */
  memories: [
    { img: "media/img1.jpg", song: "media/song1.mp3", title: "Hamari Pehli Mulaqat", date: "12 March 2025",
      desc: "Wo din jab sab kuch shuru hua. Mujhe aaj bhi yaad hai tum kitni pyaari lag rahi thi.",
      accent: [255, 120, 160], bg1: "#2a0a1f", bg2: "#05020a", scene: "sparkles" },
    { img: "media/img2.jpg", song: "media/song1.mp3", title: "Wo Pehla Date", date: "2 April 2025",
      desc: "Time kab nikal gaya pata hi nahi chala. Bas tumhari baatein aur tumhari muskaan.",
      accent: [255, 170, 90], bg1: "#2b1606", bg2: "#070302", scene: "hearts" },
    { img: "media/img3.jpg", song: "media/song2.mp3", title: "Barish Wali Shaam", date: "18 July 2025",
      desc: "Bheegte hue bhi wo din sabse sundar tha, kyunki tum saath thi.",
      accent: [110, 170, 255], bg1: "#08162e", bg2: "#02040a", scene: "rain" },
    { img: "media/img4.jpg", song: "media/song2.mp3", title: "Tumhara Birthday", date: "9 September 2025",
      desc: "Tumhari khushi dekhna mere liye sabse bada gift tha.",
      accent: [200, 130, 255], bg1: "#1d0a2e", bg2: "#06020a", scene: "petals" },
    { img: "media/img5.jpg", song: "media/song3.mp3", title: "Hamari Trip", date: "21 October 2025",
      desc: "Naye raaste, purani baatein, aur tumhara haath mere haath mein.",
      accent: [90, 220, 170], bg1: "#06261d", bg2: "#02070a", scene: "fireflies" },
    { img: "media/img6.jpg", song: "media/song3.mp3", title: "Aane Wala Kal", date: "1 January 2027",
      desc: "Ye toh bas shuruaat hai. Hamari kahani ke abhi bahut se pyaare panne baaki hain.",
      accent: [255, 210, 90], bg1: "#2a2306", bg2: "#070602", scene: "embers" }
  ]
};

/* =====================================================
   HELPERS
   ===================================================== */
const $ = (s) => document.querySelector(s);
const M = CONFIG.memories;
const isMobile = matchMedia("(max-width: 700px)").matches;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const DPR = Math.min(window.devicePixelRatio || 1, 2);
const rnd = (a, b) => a + Math.random() * (b - a);
const mod = (n, m) => ((n % m) + m) % m;

function drawCover(ctx, img, x, y, w, h) {
  const iw = img.naturalWidth, ih = img.naturalHeight;
  const ir = iw / ih, r = w / h;
  let sx = 0, sy = 0, sw = iw, sh = ih;
  if (ir > r) { sw = ih * r; sx = (iw - sw) / 2; }
  else { sh = iw / r; sy = (ih - sh) / 2; }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/* =====================================================
   TEXT
   ===================================================== */
document.title = CONFIG.title;
$("#title").textContent = CONFIG.title;
$("#subtitle").textContent = CONFIG.subtitle;

/* =====================================================
   MUSIC
   ===================================================== */
const bgm = new Audio();
bgm.loop = true;
bgm.volume = 0;
let curSong = "";
let fadeTimer = null;
const MAX_VOL = 0.8;

function fadeIn() {
  clearInterval(fadeTimer);
  fadeTimer = setInterval(() => {
    bgm.volume = Math.min(MAX_VOL, bgm.volume + 0.04);
    if (bgm.volume >= MAX_VOL) clearInterval(fadeTimer);
  }, 60);
}

function playSong(src) {
  if (!src || src === curSong) return;
  curSong = src;
  clearInterval(fadeTimer);

  if (bgm.paused) {
    bgm.src = src;
    bgm.volume = 0;
    bgm.play().catch(() => {});
    fadeIn();
    return;
  }

  fadeTimer = setInterval(() => {
    if (bgm.volume > 0.05) {
      bgm.volume = Math.max(0, bgm.volume - 0.06);
      return;
    }
    clearInterval(fadeTimer);
    bgm.src = src;
    bgm.volume = 0;
    bgm.play().catch(() => {});
    fadeIn();
  }, 50);
}

$("#mute").addEventListener("click", () => {
  bgm.muted = !bgm.muted;
  $("#introVideo").muted = bgm.muted;
  $("#mute").textContent = bgm.muted ? "🔇" : "🔊";
});

/* =====================================================
   GATE -> INTRO (ASCII video) -> MAIN
   ===================================================== */
let introDone = false;

$("#gate").addEventListener("click", startIntro, { once: true });

function startIntro() {
  $("#gate").classList.add("hide");
  setTimeout(() => ($("#gate").style.display = "none"), 900);

  const v = $("#introVideo");
  v.src = CONFIG.introVideo;
  v.addEventListener("ended", endIntro, { once: true });
  v.addEventListener("error", endIntro, { once: true });
  $("#skip").addEventListener("click", endIntro);
  $("#intro").classList.add("show");

  v.play().then(() => runAscii(v)).catch(endIntro);
}

function endIntro() {
  if (introDone) return;
  introDone = true;
  const v = $("#introVideo");
  v.pause();
  $("#intro").classList.add("out");
  document.body.classList.remove("locked");
  document.body.classList.add("ready");
  window.scrollTo(0, 0);
  playSong(CONFIG.base.song);
  setTimeout(() => ($("#intro").style.display = "none"), 1100);
}

function runAscii(v) {
  const c = $("#ascii");
  const ctx = c.getContext("2d");
  const off = document.createElement("canvas");
  const octx = off.getContext("2d", { willReadFrequently: true });
  const RAMP = " .,:;i1tfLCG08@";
  const fs = isMobile ? 9 : 11;
  let lo = 0, hi = 255, first = true;

  function fit() { c.width = innerWidth; c.height = innerHeight; }
  fit();
  addEventListener("resize", fit);

  function loop() {
    try {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.font = fs + "px monospace";
      ctx.textBaseline = "alphabetic";
      const cw = ctx.measureText("M").width;
      const ch = fs;
      const cols = Math.floor(c.width / cw);
      const rows = Math.floor(c.height / ch);
      off.width = cols;
      off.height = rows;

      const vw = v.videoWidth, vh = v.videoHeight;
      if (vw && vh) {
        const dstA = c.width / c.height, srcA = vw / vh;
        let sx = 0, sy = 0, sw = vw, sh = vh;
        if (srcA > dstA) { sw = vh * dstA; sx = (vw - sw) / 2; }
        else { sh = vw / dstA; sy = (vh - sh) / 2; }
        octx.drawImage(v, sx, sy, sw, sh, 0, 0, cols, rows);

        const data = octx.getImageData(0, 0, cols, rows).data;
        const lum = new Float32Array(cols * rows);
        let mn = 255, mx = 0;
        for (let i = 0; i < lum.length; i++) {
          const l = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
          lum[i] = l;
          if (l < mn) mn = l;
          if (l > mx) mx = l;
        }
        // smooth contrast taaki flicker na ho
        if (first) { lo = mn; hi = mx; first = false; }
        lo += (mn - lo) * 0.05;
        hi += (mx - hi) * 0.05;
        const range = Math.max(hi - lo, 30);

        ctx.fillStyle = introDone ? "rgba(255, 209, 220, 0.30)" : "#ffd1dc";
        for (let y = 0; y < rows; y++) {
          let line = "";
          for (let x = 0; x < cols; x++) {
            let n = (lum[y * cols + x] - lo) / range;
            n = Math.min(1, Math.max(0, n));
            line += RAMP[Math.floor(n * (RAMP.length - 1))];
          }
          ctx.fillText(line, 0, (y + 1) * ch);
        }
      }
    } catch (err) {
      console.error("ASCII intro error (Live Server se chalao):", err);
      console.error("ASCII canvas rendering paused:", err);
      return;
    }
    requestAnimationFrame(loop);
  }
  loop();
}

/* =====================================================
   GALAXY + PHOTO TRAIL + POND REPEL (background canvas)
   ===================================================== */
const fx = $("#fx");
const fctx = fx.getContext("2d");
let W = 0, H = 0;
let stars = [];
const ripples = [];
let trail = [];
const ptr = { x: -999, y: -999 };
let lastTrail = { x: -999, y: -999 };
let lastRip = { x: -999, y: -999 };
let trailIdx = 0;
const themeCur = CONFIG.base.accent.slice();
let themeTarget = CONFIG.base.accent.slice();

const trailImgs = M.map((m) => { const i = new Image(); i.src = m.img; return i; });

function resizeFx() {
  W = innerWidth;
  H = innerHeight;
  fx.width = W * DPR;
  fx.height = H * DPR;
  fctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  initStars();
}

function initStars() {
  const n = isMobile ? 110 : 260;
  stars = Array.from({ length: n }, () => {
    const x = Math.random() * W, y = Math.random() * H;
    return { hx: x, hy: y, x, y, vx: 0, vy: 0, d: rnd(0.3, 1), ph: Math.random() * 6.28, tint: Math.random() < 0.35 };
  });
}

function addRipple(x, y, small) {
  ripples.push({ x, y, r: 0, life: 1, small: !!small });
  if (ripples.length > 14) ripples.shift();
}

function movePointer(x, y) {
  ptr.x = x;
  ptr.y = y;
  if (Math.hypot(x - lastTrail.x, y - lastTrail.y) > 50) {
    lastTrail = { x, y };
    const img = trailImgs[trailIdx++ % trailImgs.length];
    trail.push({ x, y, img, life: 1, rot: rnd(-0.35, 0.35), size: isMobile ? 52 : 70 });
    if (trail.length > 22) trail.shift();
  }
  if (Math.hypot(x - lastRip.x, y - lastRip.y) > 160) {
    lastRip = { x, y };
    addRipple(x, y, true);
  }
}

addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") movePointer(e.clientX, e.clientY); });
addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") addRipple(e.clientX, e.clientY); });
addEventListener("touchstart", (e) => {
  const t = e.touches[0];
  movePointer(t.clientX, t.clientY);
  addRipple(t.clientX, t.clientY);
}, { passive: true });
addEventListener("touchmove", (e) => {
  const t = e.touches[0];
  movePointer(t.clientX, t.clientY);
}, { passive: true });
addEventListener("touchend", () => { ptr.x = ptr.y = -999; });
document.addEventListener("mouseleave", () => { ptr.x = ptr.y = -999; });
addEventListener("resize", resizeFx);

function drawFx(t) {
  fctx.clearRect(0, 0, W, H);

  for (let k = 0; k < 3; k++) themeCur[k] += (themeTarget[k] - themeCur[k]) * 0.04;
  const rgb = themeCur.map(Math.round).join(",");

  // nebula glow
  for (let i = 0; i < 3; i++) {
    const x = W * (0.25 + 0.25 * i) + Math.sin(t * 0.0002 + i * 2) * W * 0.1;
    const y = H * (0.3 + 0.2 * i) + Math.cos(t * 0.00017 + i) * H * 0.1;
    const r = Math.max(W, H) * 0.45;
    const g = fctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${0.1 - i * 0.02})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    fctx.fillStyle = g;
    fctx.fillRect(0, 0, W, H);
  }

  // ripples (pond)
  for (const r of ripples) {
    r.r += r.small ? 2 : 3.2;
    r.life -= r.small ? 0.02 : 0.012;
  }
  for (let i = ripples.length - 1; i >= 0; i--) if (ripples[i].life <= 0) ripples.splice(i, 1);
  fctx.lineWidth = 1.5;
  for (const r of ripples) {
    fctx.strokeStyle = `rgba(${rgb},${r.life * 0.5})`;
    fctx.beginPath();
    fctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    fctx.stroke();
  }

  // stars: float + repel + ripple push + spring back
  const R = 140;
  for (const s of stars) {
    s.hy -= s.d * 0.12;
    if (s.hy < -10) {
      s.hy = H + 10;
      s.hx = Math.random() * W;
      s.x = s.hx; s.y = s.hy; s.vx = s.vy = 0;
    }
    s.hx += Math.sin(t * 0.0003 + s.ph) * 0.1 * s.d;

    const dx = s.x - ptr.x, dy = s.y - ptr.y;
    const dist = Math.hypot(dx, dy);
    if (dist < R && dist > 0.1) {
      const f = (1 - dist / R) * 2.2;
      s.vx += (dx / dist) * f;
      s.vy += (dy / dist) * f;
    }
    for (const r of ripples) {
      const rx = s.x - r.x, ry = s.y - r.y;
      const rd = Math.hypot(rx, ry);
      if (rd > 1 && Math.abs(rd - r.r) < 28) {
        const f = r.life * 0.9;
        s.vx += (rx / rd) * f;
        s.vy += (ry / rd) * f;
      }
    }
    s.vx += (s.hx - s.x) * 0.012;
    s.vy += (s.hy - s.y) * 0.012;
    s.vx *= 0.9; s.vy *= 0.9;
    s.x += s.vx; s.y += s.vy;

    const tw = 0.6 + 0.4 * Math.sin(t * 0.002 + s.ph);
    fctx.fillStyle = s.tint ? `rgba(${rgb},${tw})` : `rgba(255,255,255,${tw * 0.9})`;
    fctx.beginPath();
    fctx.arc(s.x, s.y, s.d * 1.8, 0, Math.PI * 2);
    fctx.fill();
  }

  // photo trail
  for (const tr of trail) { tr.life -= 0.011; tr.y -= 0.25; tr.rot += 0.002; }
  trail = trail.filter((tr) => tr.life > 0);
  for (const tr of trail) {
    if (!(tr.img.complete && tr.img.naturalWidth)) continue;
    const s = tr.size * (0.6 + 0.4 * tr.life);
    fctx.save();
    fctx.globalAlpha = Math.min(1, tr.life * 1.4) * 0.9;
    fctx.translate(tr.x, tr.y);
    fctx.rotate(tr.rot);
    fctx.fillStyle = "#fff";
    fctx.fillRect(-s / 2 - 3, -s / 2 - 3, s + 6, s + 6);
    drawCover(fctx, tr.img, -s / 2, -s / 2, s, s);
    fctx.restore();
  }
}

/* =====================================================
   PARTICLE FLOWERS (3D point clouds)
   ===================================================== */
const fc = $("#flowerCanvas");
const fcx = fc.getContext("2d");
const NPTS = isMobile ? 1800 : 3200;
let FW = 0, FH = 0;
let flowerVisible = true;

new IntersectionObserver(([e]) => { flowerVisible = e.isIntersecting; }).observe(fc);

function resizeFlower() {
  FW = fc.clientWidth;
  FH = fc.clientHeight;
  fc.width = FW * DPR;
  fc.height = FH * DPR;
  fcx.setTransform(DPR, 0, 0, DPR, 0, 0);
}

function sph() {
  let x, y, z, l;
  do { x = rnd(-1, 1); y = rnd(-1, 1); z = rnd(-1, 1); l = x * x + y * y + z * z; } while (l > 1 || l < 0.01);
  l = Math.sqrt(l);
  return [x / l, y / l, z / l];
}

// Stem: neeche (0,-1.05,0) se flower head tak
function stem(n, hx, hy, hz) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = Math.random(), u = 1 - t;
    const x = 2 * u * t * (hx * 0.25) + t * t * hx;
    const y = u * u * -1.05 + 2 * u * t * -0.35 + t * t * hy;
    const z = 2 * u * t * (hz * 0.25) + t * t * hz;
    out.push([x + rnd(-0.008, 0.008), y, z + rnd(-0.008, 0.008), rnd(40, 90), rnd(150, 200), rnd(70, 110)]);
  }
  return out;
}

function fillTo(out, n) {
  while (out.length < n) out.push(out[(Math.random() * out.length) | 0]);
  out.length = n;
  return out;
}

function sunflower(n, hx, hy, hz, s) {
  const out = [];
  const headN = Math.floor(n * 0.88);
  const seedsN = Math.floor(headN * 0.45);
  for (let i = 0; i < seedsN; i++) {
    const t = i / seedsN;
    const r = 0.17 * s * Math.sqrt(t), a = i * 2.39996;
    out.push([hx + r * Math.cos(a), hy + r * Math.sin(a), hz + 0.02, 90 + t * 70, 50 + t * 35, 15]);
  }
  for (let i = seedsN; i < headN; i++) {
    const pa = (Math.floor(Math.random() * 20) / 20) * Math.PI * 2 + rnd(-0.03, 0.03);
    const t = Math.random();
    const r0 = (0.17 + t * 0.26) * s;
    const lat = rnd(-1, 1) * 0.045 * s * Math.sin(Math.min(1, t + 0.15) * Math.PI);
    out.push([
      hx + Math.cos(pa) * r0 - Math.sin(pa) * lat,
      hy + Math.sin(pa) * r0 + Math.cos(pa) * lat,
      hz + 0.02 + t * 0.05,
      255, 185 + t * 30, rnd(10, 50)
    ]);
  }
  return fillTo(out.concat(stem(n - out.length, hx, hy, hz)), n);
}

function spiderLily(n, hx, hy, hz, s) {
  const out = [];
  const headN = Math.floor(n * 0.9), F = 34, per = Math.floor(headN / F);
  for (let f = 0; f < F; f++) {
    const a = Math.random() * Math.PI * 2, e = rnd(-0.1, 1.0), L = s * rnd(0.35, 0.62);
    const dx = Math.cos(a) * Math.cos(e), dy = Math.sin(e), dz = Math.sin(a) * Math.cos(e);
    for (let i = 0; i < per; i++) {
      const tip = i > per * 0.86;
      const t = tip ? 1 + rnd(-0.03, 0.03) : i / (per * 0.86);
      const x = hx + dx * L * t, y = hy + dy * L * t + 0.18 * L * t * t, z = hz + dz * L * t;
      if (tip) out.push([x + rnd(-0.015, 0.015) * s, y + rnd(-0.015, 0.015) * s, z + rnd(-0.015, 0.015) * s, 255, rnd(150, 210), 90]);
      else out.push([x, y, z, 200 + 55 * t, 15 + 30 * t, 40 + 20 * t]);
    }
  }
  return fillTo(out.concat(stem(n - out.length, hx, hy, hz)), n);
}

function hydrangea(n, hx, hy, hz, s) {
  const out = [];
  const pal = [[110, 140, 230], [150, 120, 230], [100, 180, 240], [200, 140, 230], [230, 130, 200]];
  const headN = Math.floor(n * 0.9), C = 60;
  const centers = Array.from({ length: C }, () => ({ d: sph(), c: pal[(Math.random() * pal.length) | 0] }));
  for (let i = 0; i < headN; i++) {
    const c = centers[i % C];
    const R = 0.36 * s;
    out.push([
      hx + c.d[0] * R + rnd(-0.06, 0.06) * s,
      hy + c.d[1] * R + rnd(-0.06, 0.06) * s,
      hz + c.d[2] * R + rnd(-0.06, 0.06) * s,
      c.c[0] + rnd(-15, 15), c.c[1] + rnd(-15, 15), c.c[2] + rnd(-15, 15)
    ]);
  }
  return fillTo(out.concat(stem(n - out.length, hx, hy, hz)), n);
}

function rose(n, hx, hy, hz, s) {
  const out = [];
  const headN = Math.floor(n * 0.9), tilt = 0.95;
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  for (let i = 0; i < headN; i++) {
    const t = i / headN;
    const a = t * 26;
    const r = (0.03 + 0.3 * t) * s;
    const lx = r * Math.cos(a) + rnd(-0.01, 0.01);
    const lz = r * Math.sin(a) + rnd(-0.01, 0.01);
    const ly = 0.16 * s * (1 - t) + 0.05 * s * Math.sin(a * 3) * t;
    out.push([
      hx + lx,
      hy + ly * ct - lz * st,
      hz + ly * st + lz * ct,
      170 + 70 * t, 20 + 60 * t, 50 + 60 * t
    ]);
  }
  return fillTo(out.concat(stem(n - out.length, hx, hy, hz)), n);
}

function bouquet(n) {
  const a = Math.floor(n * 0.3), b = Math.floor(n * 0.24), c = Math.floor(n * 0.23);
  const d = n - a - b - c;
  return [].concat(
    spiderLily(a, 0.0, 0.45, -0.05, 1.05),
    sunflower(b, -0.38, 0.1, 0.1, 0.8),
    hydrangea(c, 0.38, 0.12, 0.05, 0.85),
    rose(d, 0.0, -0.05, 0.25, 0.85)
  );
}

const FLOWERS = [
  { name: "💐 Mixed Bouquet", gen: bouquet },
  { name: "🌻 Sunflower", gen: (n) => sunflower(n, 0, 0.2, 0, 1.5) },
  { name: "🌺 Spider Lily", gen: (n) => spiderLily(n, 0, 0.2, 0, 1.6) },
  { name: "💠 Hydrangea", gen: (n) => hydrangea(n, 0, 0.2, 0, 1.5) },
  { name: "🌹 Rose", gen: (n) => rose(n, 0, 0.2, 0, 1.7) }
];

const pts = [];
const tabsEl = $("#tabs");
const tabBtns = FLOWERS.map((f, i) => {
  const b = document.createElement("button");
  b.textContent = f.name;
  b.addEventListener("click", () => setFlower(i));
  tabsEl.appendChild(b);
  return b;
});

function setFlower(i) {
  const tgt = fillTo(FLOWERS[i].gen(NPTS), NPTS);
  if (!pts.length) {
    tgt.forEach((q) => pts.push({ x: rnd(-2, 2), y: rnd(-2, 2), z: rnd(-1, 1), r: 0, g: 0, b: 0, ph: Math.random() * 6.28, t: q }));
  } else {
    pts.forEach((p, k) => (p.t = tgt[k]));
  }
  tabBtns.forEach((b, k) => b.classList.toggle("active", k === i));
}

let dragYaw = 0, dragging = false, lastX = 0;
fc.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; });
addEventListener("pointerup", () => (dragging = false));
addEventListener("pointermove", (e) => {
  if (!dragging) return;
  dragYaw += (e.clientX - lastX) * 0.008;
  lastX = e.clientX;
});

function drawFlowers(t) {
  if (!FW || !flowerVisible) return;
  fcx.clearRect(0, 0, FW, FH);
  if (!dragging) dragYaw *= 0.985;
  const yaw = Math.sin(t * 0.0004) * 0.6 + dragYaw;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const scale = Math.min(FW, FH * 0.95) * 0.42;
  const size = isMobile ? 1.6 : 2;

  fcx.globalCompositeOperation = "lighter";
  for (const p of pts) {
    const q = p.t;
    p.x += (q[0] - p.x) * 0.06;
    p.y += (q[1] - p.y) * 0.06;
    p.z += (q[2] - p.z) * 0.06;
    p.r += (q[3] - p.r) * 0.06;
    p.g += (q[4] - p.g) * 0.06;
    p.b += (q[5] - p.b) * 0.06;

    const wob = Math.sin(t * 0.002 + p.ph) * 0.004;
    const x = p.x + wob, y = p.y + wob, z = p.z;
    const rx = x * cy + z * sy;
    const rz = -x * sy + z * cy;
    const persp = 2.6 / (2.6 + rz);
    const px = FW / 2 + rx * scale * persp;
    const py = FH * 0.55 - y * scale * persp;
    const sz = size * persp;
    fcx.fillStyle = `rgb(${p.r | 0},${p.g | 0},${p.b | 0})`;
    fcx.fillRect(px, py, sz, sz);
  }
  fcx.globalCompositeOperation = "source-over";
}

/* =====================================================
   MESSAGES (scroll par fade-in)
   ===================================================== */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) en.target.classList.add("in"); });
}, { threshold: 0.25 });

CONFIG.messages.forEach((text) => {
  const d = document.createElement("div");
  d.className = "msg";
  d.textContent = text;
  $("#msgList").appendChild(d);
  io.observe(d);
});

/* =====================================================
   3D RING MEMORY CAROUSEL
   ===================================================== */
const scene = $("#scene");
const stage = $("#ringStage");
const ring = $("#ring");
const portal = $("#portal");
const pulse = $("#pulse");
const bgA = $("#bgA");
const bgB = $("#bgB");
const memInfo = $("#memInfo");
const memDate = $("#memDate");
const memTitle = $("#memTitle");
const memDesc = $("#memDesc");
const rootStyle = document.documentElement.style;

const N = M.length;
const STEP = 360 / N;
const TILT = 7; // ring ko thoda upar se dekhne ka angle

let CW = 200, CH = 270, RING_R = 300;
let ang = 0;          // ring ka current angle (degrees)
let target = 0;       // ring jis angle par settle hogi
let gDrag = false, gMoved = false;
let gLastX = 0, gStartX = 0, gLastT = 0, gVel = 0, gDownEl = null;
let committedIdx = -1, pendingIdx = -1, commitTimer = null;
let sceneVisible = false;   // screen ke aas-paas
let sceneInView = false;    // kaafi dikh raha hai (environment active)
let lastInteract = performance.now();
let bgFlip = false;
let infoTimer = null;

/* ---- build cards ---- */
const cards = M.map((m, i) => {
  const el = document.createElement("div");
  el.className = "card";
  el.dataset.i = i;

  const face = document.createElement("div");
  face.className = "face";
  const img = document.createElement("img");
  img.src = m.img;
  img.alt = m.title;
  img.draggable = false;
  const shade = document.createElement("div");
  shade.className = "shade";
  const gloss = document.createElement("div");
  gloss.className = "gloss";
  face.append(img, shade, gloss);
  el.appendChild(face);
  ring.appendChild(el);
  return { el, shade };
});

/* ---- dots ---- */
const dotsEl = $("#dots");
const dots = M.map((m, i) => {
  const d = document.createElement("button");
  d.className = "dot";
  d.setAttribute("aria-label", m.title);
  d.addEventListener("click", () => { lastInteract = performance.now(); goTo(i); });
  dotsEl.appendChild(d);
  return d;
});

/* ---- initial background layer ---- */
bgA.querySelector(".bg-img").style.backgroundImage = `url("${M[0].img}")`;
scene.style.setProperty("--glow", `rgb(${M[0].accent.join(",")})`);

/* ---- sizing ---- */
function resizeScene() {
  const w = scene.clientWidth, h = scene.clientHeight;
  if (!w || !h) return;
  SW = w; SH = h;
  sfx.width = SW * DPR;
  sfx.height = SH * DPR;
  sctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  CH = Math.min(h * 0.56, 340);
  CW = Math.round(CH * 0.74);
  if (CW > w * 0.42) { CW = Math.round(w * 0.42); CH = Math.round(CW / 0.74); }
  const minR = (CW / 2) / Math.tan(Math.PI / Math.max(N, 3)) * 1.2;
  RING_R = Math.max(minR, CW * 1.35, Math.min(w * 0.26, 420));

  scene.style.setProperty("--cw", CW + "px");
  scene.style.setProperty("--ch", CH + "px");
  stage.style.perspective = Math.max(900, RING_R * 3.2) + "px";
  portal.style.width = portal.style.height = Math.round(CH * 1.4) + "px";
}

/* ---- navigation ---- */
function snapAngle(x) { return Math.round(x / STEP) * STEP; }

function goTo(i) {
  const half = Math.floor(N / 2);
  const k = Math.round(-target / STEP);
  const delta = mod(i - k + half, N) - half;
  target = -(k + delta) * STEP;
}

function stepBy(dir) {
  const k = Math.round(-target / STEP);
  target = -(k + dir) * STEP;
}

$("#prevBtn").addEventListener("click", () => { lastInteract = performance.now(); stepBy(-1); });
$("#nextBtn").addEventListener("click", () => { lastInteract = performance.now(); stepBy(1); });

/* ---- drag / swipe ---- */
stage.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  gDrag = true;
  gMoved = false;
  gLastX = gStartX = e.clientX;
  gLastT = performance.now();
  gVel = 0;
  gDownEl = e.target.closest(".card");
  lastInteract = gLastT;
  stage.classList.add("dragging");
  try { stage.setPointerCapture(e.pointerId); } catch (_) {}
});

stage.addEventListener("pointermove", (e) => {
  if (!gDrag) return;
  const now = performance.now();
  const dx = e.clientX - gLastX;
  const dtm = Math.max(1, now - gLastT);
  if (Math.abs(e.clientX - gStartX) > 6) gMoved = true;
  const k = 91.7 / RING_R; // degrees per pixel
  ang += dx * k;
  target = ang;
  gVel = gVel * 0.6 + ((dx * k) / dtm) * 1000 * 0.4; // deg/sec
  gLastX = e.clientX;
  gLastT = now;
  lastInteract = now;
});

function endDrag() {
  if (!gDrag) return;
  gDrag = false;
  stage.classList.remove("dragging");
  const now = performance.now();
  lastInteract = now;

  if (!gMoved && gDownEl) {
    goTo(Number(gDownEl.dataset.i));
  } else {
    if (now - gLastT > 90) gVel = 0;
    const fling = Math.max(-STEP * 2.5, Math.min(STEP * 2.5, gVel * 0.18));
    target = snapAngle(ang + fling);
  }
  gDownEl = null;
}
stage.addEventListener("pointerup", endDrag);
stage.addEventListener("pointercancel", endDrag);

/* ---- keyboard + horizontal wheel ---- */
stage.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") { lastInteract = performance.now(); stepBy(1); e.preventDefault(); }
  if (e.key === "ArrowLeft") { lastInteract = performance.now(); stepBy(-1); e.preventDefault(); }
});

let wheelAcc = 0, wheelLock = false;
stage.addEventListener("wheel", (e) => {
  if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical scroll page ko jaane do
  e.preventDefault();
  if (wheelLock) return;
  wheelAcc += e.deltaX;
  if (Math.abs(wheelAcc) > 50) {
    lastInteract = performance.now();
    stepBy(wheelAcc > 0 ? 1 : -1);
    wheelAcc = 0;
    wheelLock = true;
    setTimeout(() => (wheelLock = false), 380);
  }
}, { passive: false });

/* ---- render ring (har frame) ---- */
function renderRing(t) {
  const idle = !gDrag && Math.abs(target - ang) < 0.4;
  const breathe = idle ? Math.sin(t * 0.0009) * 0.8 : 0;
  const a = ang + breathe;
  const bob = Math.sin(t * 0.0012) * 6;
  const tr = TILT * Math.PI / 180;

  ring.style.transform =
    `translate3d(0px,${(-RING_R * Math.sin(tr) + bob).toFixed(2)}px,${-RING_R}px) rotateX(${-TILT}deg) rotateY(${a.toFixed(3)}deg)`;

  for (let i = 0; i < N; i++) {
    const d = mod(i * STEP + a + 180, 360) - 180;           // -180..180, 0 = saamne
    const c = Math.max(0, 1 - Math.abs(d) / STEP);           // 1 = bilkul centre
    const e = c * c * (3 - 2 * c);                           // smoothstep
    const depth = (Math.cos(d * Math.PI / 180) + 1) / 2;     // 1 = aage, 0 = peeche
    const s = 1 + 0.16 * e;
    const z = RING_R + 90 * e;
    const o = 0.3 + 0.7 * Math.pow(depth, 1.2);

    const card = cards[i];
    card.el.style.transform = `rotateY(${i * STEP}deg) translateZ(${z.toFixed(2)}px) scale(${s.toFixed(4)})`;
    card.el.style.opacity = Math.min(1, o).toFixed(3);
    card.shade.style.opacity = (0.55 * (1 - Math.max(e, depth * depth))).toFixed(3);
  }
}

/* ---- info text (handwritten reveal) ---- */
function showInfo(i, instant) {
  const m = M[i];
  clearTimeout(infoTimer);
  const apply = () => {
    memDate.textContent = m.date ? "📅 " + m.date : "";
    memTitle.textContent = m.title;
    memDesc.textContent = m.desc;
    memInfo.classList.remove("out", "write");
    void memInfo.offsetWidth;
    memInfo.classList.add("write");
  };
  if (instant) { apply(); return; }
  memInfo.classList.add("out");
  infoTimer = setTimeout(apply, 320);
}

/* ---- environment (cinematic transition) ---- */
function setGlobalTheme(accent, bg1, bg2) {
  themeTarget = accent.slice();
  rootStyle.setProperty("--bg1", bg1);
  rootStyle.setProperty("--bg2", bg2);
  rootStyle.setProperty("--accent", accent.join(","));
}

function applyEnvironment(i) {
  const m = M[i];

  // 1. background scene crossfade (blurred photo)
  const next = bgFlip ? bgA : bgB;
  const prev = bgFlip ? bgB : bgA;
  next.querySelector(".bg-img").style.backgroundImage = `url("${m.img}")`;
  next.classList.add("on");
  prev.classList.remove("on");
  bgFlip = !bgFlip;

  // 2. ambient lighting (CSS @property se smooth rang badlega)
  scene.style.setProperty("--glow", `rgb(${m.accent.join(",")})`);

  // 3. scene particles
  fxType = m.scene || "sparkles";

  // 4. poore page ka palette + galaxy tint
  setGlobalTheme(m.accent, m.bg1, m.bg2);

  // 5. music (memory ka song, na ho to base song)
  playSong(m.song || CONFIG.base.song);

  // 6. portal pulse + pond ripple
  pulse.classList.remove("go");
  void pulse.offsetWidth;
  pulse.classList.add("go");
  const r = scene.getBoundingClientRect();
  addRipple(r.left + r.width / 2, r.top + r.height * 0.46);
}

function revertEnvironment() {
  const b = CONFIG.base;
  setGlobalTheme(b.accent, b.bg1, b.bg2);
  playSong(b.song);
}

function commit(i, instant) {
  committedIdx = i;
  cards.forEach((c, k) => c.el.classList.toggle("active", k === i));
  dots.forEach((d, k) => d.classList.toggle("active", k === i));
  showInfo(i, instant);
  if (sceneInView) applyEnvironment(i);
}

/* ---- scene particles ---- */
const sfx = $("#sceneFx");
const sctx = sfx.getContext("2d");
let SW = 0, SH = 0;
let fxType = M[0].scene || "sparkles";
const parts = [];
const FX_MAX = isMobile ? 45 : 90;

function spawn(type, anywhere) {
  const p = { type, a: 0, dying: false, ph: Math.random() * 6.28, x: rnd(0, SW), y: 0, vx: 0, vy: 0, s: 1, rot: rnd(0, 6.28), vr: rnd(-0.03, 0.03) };
  switch (type) {
    case "snow":
      p.y = anywhere ? rnd(0, SH) : -10; p.vy = rnd(0.4, 1.1); p.vx = rnd(-0.2, 0.2); p.s = rnd(1.2, 3.2); break;
    case "rain":
      p.y = anywhere ? rnd(0, SH) : -20; p.vy = rnd(9, 14); p.vx = -2.2; p.s = rnd(10, 20); break;
    case "petals":
      p.y = anywhere ? rnd(0, SH) : -14; p.vy = rnd(0.6, 1.4); p.vx = rnd(0.2, 0.9); p.s = rnd(5, 9); break;
    case "embers":
      p.y = anywhere ? rnd(0, SH) : SH + 10; p.vy = -rnd(0.5, 1.5); p.vx = rnd(-0.3, 0.3); p.s = rnd(1.2, 2.8); break;
    case "hearts":
      p.y = anywhere ? rnd(0, SH) : SH + 14; p.vy = -rnd(0.4, 1.1); p.vx = rnd(-0.25, 0.25); p.s = rnd(8, 16); break;
    case "fireflies":
      p.y = rnd(0, SH); p.vx = rnd(-0.3, 0.3); p.vy = rnd(-0.3, 0.3); p.s = rnd(2, 4); break;
    default: // sparkles
      p.y = rnd(0, SH); p.s = rnd(2, 5); break;
  }
  return p;
}

function drawScene(t) {
  sctx.clearRect(0, 0, SW, SH);
  if (!SW) return;

  let live = 0;
  for (const p of parts) if (!p.dying) live++;
  const toSpawn = Math.min(3, FX_MAX - live);
  for (let k = 0; k < toSpawn; k++) parts.push(spawn(fxType, true));

  const rgb = themeCur.map(Math.round).join(",");
  sctx.globalCompositeOperation = "lighter";

  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    if (p.type !== fxType) p.dying = true;
    if (p.dying) {
      p.a -= 0.025;
      if (p.a <= 0) { parts.splice(i, 1); continue; }
    } else if (p.a < 1) {
      p.a = Math.min(1, p.a + 0.02);
    }

    let recycle = false;
    switch (p.type) {
      case "snow":
        p.x += p.vx + Math.sin(t * 0.001 + p.ph) * 0.3; p.y += p.vy;
        recycle = p.y > SH + 10; break;
      case "rain":
        p.x += p.vx; p.y += p.vy;
        recycle = p.y > SH + 20 || p.x < -20; break;
      case "petals":
        p.x += p.vx + Math.sin(t * 0.0015 + p.ph) * 0.8; p.y += p.vy; p.rot += p.vr;
        recycle = p.y > SH + 14 || p.x > SW + 20; break;
      case "embers":
        p.x += p.vx + Math.sin(t * 0.002 + p.ph) * 0.4; p.y += p.vy;
        recycle = p.y < -10; break;
      case "hearts":
        p.x += p.vx + Math.sin(t * 0.0015 + p.ph) * 0.5; p.y += p.vy;
        recycle = p.y < -16; break;
      case "fireflies":
        p.vx += rnd(-0.02, 0.02); p.vy += rnd(-0.02, 0.02);
        p.vx = Math.max(-0.5, Math.min(0.5, p.vx));
        p.vy = Math.max(-0.5, Math.min(0.5, p.vy));
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = SW + 10; else if (p.x > SW + 10) p.x = -10;
        if (p.y < -10) p.y = SH + 10; else if (p.y > SH + 10) p.y = -10;
        break;
      default: break;
    }
    if (recycle && !p.dying) {
      const np = spawn(p.type, false);
      p.x = np.x; p.y = np.y; p.vx = np.vx; p.vy = np.vy; p.s = np.s;
    }

    const al = p.a;
    switch (p.type) {
      case "snow":
        sctx.fillStyle = `rgba(255,255,255,${0.8 * al})`;
        sctx.beginPath(); sctx.arc(p.x, p.y, p.s, 0, 6.283); sctx.fill();
        break;
      case "rain":
        sctx.strokeStyle = `rgba(170,205,255,${0.45 * al})`;
        sctx.lineWidth = 1;
        sctx.beginPath(); sctx.moveTo(p.x, p.y); sctx.lineTo(p.x - p.vx * 1.2, p.y - p.s); sctx.stroke();
        break;
      case "petals":
        sctx.save();
        sctx.translate(p.x, p.y);
        sctx.rotate(p.rot);
        sctx.fillStyle = `rgba(${rgb},${0.8 * al})`;
        sctx.beginPath(); sctx.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 6.283); sctx.fill();
        sctx.restore();
        break;
      case "embers": {
        const fl = 0.5 + 0.5 * Math.sin(t * 0.01 + p.ph);
        sctx.fillStyle = `rgba(255,150,60,${0.14 * fl * al})`;
        sctx.beginPath(); sctx.arc(p.x, p.y, p.s * 3.5, 0, 6.283); sctx.fill();
        sctx.fillStyle = `rgba(255,210,120,${(0.5 + 0.5 * fl) * al})`;
        sctx.beginPath(); sctx.arc(p.x, p.y, p.s, 0, 6.283); sctx.fill();
        break;
      }
      case "hearts":
        sctx.fillStyle = `rgba(${rgb},${0.7 * al})`;
        sctx.font = `${p.s}px sans-serif`;
        sctx.fillText("♥", p.x, p.y);
        break;
      case "fireflies": {
        const tw = 0.5 + 0.5 * Math.sin(t * 0.003 + p.ph);
        sctx.fillStyle = `rgba(220,255,150,${0.13 * tw * al})`;
        sctx.beginPath(); sctx.arc(p.x, p.y, p.s * 4.5, 0, 6.283); sctx.fill();
        sctx.fillStyle = `rgba(255,250,170,${0.9 * tw * al})`;
        sctx.beginPath(); sctx.arc(p.x, p.y, p.s, 0, 6.283); sctx.fill();
        break;
      }
      default: { // sparkles
        const tw = 0.5 + 0.5 * Math.sin(t * 0.002 + p.ph * 2);
        const s = p.s * (0.8 + tw);
        sctx.strokeStyle = `rgba(255,255,255,${0.85 * tw * al})`;
        sctx.lineWidth = 1;
        sctx.beginPath();
        sctx.moveTo(p.x - s, p.y); sctx.lineTo(p.x + s, p.y);
        sctx.moveTo(p.x, p.y - s); sctx.lineTo(p.x, p.y + s);
        sctx.stroke();
        break;
      }
    }
  }
  sctx.globalCompositeOperation = "source-over";
}

/* ---- per-frame update ---- */
function updateGallery(t, dt) {
  if (!sceneVisible) return;

  if (!gDrag) ang += (target - ang) * (1 - Math.exp(-dt * 6.5));
  renderRing(t);

  // jo photo sabse paas hai, wo 0.2s tik jaye tab hi environment badlo (flash se bachne ke liye)
  const near = mod(Math.round(-ang / STEP), N);
  if (near !== pendingIdx) {
    pendingIdx = near;
    clearTimeout(commitTimer);
    if (near !== committedIdx) commitTimer = setTimeout(() => commit(near), 200);
  }

  drawScene(t);
}

/* ---- visibility: environment sirf tab jab gallery dikh rahi ho ---- */
new IntersectionObserver(([e]) => {
  sceneVisible = e.isIntersecting;
  if (e.intersectionRatio >= 0.4 && !sceneInView) {
    sceneInView = true;
    if (committedIdx >= 0) applyEnvironment(committedIdx);
  } else if (e.intersectionRatio < 0.15 && sceneInView) {
    sceneInView = false;
    revertEnvironment();
  }
}, { threshold: [0, 0.15, 0.4, 0.7] }).observe(scene);

/* ---- autoplay ---- */
if (CONFIG.autoplay && !reduceMotion) {
  setInterval(() => {
    if (!sceneInView || gDrag) return;
    if (performance.now() - lastInteract < CONFIG.autoplayMs) return;
    if (Math.abs(target - ang) > 1) return;
    stepBy(1);
    lastInteract = performance.now();
  }, 1000);
}

/* =====================================================
   START
   ===================================================== */
resizeFx();
resizeFlower();
resizeScene();
addEventListener("resize", () => { resizeFlower(); resizeScene(); });
setFlower(0);
pendingIdx = 0;
commit(0, true);

let lastNow = performance.now();
function frame(t) {
  const dt = Math.min(0.05, (t - lastNow) / 1000);
  lastNow = t;
  drawFx(t);
  drawFlowers(t);
  updateGallery(t, dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);


// ASCII section: open and close the full-screen artwork view.
const asciiTab = $("#asciiTab");
const asciiPanel = $("#asciiPanel");
function openAscii() {
  document.body.classList.add("ascii-open");
  asciiTab.setAttribute("aria-expanded", "true");
  asciiPanel.setAttribute("aria-hidden", "false");
}
function closeAscii() {
  document.body.classList.remove("ascii-open");
  asciiTab.setAttribute("aria-expanded", "false");
  asciiPanel.setAttribute("aria-hidden", "true");
}
asciiTab.addEventListener("click", openAscii);
$("#closeAscii").addEventListener("click", closeAscii);
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("ascii-open")) closeAscii();
});
