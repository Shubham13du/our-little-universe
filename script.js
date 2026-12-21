/* =====================================================
   CONFIG: yahan apna content badlo
   ===================================================== */
const CONFIG = {
  title: "Happy New Year 2027",
  subtitle: "Ye website sirf tumhare liye ✨",
  introVideo: "media/intro.mp4",

  messages: [
    "Ye saal tumhare saath bahut khoobsurat tha. Har din thoda aur special laga.",
    "Tumhari hansi meri sabse favourite cheez hai. Umeed hai naye saal mein aur zyada hanso.",
    "Naye saal mein tumhare saare sapne pure hon, aur main har kadam par tumhare saath rahu.",
    "Tum mere liye sirf ek insaan nahi, ek poori duniya ho. Happy New Year, meri jaan ❤️"
  ],

  // accent = [R,G,B], bg1/bg2 = background colours is photo ke liye
  memories: [
    { img: "media/img1.jpg", song: "media/song1.mp3", title: "Hamari Pehli Mulaqat",
      desc: "Wo din jab sab kuch shuru hua. Mujhe aaj bhi yaad hai tum kitni pyaari lag rahi thi.",
      accent: [255, 120, 160], bg1: "#2a0a1f", bg2: "#05020a" },
    { img: "media/img2.jpg", song: "media/song1.mp3", title: "Wo Pehla Date",
      desc: "Time kab nikal gaya pata hi nahi chala. Bas tumhari baatein aur tumhari muskaan.",
      accent: [255, 170, 90], bg1: "#2b1606", bg2: "#070302" },
    { img: "media/img3.jpg", song: "media/song2.mp3", title: "Barish Wali Shaam",
      desc: "Bheegte hue bhi wo din sabse sundar tha, kyunki tum saath thi.",
      accent: [110, 170, 255], bg1: "#08162e", bg2: "#02040a" },
    { img: "media/img4.jpg", song: "media/song2.mp3", title: "Tumhara Birthday",
      desc: "Tumhari khushi dekhna mere liye sabse bada gift tha.",
      accent: [200, 130, 255], bg1: "#1d0a2e", bg2: "#06020a" },
    { img: "media/img5.jpg", song: "media/song3.mp3", title: "Hamari Trip",
      desc: "Naye raaste, purani baatein, aur tumhara haath mere haath mein.",
      accent: [90, 220, 170], bg1: "#06261d", bg2: "#02070a" },
    { img: "media/img6.jpg", song: "media/song3.mp3", title: "Aane Wala Kal",
      desc: "Ye toh bas shuruaat hai. Hamari kahani ke abhi bahut se pyaare panne baaki hain.",
      accent: [255, 210, 90], bg1: "#2a2306", bg2: "#070602" }
  ]
};

/* =====================================================
   HELPERS
   ===================================================== */
const $ = (s) => document.querySelector(s);
const M = CONFIG.memories;
const isMobile = matchMedia("(max-width: 700px)").matches;
const DPR = Math.min(window.devicePixelRatio || 1, 2);
const rnd = (a, b) => a + Math.random() * (b - a);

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
  playSong(M[0].song);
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
    if (introDone) return;
    try {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, c.width, c.height);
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

        ctx.fillStyle = "#ffd1dc";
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
      endIntro();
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
const themeCur = M[0].accent.slice();
let themeTarget = M[0].accent.slice();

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
  if (!FW) return;
  fcx.clearRect(0, 0, FW, FH);
  if (!dragging) dragYaw *= 0.985;
  const yaw = Math.sin(t * 0.0004) * 0.6 + dragYaw;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const scale = Math.min(FW, FH * 0.95) * 0.42;
  const size = (isMobile ? 1.6 : 2) ;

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
   CIRCULAR GALLERY
   ===================================================== */
const orbit = $("#orbit");
const ORB = isMobile ? 84 : 120;
let orbitAngle = 0;
let orbitPaused = false;

const orbItems = M.map((m, i) => {
  const b = document.createElement("button");
  b.className = "orb";
  b.innerHTML = `<img src="${m.img}" alt="${m.title}" />`;
  b.addEventListener("click", () => selectMemory(i));
  orbit.appendChild(b);
  return b;
});

orbit.addEventListener("mouseenter", () => (orbitPaused = true));
orbit.addEventListener("mouseleave", () => (orbitPaused = false));

function layoutOrbit() {
  const w = orbit.clientWidth, h = orbit.clientHeight;
  if (!w) return;
  const rx = w * 0.38, ry = h * 0.28;
  if (!orbitPaused) orbitAngle += 0.004;
  orbItems.forEach((b, i) => {
    const a = orbitAngle + (i * 2 * Math.PI) / orbItems.length;
    const depth = (Math.sin(a) + 1) / 2; // 1 = saamne
    const s = 0.55 + 0.6 * depth;
    const x = w / 2 + Math.cos(a) * rx - ORB / 2;
    const y = h / 2 + Math.sin(a) * ry - ORB / 2;
    b.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
    b.style.zIndex = Math.round(depth * 100);
    b.style.opacity = 0.55 + 0.45 * depth;
  });
}

function selectMemory(i) {
  const m = M[i];
  orbItems.forEach((b, j) => b.classList.toggle("sel", i === j));

  // environment change
  themeTarget = m.accent.slice();
  const root = document.documentElement.style;
  root.setProperty("--bg1", m.bg1);
  root.setProperty("--bg2", m.bg2);
  root.setProperty("--accent", m.accent.join(","));

  // description
  const card = $("#descCard");
  $("#descTitle").textContent = m.title;
  $("#descText").textContent = m.desc;
  card.classList.remove("in");
  void card.offsetWidth;
  card.classList.add("in");

  // music + pond ripple
  playSong(m.song);
  addRipple(innerWidth / 2, innerHeight / 2);
}

/* =====================================================
   START
   ===================================================== */
resizeFx();
resizeFlower();
addEventListener("resize", resizeFlower);
setFlower(0);

function frame(t) {
  drawFx(t);
  drawFlowers(t);
  layoutOrbit();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
