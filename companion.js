/* =====================================================
   companion.js  |  Galaxy star-portrait companion (Canvas 2D, koi library nahi)
   Data: media/companion-data.js  (uski photo se bane taare)
   API:  Companion.init()            Companion.update(t, dt, active)
         Companion.mood(scene, accent)   Companion.look(-1..1)
   ===================================================== */
(function () {
  "use strict";

  const noop = function () {};
  const DATA = window.COMPANION_DATA;
  if (!DATA) {
    console.warn("[Companion] media/companion-data.js nahi mila, companion skip ho raha hai.");
    window.Companion = { init: noop, update: noop, mood: noop, look: noop, celebrate: noop };
    return;
  }

  /* ---------- helpers ---------- */
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const rgb = (c, k) => { k = k == null ? 1 : k; return "rgb(" + ((c[0] * k) | 0) + "," + ((c[1] * k) | 0) + "," + ((c[2] * k) | 0) + ")"; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const mobile = matchMedia("(max-width: 700px)").matches;

  /* ---------- size ---------- */
  const FH = mobile ? 175 : 250;                 // figure ki height (px)
  const FW = Math.round(FH * DATA.aspect);       // width
  const CW = Math.round(FW * 2.0);               // canvas (aura + particles ke liye extra jagah)
  const CH = Math.round(FH * 1.36);
  const AY = CH - Math.round(FH * 0.07);         // figure ke "pair" (anchor) ki y
  const PXS = FH / 210;
  const NECK = DATA.neck || 0.55, FEET = DATA.full ? -8 : 4;                          // star size scale
  const GD = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);

  /* ---------- star data -> typed arrays ---------- */
  const N = DATA.n;
  const PX = new Float32Array(N), PY = new Float32Array(N), SWT = new Float32Array(N), HMK = new Float32Array(N);
  const BDS = new Float32Array(N), PH = new Float32Array(N), VV = new Float32Array(N), UU = new Float32Array(N);
  const LM = new Uint8Array(DATA.l), ZZ = new Uint8Array(DATA.z), TG = new Uint8Array(DATA.t);
  const NB = 6;
  const bucketsAll = [];
  for (let b = 0; b < NB; b++) bucketsAll.push([]);
  const eyes = [], cheeks = [], lips = [], jewels = [], rims = [], nebula = [];
  const grp = (a) => { const bk = []; for (let b = 0; b < NB; b++) bk.push([]); a.forEach((i) => bk[Math.min(NB - 1, (LM[i] / 256 * NB) | 0)].push(i)); return bk.map((x) => Int32Array.from(x)); };
  const limit = mobile ? Math.floor(N * 0.8) : N;
  for (let i = 0; i < N; i++) {
    const u = DATA.x[i] / 1023 - 0.5, v = DATA.y[i] / 1023;
    UU[i] = u; VV[i] = v;
    PX[i] = u * FW; PY[i] = (v - 1) * FH;
    SWT[i] = DATA.w ? DATA.w[i] / 255 : sstep(0.2, 0.95, v) * (0.35 + 0.65 * Math.min(1, Math.abs(u) * 2.4));
    HMK[i] = DATA.h ? DATA.h[i] / 255 : 1 - sstep(0.36, 0.56, v);
    BDS[i] = DATA.full ? 0 : Math.max(sstep(0.8, 1.0, v), sstep(0.33, 0.47, u), sstep(0.36, 0.5, -u) * sstep(0.45, 0.7, v), 1 - sstep(0.0, 0.07, v));
    PH[i] = Math.random() * TAU;
    const tg = TG[i];
    if (tg === 1) eyes.push(i);
    else if (tg === 2) cheeks.push(i);
    else if (tg === 3) lips.push(i);
    else if (tg === 5) jewels.push(i);
    else if (tg === 6) rims.push(i);
    else if (i < limit) {
      bucketsAll[Math.min(NB - 1, (LM[i] / 256 * NB) | 0)].push(i);
      if (i % 30 === 0) nebula.push(i);
    }
  }
  const buckets = bucketsAll.map((a) => Int32Array.from(a));
  const gEyes = grp(eyes), gCheeks = grp(cheeks), gLips = grp(lips), gRims = grp(rims);

  /* ---------- moods (scene -> body language) ---------- */
  const MOODS = {
    idle:      { blush: 0.15, bob: 1.2, bobSpd: 1.0, sway: 1.0, swSpd: 1.0, tilt: 0.0,   up: 0.0, droop: 0.0, shake: 0, dim: 1.0,  eye: 1.0,  twirl: 0,    p: "sparkles",  rate: 0.8 },
    sparkles:  { blush: 0.65, bob: 1.4, bobSpd: 1.0, sway: 1.0, swSpd: 1.0, tilt: 0.06,  up: 0.0, droop: 0.35, shake: 0, dim: 1.0,  eye: 1.1,  twirl: 0,    p: "sparkles",  rate: 1.6 },
    hearts:    { blush: 1.0,  bob: 2.8, bobSpd: 1.9, sway: 1.2, swSpd: 1.3, tilt: -0.06, up: 0.1, droop: 0.0, shake: 0, dim: 1.05, eye: 1.3,  twirl: 0,    p: "hearts",    rate: 1.3 },
    rain:      { blush: 0.0,  bob: 0.8, bobSpd: 0.6, sway: 0.55, swSpd: 0.55, tilt: 0.1, up: 0.0, droop: 1.0, shake: 0, dim: 0.78, eye: 0.8,  twirl: 0,    p: "rain",      rate: 9 },
    petals:    { blush: 0.35, bob: 1.8, bobSpd: 1.3, sway: 1.5, swSpd: 1.5, tilt: 0.0,   up: 0.2, droop: 0.0, shake: 0, dim: 1.0,  eye: 1.1,  twirl: 0.14, p: "petals",    rate: 1.8 },
    fireflies: { blush: 0.25, bob: 1.2, bobSpd: 0.9, sway: 1.0, swSpd: 0.9, tilt: -0.05, up: 1.0, droop: 0.0, shake: 0, dim: 1.0,  eye: 1.55, twirl: 0,    p: "fireflies", rate: 0.9 },
    embers:    { blush: 0.5,  bob: 1.3, bobSpd: 1.0, sway: 1.1, swSpd: 1.1, tilt: 0.03,  up: 0.15, droop: 0.0, shake: 0, dim: 1.05, eye: 1.25, twirl: 0,    p: "embers",    rate: 2.2 },
    snow:      { blush: 0.45, bob: 0.9, bobSpd: 1.2, sway: 0.8, swSpd: 0.9, tilt: 0.05,  up: 0.0, droop: 0.25, shake: 1, dim: 0.95, eye: 0.95, twirl: 0,    p: "snow",      rate: 3.2 }
  };
  const NUM_KEYS = ["blush", "bob", "bobSpd", "sway", "swSpd", "tilt", "up", "droop", "shake", "dim", "eye", "twirl", "rate"];

  /* ---------- state ---------- */
  let cv, ctx, sceneEl, sections = [];
  let ready = false, shown = false, showT = 0, last = 0, frameNo = 0, dtAvg = 0.016, lowQ = false;
  let vw = innerWidth, vh = innerHeight;
  const S = { walk: 0, blush: 0.15, bob: 1.2, bobSpd: 1, sway: 1, swSpd: 1, tilt: 0, up: 0, droop: 0, shake: 0, dim: 1, eye: 1, twirl: 0, rate: 0.8,
    aura: [255, 120, 160], sx: 1, sy: 1, svx: 0, svy: 0, look: 0, lookT: 0, lean: 0, windUp: 0, appear: 0 };
  let target = MOODS.idle, auraT = [255, 120, 160], pKind = "sparkles";
  const pos = { x: 0, y: 0 };
  let curIdx = -1, secTimer = 0;
  let mode = "idle", J = null, stalkStep = 0, stalkLean = 0, crouch = 0;
  let extLook = 0;
  let hopY = 0, hopV = 0;
  let scrollVel = 0, lastScrollY = 0;
  let blinkAt = 3, blinkT = -1, spawnAcc = 0;
  const parts = [];
  let auraKey = "", auraSprite = null;

  /* ---------- tinted glow sprite ---------- */
  function buildAura(col) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d");
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,0.95)");
    gr.addColorStop(0.15, "rgba(" + (mix(col, [255, 255, 255], 0.5).map(Math.round).join(",")) + ",0.75)");
    gr.addColorStop(0.45, "rgba(" + col.map(Math.round).join(",") + ",0.22)");
    gr.addColorStop(1, "rgba(" + col.map(Math.round).join(",") + ",0)");
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    return c;
  }
  function glow(x, y, size, al) {
    if (al <= 0.004 || size < 0.5) return;
    ctx.globalAlpha = al;
    ctx.drawImage(auraSprite, x - size / 2, y - size / 2, size, size);
  }

  /* =====================================================
     DRAW: star portrait
     ===================================================== */
  const PAL_LO = [96, 66, 182], PAL_MID = [226, 138, 214], PAL_HI = [255, 240, 226];
  function barColor(b) {
    const f = (b + 0.5) / NB;
    const base = f < 0.5 ? mix(PAL_LO, PAL_MID, f * 2) : mix(PAL_MID, PAL_HI, (f - 0.5) * 2);
    return mix(base, S.aura, 0.3 * (1 - f * 0.55));
  }

  function drawFigure(t, dt) {
    const ap = S.appear;
    ctx.setTransform(GD, 0, 0, GD, 0, 0);
    ctx.clearRect(0, 0, CW, CH);
    if (ap <= 0.01) return;

    // aura sprite (mood ke rang mein)
    const key = S.aura.map(Math.round).join(",");
    if (key !== auraKey) { auraKey = key; auraSprite = buildAura(S.aura.map(Math.round)); }

    // body-language
    const tw = t * 0.0013 * S.swSpd, breathe = Math.sin(t * 0.0018 * S.bobSpd) * 0.6 + 0.6;
    const swayAmp = FW * 0.034 * S.sway + Math.abs(S.lean) * FW * 0.06;
    const lookF = S.look, headTilt = S.tilt + Math.sin(t * 0.0009) * 0.02 + S.twirl * Math.sin(t * 0.0021);
    const windUp = S.windUp, droop = S.droop, up = S.up, walk = S.walk, walkPh = stalkStep * 0.12;
    const shake = S.shake, pxs = PXS * clamp(ap, 0, 1.15);
    const blinkOpen = blinkT >= 0 ? Math.abs(Math.cos(clamp(blinkT / 0.16, 0, 1) * Math.PI)) : 1;

    // ---- aura + nebula (silhouette glow) ----
    ctx.globalCompositeOperation = "lighter";
    glow(CW / 2, AY - FH * 0.52, FH * 1.5, 0.2 * (0.85 + 0.15 * Math.sin(t * 0.002)) * ap * S.dim);
    ctx.translate(CW / 2, AY);
    ctx.rotate(S.tilt * 0.35 + S.lean * 0.05 + stalkLean + S.twirl * 0.8 * Math.sin(t * 0.0021 + 1));
    ctx.scale(S.sx * clamp(ap, 0, 1.08), S.sy * clamp(ap, 0, 1.08));
    for (let k = 0; k < nebula.length; k++) {
      const i = nebula[k];
      glow(PX[i] + Math.sin(tw + VV[i] * 6.2 + UU[i] * 4.1) * swayAmp * SWT[i], PY[i], FH * 0.2, 0.05 * ap * S.dim);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = Math.min(1, ap);

    // per-point position helper (inline in loops for speed)
    const A_SW = swayAmp, ZK = FW * 0.07, HT = FW * 0.35;
    // ---- body stars by brightness bucket ----
    for (let b = 0; b < NB; b++) {
      ctx.fillStyle = rgb(barColor(b), S.dim);
      const arr = buckets[b];
      for (let k = 0; k < arr.length; k++) {
        const i = arr[k], v = VV[i], u = UU[i], hm = HMK[i], z = ZZ[i] / 255;
        let x = PX[i] + Math.sin(tw + v * 6.2 + u * 4.1) * A_SW * SWT[i] + hm * (lookF * z * ZK + headTilt * (NECK - v) * HT);
        let y = PY[i] - (walk > 0.02 && v > 0.93 ? walk * Math.max(0, Math.sin(walkPh + (u < 0 ? 0 : Math.PI))) * FH * 0.03 : 0) - SWT[i] * windUp * FH * 0.022 + hm * (droop * FH * 0.018 * (0.3 + z) - up * z * FH * 0.012)
          + (1 - v) * breathe * FH * 0.004 + BDS[i] * Math.sin(t * 0.002 + PH[i]) * 2.4 * pxs;
        if (shake) x += Math.sin(t * 0.055 + PH[i] * 3) * 0.7 * shake;
        const s = (0.6 + 1.45 * (LM[i] / 255)) * pxs * (1 - 0.85 * BDS[i]) * (0.82 + 0.18 * Math.sin(t * 0.0028 + PH[i]));
        ctx.fillRect(x - s * 0.5, y - s * 0.5, s, s);
      }
    }

    // ---- special stars (har group brightness-buckets mein, taaki tone bana rahe) ----
    const special = (groups, tint, amt, sizeMul, flicker, jewel) => {
      for (let b = 0; b < NB; b++) {
        const list = groups[b];
        if (!list.length) continue;
        ctx.fillStyle = rgb(mix(barColor(b), tint, amt), S.dim);
        for (let k = 0; k < list.length; k++) {
          const i = list[k], v = VV[i], u = UU[i], hm = HMK[i], z = ZZ[i] / 255;
          const x = PX[i] + Math.sin(tw + v * 6.2 + u * 4.1) * A_SW * SWT[i] + hm * (lookF * z * ZK + headTilt * (NECK - v) * HT) + (shake ? Math.sin(t * 0.055 + PH[i] * 3) * 0.7 * shake : 0);
          const y = PY[i] + hm * (droop * FH * 0.018 * (0.3 + z) - up * z * FH * 0.012) + (1 - v) * breathe * FH * 0.004;
          let s = (0.7 + 1.4 * (LM[i] / 255)) * pxs * sizeMul * (1 - 0.85 * BDS[i]);
          if (flicker) s *= 0.55 + 0.45 * Math.sin(t * 0.004 + PH[i] * 2);
          ctx.fillRect(x - s * 0.5, y - s * 0.5, s, s);
        }
      }
    };
    if (blinkOpen > 0.25) special(gEyes, [255, 246, 236], 0.2, (1.05 + 0.4 * (S.eye - 1)) * (0.4 + 0.6 * blinkOpen), false);
    special(gCheeks, [255, 112, 164], 0.04 + 0.34 * S.blush, 1 + 0.12 * S.blush, false);
    special(gLips, [255, 110, 150], 0.22 + 0.3 * S.blush, 1.1, false);
    special(gRims, mix(S.aura, [255, 255, 255], 0.5), 0.55, 1.2, true);
    ctx.fillStyle = rgb([255, 236, 170]);
    for (let k = 0; k < jewels.length; k++) {
      const i = jewels[k], s = 2.6 * pxs * (0.6 + 0.4 * Math.sin(t * 0.004 + PH[i]));
      ctx.fillRect(PX[i] - s / 2, PY[i] + HMK[i] * (droop * FH * 0.018 * 0.8) - s / 2, s, s);
    }

    // ---- blush glow, eye sparkle, jewel glow ----
    ctx.globalCompositeOperation = "lighter";
    if (S.blush > 0.05) for (let k = 0; k < cheeks.length; k += 6) { const i = cheeks[k]; glow(PX[i] + lookF * ZZ[i] / 255 * ZK, PY[i], FH * 0.12, 0.035 * S.blush * ap); }
    if (S.eye > 1.15 && blinkOpen > 0.5) {
      for (let k = 0; k < eyes.length; k += 9) {
        const i = eyes[k], a = 0.5 + 0.5 * Math.sin(t * 0.005 + PH[i]);
        glow(PX[i] + lookF * ZZ[i] / 255 * ZK, PY[i], FH * 0.05 * (1 + (S.eye - 1)), 0.18 * a * ap);
      }
    }
    for (let k = 0; k < jewels.length; k++) { const i = jewels[k]; glow(PX[i], PY[i], FH * 0.06, 0.25 * (0.5 + 0.5 * Math.sin(t * 0.004 + PH[i])) * ap); }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    drawParticles(t, dt);
  }

  /* =====================================================
     PARTICLES (mood ke hisaab se)
     ===================================================== */
  function spawnP(kind) {
    const cx = CW / 2;
    const p = { k: kind, x: cx + rnd(-0.8, 0.8) * FW, y: AY - FH * rnd(0.05, 0.95), vx: 0, vy: 0, life: 0, max: rnd(1.6, 3.2), s: rnd(3, 7), ph: rnd(0, TAU) };
    switch (kind) {
      case "hearts": p.y = AY - FH * rnd(0.7, 0.95); p.x = cx + rnd(-0.45, 0.45) * FW; p.vy = -rnd(22, 40); p.vx = rnd(-8, 8); p.s = rnd(11, 18) * PXS; p.max = rnd(1.8, 2.8); break;
      case "rain": p.y = rnd(0, CH * 0.15); p.x = cx + rnd(-1, 1) * FW * 1.05; p.vy = rnd(260, 360); p.vx = -40; p.s = rnd(8, 14) * PXS; p.max = (AY - p.y) / p.vy; break;
      case "petals": p.y = rnd(0, CH * 0.2); p.x = cx + rnd(-1, 1) * FW; p.vy = rnd(26, 44); p.vx = rnd(-10, 18); p.s = rnd(5, 9) * PXS; p.max = rnd(3, 4.5); break;
      case "fireflies": p.orb = rnd(0.4, 1.0) * FW; p.oy = rnd(0.2, 0.9) * FH; p.sp = rnd(0.5, 1.2); p.max = rnd(5, 9); p.s = rnd(10, 18) * PXS; break;
      case "embers": p.y = AY - FH * rnd(0, 0.4); p.vy = -rnd(20, 45); p.vx = rnd(-10, 10); p.s = rnd(1.2, 2.6) * PXS; p.max = rnd(2, 3.5); break;
      case "snow": p.y = rnd(0, CH * 0.15); p.vy = rnd(18, 34); p.vx = rnd(-6, 6); p.s = rnd(1.4, 3) * PXS; p.max = rnd(4, 6); break;
      default: p.x = cx + rnd(-0.7, 0.7) * FW; p.y = AY - FH * rnd(0.2, 1.0); p.s = rnd(2.5, 5.5) * PXS; p.max = rnd(1.2, 2.4); p.vy = -rnd(2, 8);
    }
    return p;
  }

  function drawParticles(t, dt) {
    ctx.setTransform(GD, 0, 0, GD, 0, 0);
    // spawn
    spawnAcc += dt * S.rate;
    const cap = lowQ || mobile ? 18 : 30;
    while (spawnAcc >= 1) { spawnAcc -= 1; if (parts.length < cap) parts.push(spawnP(pKind)); }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      if (p.life >= p.max) { parts.splice(i, 1); continue; }
      const u = p.life / p.max, al = Math.min(1, u * 6) * (1 - u * u) * S.appear;
      if (p.k === "fireflies") {
        const a = t * 0.001 * p.sp + p.ph;
        p.x = CW / 2 + Math.cos(a) * p.orb; p.y = AY - p.oy + Math.sin(a * 1.3) * FH * 0.08;
      } else {
        p.x += (p.vx + (p.k === "petals" ? Math.sin(t * 0.002 + p.ph) * 14 : 0)) * dt; p.y += p.vy * dt;
      }
      switch (p.k) {
        case "hearts":
          ctx.globalCompositeOperation = "source-over";
          ctx.globalAlpha = al; ctx.fillStyle = rgb(mix(S.aura, [255, 110, 165], 0.65));
          ctx.font = p.s + "px sans-serif"; ctx.fillText("♥", p.x, p.y);
          break;
        case "rain":
          ctx.globalCompositeOperation = "source-over";
          ctx.globalAlpha = al * 0.55; ctx.strokeStyle = "rgb(170,205,255)"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.s); ctx.stroke();
          break;
        case "petals":
          ctx.globalCompositeOperation = "source-over";
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(t * 0.002 + p.ph);
          ctx.globalAlpha = al * 0.85; ctx.fillStyle = rgb(mix(S.aura, [255, 205, 225], 0.5));
          ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.5, 0, 0, TAU); ctx.fill(); ctx.restore();
          break;
        case "fireflies":
          ctx.globalCompositeOperation = "lighter";
          glow(p.x, p.y, p.s * (1.2 + 0.4 * Math.sin(t * 0.004 + p.ph)), al * 0.9);
          break;
        case "embers":
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = al * 0.9; ctx.fillStyle = "rgb(255,196,110)";
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill();
          glow(p.x, p.y, p.s * 6, al * 0.35);
          break;
        case "snow":
          ctx.globalCompositeOperation = "source-over";
          ctx.globalAlpha = al * 0.85; ctx.fillStyle = "rgb(255,255,255)";
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill();
          break;
        default: { // sparkles
          ctx.globalCompositeOperation = "lighter";
          const s = p.s * (0.6 + 0.6 * Math.sin(t * 0.008 + p.ph));
          ctx.globalAlpha = al; ctx.strokeStyle = rgb(mix(S.aura, [255, 255, 255], 0.6)); ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x - s, p.y); ctx.lineTo(p.x + s, p.y); ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x, p.y + s); ctx.stroke();
        }
      }
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  /* =====================================================
     MOVEMENT: corner -> jump -> stalk (website ke saath)
     ===================================================== */
  function homeFor(idx) {
    const m = 14, hw = FW / 2, lift = mobile && idx === 0 ? 62 : 0;
    if (idx !== 2 && idx % 2 === 1) return { x: vw - m - hw, y: vh + FEET };
    if (idx === 2 && sceneEl) {
      const r = sceneEl.getBoundingClientRect();
      if (r.bottom > -30 && r.top < vh + 30) return { x: Math.max(m + hw, r.left + 10 + hw), y: Math.min(r.bottom - 8, vh + FEET) };
    }
    return { x: m + hw, y: vh + FEET - lift };
  }

  function sectionIndex() {
    const probe = vh * 0.5;
    let idx = 0;
    for (let i = 0; i < sections.length; i++) {
      const r = sections[i].getBoundingClientRect();
      if (r.top <= probe) idx = i;
    }
    return idx;
  }

  function startJump(to) {
    const from = { x: pos.x, y: pos.y }, h = homeFor(to), d = Math.hypot(h.x - from.x, h.y - from.y);
    J = { t0: -1, T: 0.8 + d / 1900, apex: clamp(70 + d * 0.12, 70, 210), x0: from.x, y0: from.y, pre: 0.16 };
    mode = "jump";
  }

  function startStalk() { mode = "stalk"; stalkStep = 0; }

  function poke() {
    hopV = 300; hopY = 0;
    for (let i = 0; i < 7; i++) { const p = spawnP("hearts"); p.y = AY - FH * rnd(0.55, 0.95); p.max = rnd(1.4, 2.4); parts.push(p); }
    S.blush = Math.min(1.2, S.blush + 0.4);
  }

  function moveStep(t, dt) {
    const home = homeFor(curIdx);
    let sxT = 1, syT = 1, leanT = 0, crouchT = 0, bobY = 0;

    if (mode === "jump" && J) {
      if (J.t0 < 0) J.t0 = t;
      const el = (t - J.t0) / 1000;
      if (el < J.pre) { sxT = 1.14; syT = 0.8; }                       // jhuk kar taiyaar
      else {
        const s = clamp((el - J.pre) / J.T, 0, 1);
        const ee = s * s * (3 - 2 * s) * 0.35 + s * 0.65;
        pos.x = lerp(J.x0, home.x, ee);
        pos.y = lerp(J.y0, home.y, s) - 4 * J.apex * s * (1 - s);
        if (s < 0.5) { sxT = 0.9; syT = 1.16; } else if (s < 1) { sxT = 0.96; syT = 1.06; }
        leanT = clamp((home.x - J.x0) / 600, -1, 1) * 0.12 * Math.sin(s * Math.PI);
        if (s >= 1) { mode = "land"; J = { t0: t }; }
      }
    } else if (mode === "land") {
      pos.x = home.x; pos.y = home.y;
      const el = (t - J.t0) / 1000;
      if (el < 0.2) { sxT = 1.14; syT = 0.84; }
      else { mode = "idle"; J = null; }
    } else if (mode === "stalk") {
      const dx = home.x - pos.x, dy = home.y - pos.y, d = Math.hypot(dx, dy);
      if (d > 4) {
        const sp = Math.min(mobile ? 190 : 250, 30 + d * 1.2);
        pos.x += (dx / d) * sp * dt; pos.y += (dy / d) * sp * dt;
        stalkStep += sp * dt;
        bobY = -Math.abs(Math.sin(stalkStep * 0.12)) * 3.4;
        crouchT = 1; leanT = clamp(dx, -1, 1) * 0.07;
      } else mode = "idle";
    } else {
      // idle: home ko follow (gallery mein scene ke saath thoda lag ke)
      const k = 1 - Math.exp(-dt * (curIdx === 2 ? 7 : 12));
      pos.x += (home.x - pos.x) * k; pos.y += (home.y - pos.y) * k;
    }

    S.walk += ((mode === "stalk" ? 1 : 0) - S.walk) * clamp(dt * 8, 0, 1);
    crouch += (crouchT - crouch) * clamp(dt * 8, 0, 1);
    if (crouch > 0.02) { syT *= 1 - 0.07 * crouch; sxT *= 1 + 0.04 * crouch; }
    const sk = clamp(dt * 16, 0, 1);
    S.sx += (sxT - S.sx) * sk; S.sy += (syT - S.sy) * sk;
    stalkLean += (leanT - stalkLean) * clamp(dt * 8, 0, 1);

    // tap par chhota hop
    hopV -= 900 * dt; hopY += hopV * dt;
    if (hopY < 0) { hopY = 0; hopV = 0; }
    return bobY;
  }

  /* =====================================================
     UPDATE (har frame)
     ===================================================== */
  function update(t, rafDt, active) {
    if (!ready || !active) return;
    dtAvg = dtAvg * 0.95 + (rafDt || 0.016) * 0.05;
    frameNo++;
    if (!lowQ && frameNo > 150 && dtAvg > 0.028) lowQ = true;
    if (lowQ && (frameNo & 1)) return;

    const dt = last ? clamp((t - last) / 1000, 0, 0.05) : 0.016;
    last = t;

    if (!shown) {
      shown = true; showT = t;
      curIdx = sectionIndex();
      const h = homeFor(curIdx); pos.x = h.x; pos.y = h.y;
      lastScrollY = scrollY;
    }

    // section badla? -> jump ya stalk
    secTimer -= dt;
    if (secTimer <= 0) {
      secTimer = 0.08;
      const idx = sectionIndex();
      if (idx !== curIdx) {
        const prev = curIdx; curIdx = idx;
        if (idx === 2 && prev < 2) startStalk(); else startJump(idx);
      }
    }

    // scroll velocity -> baal hawa mein
    const sy = scrollY;
    scrollVel = lerp(scrollVel, (sy - lastScrollY) / Math.max(dt, 0.001), clamp(dt * 8, 0, 1));
    lastScrollY = sy;
    S.windUp = lerp(S.windUp, clamp(scrollVel / 1400, -1, 1), clamp(dt * 6, 0, 1));

    // mood smoothing
    const km = clamp(dt * 3, 0, 1);
    for (let i = 0; i < NUM_KEYS.length; i++) { const k = NUM_KEYS[i]; S[k] += (target[k] - S[k]) * km; }
    for (let i = 0; i < 3; i++) S.aura[i] += (auraT[i] - S.aura[i]) * km;
    pKind = target.p;

    // look
    const base = curIdx !== 2 && curIdx % 2 === 1 ? -0.55 : 0.55;
    S.lookT = curIdx === 2 ? clamp(0.5 + extLook * 0.9, -1, 1) : base;
    S.look += (S.lookT - S.look) * clamp(dt * 5, 0, 1);

    // blink
    blinkAt -= dt;
    if (blinkAt <= 0 && blinkT < 0) { blinkT = 0; blinkAt = rnd(2.8, 5.5); }
    if (blinkT >= 0) { blinkT += dt; if (blinkT > 0.16) blinkT = -1; }

    // appear (pop-in)
    const a = clamp((t - showT) / 1100, 0, 1);
    S.appear = a < 1 ? 1 - Math.pow(1 - a, 3) * Math.cos(a * 6) : 1;

    const bobY = moveStep(t, dt);
    const idleBob = Math.sin(t * 0.0021 * S.bobSpd) * S.bob;

    drawFigure(t, dt);

    const px = pos.x - CW / 2, py = pos.y - AY + idleBob + bobY - hopY;
    cv.style.transform = "translate3d(" + px.toFixed(1) + "px," + py.toFixed(1) + "px,0)";
    cv.style.opacity = pos.y - FH > vh + 60 ? "0" : "1";
  }

  /* =====================================================
     API + SETUP
     ===================================================== */
  function mood(scene, accent) {
    target = MOODS[scene] || MOODS.idle;
    if (accent) auraT = accent.slice();
  }
  function celebrate() {
    for (let i = 0; i < 4; i++) setTimeout(poke, i * 260);
    hopV = 380;
    mood("hearts", [255, 150, 200]);
    setTimeout(() => { if (target === MOODS.hearts && curIdx !== 2) mood("idle", auraT); }, 9000);
  }
  function look(v) { extLook = clamp(v || 0, -1, 1); }

  function init() {
    sceneEl = document.querySelector("#scene");
    sections = Array.prototype.slice.call(document.querySelectorAll("#main > section, #main > footer"));
    cv = document.createElement("canvas");
    cv.id = "companion";
    cv.width = Math.round(CW * GD); cv.height = Math.round(CH * GD);
    cv.style.width = CW + "px"; cv.style.height = CH + "px";
    document.body.appendChild(cv);
    ctx = cv.getContext("2d");
    auraSprite = buildAura([255, 120, 160]);
    addEventListener("resize", () => { vw = innerWidth; vh = innerHeight; });
    addEventListener("pointerdown", (e) => {
      if (!shown || e.target.closest("button, a, input, video")) return;
      if (Math.abs(e.clientX - pos.x) < FW * 0.6 && e.clientY < pos.y + 8 && e.clientY > pos.y - FH - 8) poke();
    });
    ready = true;
  }

  function box() { if (!cv || !ready) return null; const r=cv.getBoundingClientRect(); const opacity=Number(cv.style.opacity || "1"); return {shown:opacity>0.05 && r.width>0 && r.height>0,x:r.left+r.width/2,y:r.top,h:r.height}; }
  window.Companion = { init:init, update:update, mood:mood, look:look, celebrate:celebrate, box:box, _S:S };
})();
