/* =====================================================
   CONFIG: yahan apna content badlo
   ===================================================== */
const CONFIG = {
  title: "Happy New Year 2027",
  subtitle: "Ye website sirf tumhare liye ✨",
  introVideo: "media/intro.mp4",

  // Gallery se bahar (hero/messages) ka default theme aur music
  base: { accent: [255, 120, 160], bg1: "#2a0a1f", bg2: "#05020a", song: "" },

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
    img, title, date, desc -> content
    song -> exact uploaded soundtrack for that memory
    accent/bg1/bg2/scene -> visual theme
  */
  memories: [
    { img: "media/img1.jpg", song: "media/Tu phela phela pyaar hai mera.mp3", title: "Our First Kiss 💗",
      date: "", desc: "A moment that turned into a memory I'll always treasure. The very first chapter of us. 💗🥹✨",
      accent: [255, 120, 160], bg1: "#2a0a1f", bg2: "#05020a", scene: "sparkles" },
    { img: "media/img2.jpg", song: "media/AANKHON SE BATANA LYRICS.mp3", title: "The Random Meetups 🌸",
      date: "", desc: "The most unexpected plans became some of our favourite memories. Maybe the best moments are never planned. 🫣🌸🫶🏻",
      accent: [255, 170, 90], bg1: "#2b1606", bg2: "#070302", scene: "hearts" },
    { img: "media/img3.jpg", song: "media/Chura Liya Hai Tumne Jo Dil Ko.mp3", title: "You in the Sarees 🌷",
      date: "", desc: "Every saree has its own charm, but somehow, you make every single one unforgettable. 🌷😍✨",
      accent: [110, 170, 255], bg1: "#08162e", bg2: "#02040a", scene: "rain" },
    { img: "media/img4.jpg", song: "media/Dooron Doroon Song.mp3", title: "The Separation That Held Us Tighter 🌙",
      date: "", desc: "Miles may have separated our places, but they never managed to separate our hearts. We only grew closer. 🌙🫂💞",
      accent: [200, 130, 255], bg1: "#1d0a2e", bg2: "#06020a", scene: "petals" },
    { img: "media/img5.jpg", song: "media/Until I Found You.mp3", title: "Our Puja Meetup 🪔",
      date: "", desc: "Among all the lights and celebrations, getting to see you was the most beautiful part of it all. 🪔❤️✨",
      accent: [90, 220, 170], bg1: "#06261d", bg2: "#02070a", scene: "fireflies" },
    { img: "media/img6.jpg", song: "media/Reflections.mp3", title: "The Closeness",
      date: "", desc: "At that time, you were so close to me, yet I was scared of you going far away… because I could see my reflection in your eyes. 👀🫂🫠💋",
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
   ASCII UNIVERSE PANEL
   ASCII canvas intro mein bhi dikhega, main page par sirf panel open hone par.
   ===================================================== */
const asciiTab = $("#asciiTab");
const asciiPanel = $("#asciiPanel");
const closeAscii = $("#closeAscii");
const asciiVideo = $("#introVideo");
let stopAsciiRender = null;
let asciiOpening = false;

function setAsciiOpen(open) {
  document.body.classList.toggle("ascii-open", open);
  asciiTab.setAttribute("aria-expanded", String(open));
  asciiPanel.setAttribute("aria-hidden", String(!open));
  if (open) {
    closeAscii.focus();
    startAsciiUniverse();
  } else {
    stopAsciiUniverse();
    asciiTab.focus();
  }
}

async function startAsciiUniverse() {
  if (asciiOpening) return;
  asciiOpening = true;
  try {
    if (!asciiVideo.getAttribute("src")) {
      asciiVideo.src = CONFIG.introVideo;
      asciiVideo.load();
    }
    asciiVideo.muted = true;
    asciiVideo.loop = true;
    asciiVideo.playsInline = true;
    await asciiVideo.play();
    if (!document.body.classList.contains("ascii-open")) {
      asciiVideo.pause();
      return;
    }
    if (stopAsciiRender) stopAsciiRender();
    stopAsciiRender = runAscii(asciiVideo);
  } catch (err) {
    console.error("ASCII Universe video could not start:", err);
    const canvas = $("#ascii");
    const ctx = canvas && canvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#ffd1dc";
      ctx.font = "16px monospace";
      ctx.textAlign = "center";
      ctx.fillText("ASCII Universe is loading…", canvas.width / 2, canvas.height / 2);
    }
  } finally {
    asciiOpening = false;
  }
}

function stopAsciiUniverse() {
  if (stopAsciiRender) {
    stopAsciiRender();
    stopAsciiRender = null;
  }
  asciiVideo.pause();
  const canvas = $("#ascii");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

asciiTab.addEventListener("click", () => setAsciiOpen(true));
closeAscii.addEventListener("click", () => setAsciiOpen(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("ascii-open")) setAsciiOpen(false);
});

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
  if (!src) return;

  const target = new URL(src, document.baseURI).href;
  if (bgm.src === target && !bgm.paused) return;

  clearInterval(fadeTimer);

  const startTarget = () => {
    bgm.pause();
    bgm.src = target;
    bgm.load();
    bgm.volume = 0;

    const request = bgm.play();
    if (request && typeof request.then === "function") {
      request.then(() => {
        curSong = src;
        fadeIn();
      }).catch((err) => {
        curSong = "";
        console.error("Music playback failed:", target, err);
      });
    } else {
      curSong = src;
      fadeIn();
    }
  };

  if (!bgm.paused && bgm.volume > 0.05) {
    fadeTimer = setInterval(() => {
      bgm.volume = Math.max(0, bgm.volume - 0.08);
      if (bgm.volume <= 0.05) {
        clearInterval(fadeTimer);
        startTarget();
      }
    }, 50);
  } else {
    startTarget();
  }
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

/* Open straight into the garden. The ASCII video is no longer an automatic intro;
   the separate ASCII Universe tab remains available on demand. */
function startIntro() {
  $("#gate").classList.add("hide");
  setTimeout(() => ($("#gate").style.display = "none"), 900);
  introDone = true;
  document.body.classList.remove("intro-playing", "locked");
  document.body.classList.add("ready");
  $("#intro").classList.remove("show");
  $("#intro").style.display = "none";
  const v = $("#introVideo");
  v.pause();
  v.removeAttribute("src");
  v.load();
  window.scrollTo(0, 0);
  playSong(CONFIG.base.song);
}

function endIntro() {
  if (introDone) return;
  introDone = true;
  document.body.classList.remove("intro-playing");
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
  const ctx = c && c.getContext("2d");
  if (!c || !ctx) return () => {};
  const off = document.createElement("canvas");
  const octx = off.getContext("2d", { willReadFrequently: true });
  const RAMP = " .,:;i1tfLCG08@";
  const fs = isMobile ? 8 : 10;
  let lo = 0, hi = 255, first = true, raf = 0, stopped = false;

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    c.width = Math.max(1, Math.floor(innerWidth * dpr));
    c.height = Math.max(1, Math.floor(innerHeight * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit();
  window.addEventListener("resize", fit);

  function loop() {
    if (stopped) return;
    try {
      const width = innerWidth, height = innerHeight;
      ctx.clearRect(0, 0, width, height);
      ctx.font = fs + "px monospace";
      ctx.textBaseline = "top";
      const cw = ctx.measureText("M").width;
      const ch = fs * 1.05;
      const cols = Math.max(1, Math.floor(width / cw));
      const rows = Math.max(1, Math.floor(height / ch));
      off.width = cols;
      off.height = rows;
      const vw = v.videoWidth, vh = v.videoHeight;
      if (vw && vh && v.readyState >= 2) {
        const dstA = cols / rows, srcA = vw / vh;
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
        if (first) { lo = mn; hi = mx; first = false; }
        lo += (mn - lo) * 0.06;
        hi += (mx - hi) * 0.06;
        const range = Math.max(hi - lo, 30);
        ctx.fillStyle = "rgba(255, 209, 220, .94)";
        for (let y = 0; y < rows; y++) {
          let line = "";
          for (let x = 0; x < cols; x++) {
            let n = (lum[y * cols + x] - lo) / range;
            n = Math.min(1, Math.max(0, n));
            line += RAMP[Math.floor(n * (RAMP.length - 1))];
          }
          ctx.fillText(line, 0, y * ch);
        }
      } else {
        ctx.fillStyle = "rgba(255,209,220,.9)";
        ctx.textAlign = "center";
        ctx.fillText("✦  OUR LITTLE UNIVERSE  ✦", width / 2, height / 2);
        ctx.textAlign = "left";
      }
    } catch (err) {
      console.error("ASCII rendering error:", err);
    }
    raf = requestAnimationFrame(loop);
  }
  loop();
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", fit);
    ctx.clearRect(0, 0, c.width, c.height);
  };
}
/* =====================================================
   GALAXY + PHOTO TRAIL + POND REPEL (background canvas)
   ===================================================== */
const fx = $("#fx");
const fctx = fx.getContext("2d");
let W = 0, H = 0;
let stars = [];
const ripples = [];
const rippleBursts = [];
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
  const count = small ? 7 : 13;
  const sparks = Array.from({ length: count }, () => ({
    a: rnd(0, Math.PI * 2), speed: rnd(1.1, small ? 2.3 : 3.1),
    size: rnd(1.1, 2.4), phase: rnd(0, 6.28)
  }));
  rippleBursts.push({ x, y, age: 0, life: 1, sparks });
  if (rippleBursts.length > 12) rippleBursts.shift();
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
    // Every pond ripple triggers a small magical starburst.
  for (let i = rippleBursts.length - 1; i >= 0; i--) {
    const b = rippleBursts[i];
    b.age += 0.045; b.life = Math.max(0, 1 - b.age);
    if (b.life <= 0) { rippleBursts.splice(i, 1); continue; }
    const radius = (isMobile ? 13 : 19) + b.age * (isMobile ? 32 : 46);
    fctx.save(); fctx.globalCompositeOperation = "lighter"; fctx.globalAlpha = b.life;
    const flash = fctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, 15 + b.age * 8);
    flash.addColorStop(0, "rgba(255,255,255,.95)");
    flash.addColorStop(.28, `rgba(${rgb},.75)`); flash.addColorStop(1, `rgba(${rgb},0)`);
    fctx.fillStyle = flash; fctx.beginPath(); fctx.arc(b.x, b.y, 15 + b.age * 8, 0, Math.PI * 2); fctx.fill();
    for (const p of b.sparks) {
      const dist = radius * p.speed * .55, px = b.x + Math.cos(p.a) * dist, py = b.y + Math.sin(p.a) * dist;
      fctx.fillStyle = p.phase > 3 ? "rgba(255,255,255,.95)" : `rgba(${rgb},.95)`;
      fctx.beginPath(); fctx.arc(px, py, p.size * (1 - b.age * .35), 0, Math.PI * 2); fctx.fill();
      fctx.strokeStyle = `rgba(255,255,255,${b.life * .65})`; fctx.lineWidth = .8;
      fctx.beginPath(); fctx.moveTo(b.x + Math.cos(p.a) * 5, b.y + Math.sin(p.a) * 5);
      fctx.lineTo(b.x + Math.cos(p.a) * (dist + 3), b.y + Math.sin(p.a) * (dist + 3)); fctx.stroke();
    }
    fctx.restore();
  }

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
   MAGICAL FLOWER GARDEN
   Poora engine garden.js mein hai (index.html mein script.js se pehle load hota hai).
   Yahan sirf start, resize aur har frame ka draw call hai.
   ===================================================== */
function resizeFlower() { Garden.resize(); }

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
  window.dispatchEvent(new CustomEvent("memorydrag", { detail: { active: true } }));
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
  window.dispatchEvent(new CustomEvent("memorydrag", { detail: { active: false } }));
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
  if (b.song) {
    playSong(b.song);
  } else {
    clearInterval(fadeTimer);
    bgm.pause();
    bgm.currentTime = 0;
    bgm.volume = 0;
    curSong = "";
  }
}

function commit(i, instant) {
  committedIdx = i;
  cards.forEach((c, k) => c.el.classList.toggle("active", k === i));
  dots.forEach((d, k) => d.classList.toggle("active", k === i));
  showInfo(i, instant);
  if (sceneInView) applyEnvironment(i);
  window.dispatchEvent(new CustomEvent("memorychange", { detail: { index: i, scene: M[i].scene || "sparkles", accent: M[i].accent || CONFIG.base.accent } }));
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
Garden.init();
resizeScene();
addEventListener("resize", () => { resizeFlower(); resizeScene(); });
pendingIdx = 0;
window.addEventListener("memorychange", (event) => {
  const d = event.detail || {};
  if (window.Companion) Companion.mood(d.scene || "sparkles", d.accent || CONFIG.base.accent);
});
window.addEventListener("memorydrag", (event) => {
  if (window.Companion) Companion.look(event.detail && event.detail.active ? 0.75 : 0);
});
commit(0, true);
if (window.Companion) Companion.init();

let lastNow = performance.now();
function frame(t) {
  const dt = Math.min(0.05, (t - lastNow) / 1000);
  lastNow = t;
  drawFx(t);
  Garden.draw(t, dt, introDone);
  updateGallery(t, dt);
  if (window.Companion) Companion.update(t, dt, introDone);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
