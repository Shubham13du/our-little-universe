/* =====================================================
   garden.js  |  Magical Flower Garden (Canvas 2D, koi library nahi)
   API:  Garden.init()   Garden.resize()   Garden.draw(t, dt, active)
   ===================================================== */
(function () {
  "use strict";

  /* ---------- helpers ---------- */
  const TAU = Math.PI * 2;
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const rgba = (c, a) => "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + a + ")";
  function seeded(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  let rng = seeded(20270101);
  const rr = (a, b) => a + rng() * (b - a);
  const mobile = window.matchMedia("(max-width: 700px)").matches;

  /* ---------- state ---------- */
  let fc, g, GD = 1, W = 0, H = 0, U = 600, K = 1;
  const SR = mobile ? 1.2 : 1.5; // sprite pixels per unit
  let ready = false, visible = true, bloomStarted = false, bloomT0 = 0;
  let lastT = 0, frameNo = 0, dtAvg = 0.016, lowQ = false, gw = 0.2, fallTimer = 4;
  let SP = null, flowers = [[], [], []], branches = [], hillPts = [], hillTop = [0, 0, 0];
  let canopy = [], blades = [[], []], rays = [], bokeh = [], fgLeaves = [];
  let ff = [], dp = [], fall = [], motes = [], parts = [];
  const ptr = { x: -999, y: -999, active: false };
  const HS = 16;
  const P = { x: 0, y: 0, tx: 0, ty: 0 };
  const tabBtns = [];
  let moodIdx = 0;

  /* ---------- palettes ---------- */
  const ROSE_PAL = [
    { c0: [205, 108, 142], c1: [243, 166, 188], c2: [255, 228, 234], shade: [140, 52, 86], rim: [255, 242, 246] },
    { c0: [226, 188, 160], c1: [250, 230, 212], c2: [255, 251, 244], shade: [168, 118, 92], rim: [255, 255, 250] },
    { c0: [224, 124, 116], c1: [248, 176, 160], c2: [255, 224, 208], shade: [158, 68, 70], rim: [255, 240, 232] },
    { c0: [150, 40, 90], c1: [204, 88, 134], c2: [242, 156, 186], shade: [88, 20, 54], rim: [255, 214, 230] }
  ];
  const TULIP_PAL = [
    { c0: [190, 128, 198], c1: [226, 170, 224], c2: [250, 218, 246], shade: [112, 66, 130], rim: [255, 240, 252] },
    { c0: [238, 148, 170], c1: [250, 196, 210], c2: [255, 242, 246], shade: [150, 70, 96], rim: [255, 250, 252] },
    { c0: [240, 176, 80], c1: [252, 216, 128], c2: [255, 244, 200], shade: [160, 106, 40], rim: [255, 250, 226] }
  ];
  const LILY_PAL = [
    { c0: [232, 214, 150], c1: [255, 226, 232], c2: [255, 251, 251], shade: [190, 120, 140], rim: [255, 255, 255], spot: [190, 66, 108], stripe: [214, 232, 170] },
    { c0: [255, 206, 118], c1: [255, 200, 172], c2: [255, 238, 226], shade: [190, 110, 90], rim: [255, 250, 240], spot: [196, 90, 76], stripe: [255, 232, 160] }
  ];
  const CHERRY_PAL = [
    { c0: [236, 120, 162], c1: [250, 196, 214], c2: [255, 245, 249], shade: [184, 70, 112], rim: [255, 255, 255], streak: [214, 70, 120] },
    { c0: [222, 98, 142], c1: [246, 172, 198], c2: [255, 228, 238], shade: [172, 56, 100], rim: [255, 244, 248], streak: [200, 52, 104] }
  ];
  const DAISY_PAL = [
    { c0: [226, 220, 204], c1: [255, 252, 246], c2: [255, 255, 255], shade: [170, 160, 140], rim: [255, 255, 255] },
    { c0: [238, 182, 200], c1: [255, 214, 226], c2: [255, 245, 249], shade: [176, 110, 130], rim: [255, 255, 255] }
  ];
  const FMN_PAL = [
    { c0: [112, 146, 228], c1: [160, 190, 250], c2: [216, 230, 255], shade: [70, 90, 170], rim: [240, 246, 255] },
    { c0: [238, 168, 40], c1: [252, 208, 80], c2: [255, 238, 156], shade: [176, 110, 20], rim: [255, 248, 210] },
    { c0: [148, 118, 220], c1: [190, 164, 244], c2: [230, 214, 255], shade: [96, 70, 170], rim: [246, 240, 255] }
  ];
  const FLORET_PAL = [
    { c0: [112, 84, 186], c1: [158, 128, 226], c2: [208, 188, 252], shade: [70, 50, 130], rim: [236, 226, 255] },
    { c0: [96, 100, 200], c1: [140, 150, 240], c2: [198, 208, 255], shade: [60, 64, 140], rim: [226, 232, 255] }
  ];

  /* ---------- moods (poora garden isi se rang badalta hai) ---------- */
  const MOODS = [
    { name: "Golden Hour", fog: [255, 216, 170], sun: [255, 212, 138], ray: [255, 226, 170], hFar: [132, 104, 136], hMid: [84, 100, 86], hNear: [34, 62, 44], tree: [246, 196, 208], grassD: [26, 54, 36], grassL: [172, 206, 120], sx: 0.7, sy: 0.47, sr: 0.07, haze: 0.28, rayA: 1,
      au0: [120, 255, 200], au1: [255, 170, 190], au2: [190, 140, 255], auA: 0.62 },
    { name: "Moonlit", fog: [150, 170, 245], sun: [208, 220, 255], ray: [190, 205, 255], hFar: [54, 62, 114], hMid: [30, 50, 88], hNear: [14, 32, 52], tree: [172, 182, 242], grassD: [10, 30, 44], grassL: [120, 172, 194], sx: 0.76, sy: 0.22, sr: 0.035, haze: 0.22, rayA: 0.8,
      au0: [70, 255, 160], au1: [60, 215, 255], au2: [170, 110, 255], auA: 1.0 },
    { name: "Blossom Dawn", fog: [255, 196, 214], sun: [255, 202, 220], ray: [255, 218, 234], hFar: [160, 110, 150], hMid: [98, 90, 114], hNear: [48, 54, 70], tree: [255, 210, 228], grassD: [38, 46, 54], grassL: [198, 208, 162], sx: 0.3, sy: 0.5, sr: 0.065, haze: 0.32, rayA: 1.1,
      au0: [150, 255, 225], au1: [255, 140, 210], au2: [200, 150, 255], auA: 0.82 }
  ];
  const mood = {};
  Object.keys(MOODS[0]).forEach((k) => { const v = MOODS[0][k]; mood[k] = Array.isArray(v) ? v.slice() : v; });
  let moodTarget = MOODS[0];
  const moodW = [1, 0, 0];
  function lerpMood(k) {
    for (const key in moodTarget) {
      const b = moodTarget[key], a = mood[key];
      if (typeof b === "number") mood[key] = a + (b - a) * k;
      else if (Array.isArray(b)) for (let i = 0; i < b.length; i++) a[i] += (b[i] - a[i]) * k;
    }
    for (let i = 0; i < 3; i++) moodW[i] += ((i === moodIdx ? 1 : 0) - moodW[i]) * k;
  }

  /* =====================================================
     SPRITES (har petal ek baar paint hota hai, phir bas transform)
     ===================================================== */
  function mkSprite(wU, hU, ax, ay, paint) {
    const c = document.createElement("canvas");
    c.width = Math.max(2, Math.ceil(wU * SR));
    c.height = Math.max(2, Math.ceil(hU * SR));
    const x = c.getContext("2d");
    x.scale(SR, SR);
    x.translate(ax, ay);
    paint(x);
    return { c: c, w: wU, h: hU, ax: ax, ay: ay };
  }

  function petalPath(x, shape, L, W) {
    x.beginPath();
    x.moveTo(0, 0);
    switch (shape) {
      case "rose":
        x.bezierCurveTo(-0.46 * W, -0.04 * L, -0.7 * W, -0.5 * L, -0.5 * W, -0.84 * L);
        x.bezierCurveTo(-0.36 * W, -1.03 * L, -0.12 * W, -1.02 * L, 0, -0.95 * L);
        x.bezierCurveTo(0.12 * W, -1.02 * L, 0.36 * W, -1.03 * L, 0.5 * W, -0.84 * L);
        x.bezierCurveTo(0.7 * W, -0.5 * L, 0.46 * W, -0.04 * L, 0, 0);
        break;
      case "tulip":
        x.bezierCurveTo(-0.5 * W, -0.08 * L, -0.72 * W, -0.55 * L, -0.3 * W, -0.9 * L);
        x.bezierCurveTo(-0.18 * W, -1.0 * L, -0.05 * W, -1.04 * L, 0, -1.06 * L);
        x.bezierCurveTo(0.05 * W, -1.04 * L, 0.18 * W, -1.0 * L, 0.3 * W, -0.9 * L);
        x.bezierCurveTo(0.72 * W, -0.55 * L, 0.5 * W, -0.08 * L, 0, 0);
        break;
      case "lily":
        x.bezierCurveTo(-0.22 * W, -0.1 * L, -0.62 * W, -0.42 * L, -0.34 * W, -0.78 * L);
        x.bezierCurveTo(-0.2 * W, -0.94 * L, -0.06 * W, -1.0 * L, 0, -1.06 * L);
        x.bezierCurveTo(0.06 * W, -1.0 * L, 0.2 * W, -0.94 * L, 0.34 * W, -0.78 * L);
        x.bezierCurveTo(0.62 * W, -0.42 * L, 0.22 * W, -0.1 * L, 0, 0);
        break;
      case "cherry":
        x.bezierCurveTo(-0.5 * W, -0.22 * L, -0.78 * W, -0.72 * L, -0.42 * W, -0.97 * L);
        x.quadraticCurveTo(-0.2 * W, -1.07 * L, 0, -0.88 * L);
        x.quadraticCurveTo(0.2 * W, -1.07 * L, 0.42 * W, -0.97 * L);
        x.bezierCurveTo(0.78 * W, -0.72 * L, 0.5 * W, -0.22 * L, 0, 0);
        break;
      case "daisy":
        x.bezierCurveTo(-0.62 * W, -0.3 * L, -0.55 * W, -0.86 * L, 0, -L);
        x.bezierCurveTo(0.55 * W, -0.86 * L, 0.62 * W, -0.3 * L, 0, 0);
        break;
      default: // round
        x.bezierCurveTo(-1.05 * W, -0.12 * L, -0.9 * W, -L, 0, -L);
        x.bezierCurveTo(0.9 * W, -L, 1.05 * W, -0.12 * L, 0, 0);
    }
    x.closePath();
  }

  function paintPetal(x, o) {
    const L = o.L, W = o.W, A = o.alpha == null ? 0.95 : o.alpha;
    petalPath(x, o.shape, L, W);
    const gr = x.createLinearGradient(0, 0, 0, -L);
    gr.addColorStop(0, rgba(o.c0, A));
    gr.addColorStop(0.5, rgba(o.c1, A));
    gr.addColorStop(1, rgba(o.c2, A * 0.96));
    x.fillStyle = gr;
    x.fill();

    x.save();
    petalPath(x, o.shape, L, W);
    x.clip();
    let rg = x.createRadialGradient(-0.22 * W, -0.62 * L, 0, -0.22 * W, -0.62 * L, 0.75 * L);
    rg.addColorStop(0, "rgba(255,255,255,0.32)");
    rg.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = rg;
    x.fillRect(-W, -1.2 * L, 2 * W, 1.3 * L);
    rg = x.createRadialGradient(0, 0, 0, 0, 0, 0.6 * L);
    rg.addColorStop(0, rgba(o.shade, 0.55));
    rg.addColorStop(1, rgba(o.shade, 0));
    x.fillStyle = rg;
    x.fillRect(-W, -1.2 * L, 2 * W, 1.3 * L);
    const eg = x.createLinearGradient(-0.75 * W, 0, 0.75 * W, 0);
    eg.addColorStop(0, rgba(o.shade, 0.26));
    eg.addColorStop(0.28, rgba(o.shade, 0));
    eg.addColorStop(0.72, rgba(o.shade, 0));
    eg.addColorStop(1, rgba(o.shade, 0.26));
    x.fillStyle = eg;
    x.fillRect(-W, -1.2 * L, 2 * W, 1.3 * L);

    const nv = o.veins == null ? 9 : o.veins;
    x.lineWidth = 0.6;
    x.strokeStyle = rgba(o.vein || o.shade, 0.17);
    for (let k = 0; k < nv; k++) {
      const u = nv === 1 ? 0 : (k / (nv - 1)) * 2 - 1;
      x.beginPath();
      x.moveTo(u * 0.05 * W, -0.03 * L);
      x.quadraticCurveTo(u * 0.34 * W, -0.45 * L, u * 0.4 * W, -0.9 * L);
      x.stroke();
    }
    const sr = seeded(o.seed || 7);
    if (o.stripe) {
      x.strokeStyle = rgba(o.stripe, 0.4);
      x.lineWidth = 0.1 * W;
      x.beginPath(); x.moveTo(0, -0.02 * L); x.lineTo(0, -0.8 * L); x.stroke();
      x.strokeStyle = "rgba(255,255,255,0.35)";
      x.lineWidth = 0.025 * W;
      x.beginPath(); x.moveTo(0, -0.04 * L); x.lineTo(0, -0.7 * L); x.stroke();
    }
    if (o.spots) {
      for (let i = 0; i < 16; i++) {
        const yy = -L * (0.1 + sr() * 0.5), xx = (sr() - 0.5) * 0.4 * W * (1 - Math.abs(yy / L));
        x.fillStyle = rgba(o.spots, 0.35 + sr() * 0.3);
        x.beginPath(); x.arc(xx, yy, 0.8 + sr() * 1.2, 0, TAU); x.fill();
      }
    }
    if (o.streak) {
      x.lineWidth = 0.8;
      for (let i = 0; i < 9; i++) {
        const u = i - 4;
        x.strokeStyle = rgba(o.streak, 0.45);
        x.beginPath();
        x.moveTo(u * 0.04 * W, -0.02 * L);
        x.lineTo(u * 0.13 * W + (sr() - 0.5) * 3, -L * (0.34 + sr() * 0.16));
        x.stroke();
      }
    }
    x.restore();

    petalPath(x, o.shape, L, W);
    x.lineWidth = 1.2;
    x.strokeStyle = rgba(o.rim, 0.55);
    x.stroke();
  }

  function petalSprite(o) {
    const wU = o.W * 1.7 + 10, hU = o.L * 1.14 + 10;
    return mkSprite(wU, hU, wU / 2, hU - 5, (x) => paintPetal(x, o));
  }

  function shadeLevel(p, l) {
    const t = [0, 0.2, 0.38][l] || 0;
    return { c0: mixc(p.c0, p.shade, t), c1: mixc(p.c1, p.shade, t * 0.7), c2: mixc(p.c2, p.shade, t * 0.45), shade: p.shade, rim: p.rim, vein: p.shade };
  }

  function leafSprite(dark, light, W) {
    const L = 100, wU = W * 1.8 + 10, hU = L * 1.1 + 10;
    return mkSprite(wU, hU, wU / 2, hU - 5, (x) => {
      const path = () => {
        x.beginPath(); x.moveTo(0, 0);
        x.bezierCurveTo(-W, -0.18 * L, -0.9 * W, -0.72 * L, 0, -L);
        x.bezierCurveTo(0.9 * W, -0.72 * L, W, -0.18 * L, 0, 0);
        x.closePath();
      };
      path();
      const gr = x.createLinearGradient(0, 0, 0, -L);
      gr.addColorStop(0, rgba(dark, 1)); gr.addColorStop(1, rgba(light, 1));
      x.fillStyle = gr; x.fill();
      x.save(); path(); x.clip();
      x.fillStyle = rgba(mixc(light, [255, 240, 170], 0.5), 0.22);
      x.fillRect(-W, -L, W, L);
      x.strokeStyle = rgba(light, 0.3); x.lineWidth = 0.7;
      for (let i = 1; i < 7; i++) {
        const y = -L * (0.08 + i * 0.12), s = 1 - i * 0.08;
        x.beginPath();
        x.moveTo(0, y); x.quadraticCurveTo(W * 0.3, y - L * 0.05, W * 0.65 * s, y - L * 0.16);
        x.moveTo(0, y); x.quadraticCurveTo(-W * 0.3, y - L * 0.05, -W * 0.65 * s, y - L * 0.16);
        x.stroke();
      }
      x.restore();
      x.strokeStyle = rgba(mixc(light, [255, 255, 230], 0.4), 0.5); x.lineWidth = 1.1;
      x.beginPath(); x.moveTo(0, -1); x.lineTo(0, -L * 0.95); x.stroke();
      path(); x.strokeStyle = rgba(light, 0.35); x.lineWidth = 0.9; x.stroke();
    });
  }

  function budSprite(c1, c2) {
    const L = 100, W = 62, wU = W * 1.7 + 10, hU = L * 1.12 + 10;
    return mkSprite(wU, hU, wU / 2, hU - 5, (x) => {
      const path = () => {
        x.beginPath(); x.moveTo(0, 0);
        x.bezierCurveTo(-0.62 * W, -0.04 * L, -0.82 * W, -0.55 * L, 0, -L);
        x.bezierCurveTo(0.82 * W, -0.55 * L, 0.62 * W, -0.04 * L, 0, 0);
        x.closePath();
      };
      path();
      const gr = x.createLinearGradient(0, 0, 0, -L);
      gr.addColorStop(0, rgba(c2, 1)); gr.addColorStop(1, rgba(c1, 1));
      x.fillStyle = gr; x.fill();
      x.save(); path(); x.clip();
      const hl = x.createRadialGradient(-0.2 * W, -0.6 * L, 0, -0.2 * W, -0.6 * L, 0.6 * L);
      hl.addColorStop(0, "rgba(255,255,255,0.35)"); hl.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = hl; x.fillRect(-W, -L, 2 * W, L);
      const sg = x.createLinearGradient(0, 0, 0, -0.55 * L);
      sg.addColorStop(0, "rgba(58,108,68,1)"); sg.addColorStop(1, "rgba(120,176,104,0)");
      x.fillStyle = sg; x.fillRect(-W, -0.6 * L, 2 * W, 0.65 * L);
      x.strokeStyle = "rgba(160,210,130,0.5)"; x.lineWidth = 0.9;
      x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-0.3 * W, -0.25 * L, -0.2 * W, -0.5 * L);
      x.moveTo(0, 0); x.quadraticCurveTo(0.3 * W, -0.25 * L, 0.2 * W, -0.5 * L); x.stroke();
      x.restore();
      path(); x.strokeStyle = "rgba(255,255,255,0.3)"; x.lineWidth = 1; x.stroke();
    });
  }

  function centerSprite(kind) {
    const sr = seeded(kind.length * 13 + 5);
    if (kind === "daisy") {
      return mkSprite(40, 40, 20, 20, (x) => {
        const gr = x.createRadialGradient(-3, -4, 1, 0, 0, 16);
        gr.addColorStop(0, "rgb(255,226,120)"); gr.addColorStop(0.6, "rgb(238,170,52)"); gr.addColorStop(1, "rgb(196,118,34)");
        x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 16, 0, TAU); x.fill();
        for (let i = 0; i < 34; i++) {
          const a = sr() * TAU, r = Math.sqrt(sr()) * 14;
          x.fillStyle = "rgba(150,86,20,0.35)"; x.beginPath(); x.arc(Math.cos(a) * r, Math.sin(a) * r, 1.1, 0, TAU); x.fill();
        }
        x.strokeStyle = "rgba(255,240,190,0.6)"; x.lineWidth = 1; x.beginPath(); x.arc(0, 0, 15.2, 3.4, 4.9); x.stroke();
      });
    }
    if (kind === "cherry") {
      return mkSprite(60, 60, 30, 30, (x) => {
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * TAU + sr() * 0.2, l = 10 + sr() * 7;
          x.strokeStyle = "rgba(255,214,224,0.9)"; x.lineWidth = 0.8;
          x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * l, Math.sin(a) * l); x.stroke();
          x.fillStyle = i % 3 ? "rgb(255,198,120)" : "rgb(232,110,150)";
          x.beginPath(); x.arc(Math.cos(a) * l, Math.sin(a) * l, 1.5, 0, TAU); x.fill();
        }
        const gr = x.createRadialGradient(0, 0, 0, 0, 0, 5);
        gr.addColorStop(0, "rgb(246,236,170)"); gr.addColorStop(1, "rgb(214,96,140)");
        x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 4.5, 0, TAU); x.fill();
      });
    }
    return mkSprite(24, 24, 12, 12, (x) => { // forget-me-not / buttercup
      x.fillStyle = "rgba(255,255,255,0.95)"; x.beginPath(); x.arc(0, 0, 8, 0, TAU); x.fill();
      const gr = x.createRadialGradient(0, 0, 0, 0, 0, 6);
      gr.addColorStop(0, "rgb(255,226,100)"); gr.addColorStop(1, "rgb(240,170,40)");
      x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 5.4, 0, TAU); x.fill();
    });
  }

  function glowSprite(col) {
    const S = 64;
    return mkSprite(S, S, S / 2, S / 2, (x) => {
      const gr = x.createRadialGradient(0, 0, 0, 0, 0, S / 2);
      gr.addColorStop(0, "rgba(255,255,255,0.95)");
      gr.addColorStop(0.12, rgba(mixc(col, [255, 255, 255], 0.5), 0.8));
      gr.addColorStop(0.4, rgba(col, 0.24));
      gr.addColorStop(1, rgba(col, 0));
      x.fillStyle = gr; x.fillRect(-S / 2, -S / 2, S, S);
    });
  }

  function buildSprites() {
    const s = {};
    const mk = (pal, shape, L, Wd, levels, extra) => pal.map((p, pi) => levels.map((l) => petalSprite(Object.assign({ shape: shape, L: L, W: Wd, c0: p.c0, c1: p.c1, c2: p.c2 }, shadeLevel(p, l), extra ? extra(p, pi) : {}))));
    s.rose = mk(ROSE_PAL, "rose", 100, 84, [0, 1, 2], null);
    s.tulip = mk(TULIP_PAL, "tulip", 100, 62, [0, 1], (p) => ({ veins: 7 }));
    s.lily = mk(LILY_PAL, "lily", 100, 48, [0, 1], (p, pi) => ({ spots: p.spot, stripe: p.stripe, veins: 5, seed: 11 + pi }));
    s.cherry = mk(CHERRY_PAL, "cherry", 100, 82, [0], (p, pi) => ({ streak: p.streak, veins: 5, seed: 3 + pi }));
    s.daisy = mk(DAISY_PAL, "daisy", 100, 26, [0], () => ({ veins: 1 }));
    s.fmn = mk(FMN_PAL, "round", 100, 62, [0], () => ({ veins: 3 }));
    s.floret = mk(FLORET_PAL, "round", 20, 9, [0], () => ({ veins: 1 }));
    s.leaf = [
      leafSprite([40, 88, 58], [120, 172, 96], 46),
      leafSprite([66, 112, 80], [150, 196, 126], 26),
      leafSprite([60, 100, 98], [140, 186, 164], 20),
      leafSprite([12, 30, 26], [46, 92, 64], 44)
    ];
    s.bud = [
      budSprite([255, 214, 222], [220, 130, 158]),
      budSprite([255, 248, 236], [236, 206, 170]),
      budSprite([255, 236, 240], [236, 206, 150]),
      budSprite([244, 200, 236], [196, 130, 196]),
      budSprite([255, 214, 228], [230, 120, 160])
    ];
    s.cDaisy = centerSprite("daisy");
    s.cCherry = centerSprite("cherry");
    s.cFmn = centerSprite("fmn");
    s.glow = [glowSprite([255, 214, 120]), glowSprite([190, 208, 255]), glowSprite([255, 190, 216])];
    return s;
  }

  /* =====================================================
     DRAW PRIMITIVES
     ===================================================== */
  function base() {
    g.setTransform(GD, 0, 0, GD, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  }
  function blitUp(sp, x, y, rot, sw, sl, al) {
    if (sw < 1e-4 || sl < 1e-4 || al <= 0.003) return; // zero-size transform na ban jaye
    const c = Math.cos(rot), s = Math.sin(rot);
    g.globalAlpha = al;
    g.setTransform(c * sw * GD, s * sw * GD, -s * sl * GD, c * sl * GD, x * GD, y * GD);
    g.drawImage(sp.c, -sp.ax, -sp.ay, sp.w, sp.h);
  }
  // face-mode: petal direction angle `a` (head plane), plane squashed by q, head rotated by hr
  function blitFace(sp, x, y, hr, q, a, sw, sl, al) {
    if (sw < 1e-4 || sl < 1e-4 || q < 1e-3 || al <= 0.003) return;
    const r2 = a + Math.PI / 2, c2 = Math.cos(r2), s2 = Math.sin(r2), c1 = Math.cos(hr), s1 = Math.sin(hr);
    g.globalAlpha = al;
    g.setTransform(
      (c1 * c2 * sw - s1 * q * s2 * sw) * GD, (s1 * c2 * sw + c1 * q * s2 * sw) * GD,
      (-c1 * s2 * sl - s1 * q * c2 * sl) * GD, (-s1 * s2 * sl + c1 * q * c2 * sl) * GD,
      x * GD, y * GD
    );
    g.drawImage(sp.c, -sp.ax, -sp.ay, sp.w, sp.h);
  }
  function blitGlow(sp, x, y, size, al) {
    if (size < 0.1 || al <= 0.003) return;
    const s = size / sp.w;
    g.globalAlpha = al;
    g.setTransform(s * GD, 0, 0, s * GD, x * GD, y * GD);
    g.drawImage(sp.c, -sp.ax, -sp.ay, sp.w, sp.h);
  }

  /* =====================================================
     FLOWER BUILDERS
     ===================================================== */
  let initP = 0;
  function newFlower(kind, layer, bx, by, hy, R, o) {
    o = o || {};
    return {
      kind: kind, layer: layer, bx: bx, by: by, hx0: bx + (o.lean || 0), hy0: hy, R: R,
      p: initP, delay: o.delay || 0, dur: o.dur || 4, sway: o.sway != null ? o.sway : (by - hy) * 0.05,
      ph: rr(0, TAU), px: 0, py: 0, pvx: 0, pvy: 0, hover: 0, agit: 0, pulse: 0, pulseV: 0,
      items: [], leaves: [], buds: [], blades: [], thorns: 0, cx: bx, cy: hy, sw: o.sw || 2.4,
      tilt: o.tilt || 1, hr0: o.hr0 || 0, off: 0, stemCol: o.stemCol || "rgb(56,104,68)",
      stemHi: o.stemHi || "rgba(150,202,126,0.65)", pollen: false, pollenT: rr(0, 2),
      pet: null, cen: null, cenSc: 0, sx: bx, sy: by, ex: bx, ey: hy, stam: null, nf: 0, fsp: null
    };
  }

  function ringItems(f, rows) {
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r], list = [];
      for (let i = 0; i < row.n; i++) {
        const a = row.a0 + (i / row.n) * TAU + rr(-row.jit, row.jit);
        list.push({ sp: row.sp, a: a, sa: Math.sin(a), q: row.q, len: row.len * rr(0.94, 1.06), wid: row.wid * rr(0.92, 1.08), lift: row.lift, delay: row.delay + rr(0, 0.05), ramp: !!row.ramp });
      }
      list.sort((u, v) => u.sa - v.sa);
      for (let i = 0; i < list.length; i++) f.items.push(list[i]);
    }
  }

  function addLeaf(f, t, side, ang, len, sp) {
    f.leaves.push({ t: t, side: side, ang: ang, sc: len / 100, sp: sp, ph: rr(0, TAU) });
  }

  function makeRose(layer, bx, by, hy, R, delay) {
    const pi = (rng() * ROSE_PAL.length) | 0, S = SP.rose[pi];
    const f = newFlower("rose", layer, bx, by, hy, R, { lean: rr(-0.07, 0.07) * (by - hy), delay: delay, dur: rr(5.6, 7), sw: 2 + R * 0.05, tilt: rr(0.88, 1.12), hr0: rr(-0.18, 0.18) });
    f.off = 0.3; f.pet = S[0]; f.thorns = 3;
    const a0 = rr(0, TAU);
    ringItems(f, [
      { n: 6, sp: S[0], len: 1.0, wid: 1.0, q: 0.52, lift: 0.0, delay: 0.0, a0: a0, jit: 0.18 },
      { n: 5, sp: S[0], len: 0.84, wid: 0.94, q: 0.64, lift: 0.07, delay: 0.1, a0: a0 + 0.5, jit: 0.22 },
      { n: 5, sp: S[1], len: 0.66, wid: 0.84, q: 0.78, lift: 0.14, delay: 0.2, a0: a0 + 1.1, jit: 0.25, ramp: true },
      { n: 4, sp: S[1], len: 0.5, wid: 0.74, q: 0.9, lift: 0.2, delay: 0.3, a0: a0 + 1.7, jit: 0.3, ramp: true },
      { n: 3, sp: S[2], len: 0.36, wid: 0.64, q: 1.0, lift: 0.25, delay: 0.38, a0: a0 + 2.3, jit: 0.3, ramp: true },
      { n: 2, sp: S[2], len: 0.22, wid: 0.5, q: 1.0, lift: 0.28, delay: 0.45, a0: a0 + 2.9, jit: 0.3, ramp: true }
    ]);
    addLeaf(f, 0.3, -1, 1.0, R * 1.05, SP.leaf[0]);
    addLeaf(f, 0.38, 1, 1.05, R * 0.95, SP.leaf[0]);
    addLeaf(f, 0.52, -1, 0.9, R * 0.8, SP.leaf[0]);
    if (rng() < 0.6) f.buds.push({ t: 0.58, side: rng() < 0.5 ? -1 : 1, len: R * 0.75, size: R * 0.45, ang: 0.7, sp: SP.bud[pi % 2] });
    return f;
  }

  function makeLily(layer, bx, by, hy, R, delay) {
    const pi = (rng() * LILY_PAL.length) | 0, S = SP.lily[pi];
    const f = newFlower("lily", layer, bx, by, hy, R, { lean: rr(-0.08, 0.08) * (by - hy), delay: delay, dur: rr(5, 6), sw: 1.8 + R * 0.04, tilt: rr(0.9, 1.15), hr0: rr(-0.4, 0.4), stemCol: "rgb(70,120,84)" });
    f.off = 0.2; f.pet = S[0]; f.pollen = true;
    const a0 = rr(0, TAU);
    ringItems(f, [
      { n: 3, sp: S[0], len: 1.0, wid: 1.0, q: 0.55, lift: 0.0, delay: 0.0, a0: a0, jit: 0.06 },
      { n: 3, sp: S[1], len: 0.92, wid: 0.96, q: 0.62, lift: 0.05, delay: 0.14, a0: a0 + Math.PI / 3, jit: 0.06 }
    ]);
    f.stam = [];
    for (let i = 0; i < 6; i++) f.stam.push({ dx: (i - 2.5) * 0.16 + rr(-0.03, 0.03), up: rr(0.5, 0.72), ph: rr(0, TAU) });
    for (let i = 0; i < 4; i++) addLeaf(f, 0.2 + i * 0.13, i % 2 ? 1 : -1, 0.75, R * 1.5, SP.leaf[1]);
    f.buds.push({ t: 0.82, side: -1, len: R * 0.9, size: R * 0.7, ang: 0.55, sp: SP.bud[2] });
    f.buds.push({ t: 0.66, side: 1, len: R * 0.8, size: R * 0.55, ang: 0.6, sp: SP.bud[2] });
    return f;
  }

  function makeTulip(layer, bx, by, hy, R, delay) {
    const pi = (rng() * TULIP_PAL.length) | 0, S = SP.tulip[pi];
    const f = newFlower("tulip", layer, bx, by, hy, R, { lean: rr(-0.05, 0.05) * (by - hy), delay: delay, dur: rr(4, 5), sw: 2.6 + R * 0.05, hr0: rr(-0.1, 0.1), stemCol: "rgb(84,138,96)" });
    f.off = 0.7; f.pet = S[0];
    const th0 = rr(-0.2, 0.2);
    for (let i = 0; i < 3; i++) {
      const th = th0 + (i * TAU) / 3, th2 = th + Math.PI / 3;
      f.items.push({ sp: S[0], s: Math.sin(th), c: Math.cos(th), ring: 0.42, len: 1.55, wid: 0.95, fan: 0.46, delay: 0.04 * i, z: Math.cos(th) * 0.8 + 0.1 });
      f.items.push({ sp: S[1], s: Math.sin(th2), c: Math.cos(th2), ring: 0.24, len: 1.42, wid: 0.88, fan: 0.22, delay: 0.12 + 0.04 * i, z: Math.cos(th2) * 0.8 });
    }
    f.items.sort((a, b) => a.z - b.z);
    const col = "rgb(86,142,98)";
    f.blades.push({ ox: -R * 0.35, dir: -1, len: (by - hy) * 0.62, w: R * 0.3, col: col });
    f.blades.push({ ox: R * 0.3, dir: 1, len: (by - hy) * 0.55, w: R * 0.28, col: col });
    f.blades.push({ ox: 0, dir: rng() < 0.5 ? -1 : 1, len: (by - hy) * 0.4, w: R * 0.22, col: "rgb(104,158,112)" });
    return f;
  }

  function makeDaisy(layer, bx, by, hy, R, delay) {
    const pi = (rng() * DAISY_PAL.length) | 0;
    const f = newFlower("daisy", layer, bx, by, hy, R, { lean: rr(-0.1, 0.1) * (by - hy), delay: delay, dur: rr(2.6, 3.4), sw: 1.4 + R * 0.04, hr0: rr(-0.3, 0.3), stemCol: "rgb(70,118,86)" });
    f.pet = SP.daisy[pi][0]; f.cen = SP.cDaisy; f.cenSc = (R * 0.34) / 16;
    ringItems(f, [{ n: 11, sp: SP.daisy[pi][0], len: 1.0, wid: 1.0, q: rr(0.55, 0.9), lift: 0, delay: 0, a0: rr(0, TAU), jit: 0.05 }]);
    addLeaf(f, 0.18, -1, 0.9, R * 1.4, SP.leaf[2]);
    addLeaf(f, 0.3, 1, 0.8, R * 1.2, SP.leaf[2]);
    return f;
  }

  function makeFmn(layer, bx, by, hy, R, delay) {
    const pi = (rng() * FMN_PAL.length) | 0;
    const f = newFlower("fmn", layer, bx, by, hy, R, { lean: rr(-0.1, 0.1) * (by - hy), delay: delay, dur: rr(2.2, 3), sw: 1.2 + R * 0.05, hr0: rr(-0.3, 0.3), stemCol: "rgb(76,124,96)" });
    f.pet = SP.fmn[pi][0]; f.cen = SP.cFmn; f.cenSc = (R * 0.4) / 12;
    ringItems(f, [{ n: 5, sp: SP.fmn[pi][0], len: 0.95, wid: 0.95, q: rr(0.6, 0.95), lift: 0, delay: 0, a0: rr(0, TAU), jit: 0.08 }]);
    addLeaf(f, 0.25, -1, 0.9, R * 2.2, SP.leaf[2]);
    return f;
  }

  function makeLav(layer, bx, by, hy, R, delay) {
    const f = newFlower("lav", layer, bx, by, hy, R, { lean: rr(-0.07, 0.07) * (by - hy), delay: delay, dur: rr(3, 4), sw: 1.5 + R * 0.04, stemCol: "rgb(84,120,110)" });
    f.nf = mobile ? 11 : 15; f.fsp = SP.floret[(rng() * FLORET_PAL.length) | 0][0]; f.pet = f.fsp;
    const col = "rgb(92,130,116)";
    for (let i = 0; i < 4; i++) f.blades.push({ ox: (i - 1.5) * R * 0.6, dir: i < 2 ? -1 : 1, len: (by - hy) * rr(0.3, 0.5), w: R * 0.22, col: col });
    return f;
  }

  function makeBlossom(R, delay, bud) {
    const pi = (rng() * CHERRY_PAL.length) | 0;
    const f = newFlower("blossom", 3, 0, 0, 0, R, { delay: delay, dur: rr(3, 4), tilt: 1, hr0: rr(-0.8, 0.8) });
    f.pet = SP.cherry[pi][0]; f.cen = SP.cCherry; f.cenSc = (R * 0.9) / 30; f.bud = !!bud; f.budSp = SP.bud[4];
    f.cq = rr(0.55, 0.95);
    ringItems(f, [{ n: 5, sp: SP.cherry[pi][0], len: 1.0, wid: 1.0, q: f.cq, lift: 0, delay: 0, a0: rr(0, TAU), jit: 0.1 }]);
    return f;
  }

  function make(kind, layer, x, by, hy, R, delay) {
    switch (kind) {
      case "rose": return makeRose(layer, x, by, hy, R, delay);
      case "lily": return makeLily(layer, x, by, hy, R, delay);
      case "tulip": return makeTulip(layer, x, by, hy, R, delay);
      case "daisy": return makeDaisy(layer, x, by, hy, R, delay);
      case "fmn": return makeFmn(layer, x, by, hy, R, delay);
      default: return makeLav(layer, x, by, hy, R, delay);
    }
  }

  /* =====================================================
     LAYOUT (resize par ek baar)
     ===================================================== */
  function hillAt(l, x) {
    const n = x / W;
    if (l === 0) return H * (0.6 + 0.035 * Math.sin(n * 5.2 + 0.6) + 0.018 * Math.sin(n * 11 + 2));
    if (l === 1) return H * (0.745 + 0.03 * Math.sin(n * 4.1 + 2.1) + 0.014 * Math.sin(n * 9.7 + 0.3));
    return H * (0.885 + 0.022 * Math.sin(n * 3.4 + 4.0) + 0.012 * Math.sin(n * 8.1 + 1));
  }
  const delayAt = (x, off) => 300 + (x / W) * 2800 + rr(0, 1300) + off;

  function makeBranch(side) {
    const sx = side < 0 ? -W * 0.04 : W * 1.04, sy = H * rr(0.0, 0.08);
    const ex = side < 0 ? W * rr(0.3, 0.42) : W * rr(0.58, 0.7), ey = H * rr(0.2, 0.28);
    const c1x = side < 0 ? W * 0.08 : W * 0.92, c1y = -H * 0.03;
    const c2x = lerp(sx, ex, 0.7), c2y = H * rr(0.02, 0.1);
    const N = 26, pts = [];
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), iu = 1 - u;
      pts.push({
        x: iu * iu * iu * sx + 3 * iu * iu * u * c1x + 3 * iu * u * u * c2x + u * u * u * ex,
        y: iu * iu * iu * sy + 3 * iu * iu * u * c1y + 3 * iu * u * u * c2y + u * u * u * ey, u: u, cx: 0, cy: 0
      });
    }
    const b = { sx: sx, paths: [{ pts: pts, w0: Math.max(5, H * 0.013) }], blossoms: [], leaves: [] };
    const twU = [0.3, 0.52, 0.74];
    for (let ti = 0; ti < twU.length; ti++) {
      const i0 = Math.round(twU[ti] * (N - 1)), o = pts[i0];
      const dirA = (side < 0 ? 0.9 : Math.PI - 0.9) + rr(-0.35, 0.35);
      const len = Math.min(H * 0.22, W * (mobile ? 0.2 : 0.1)) * rr(0.8, 1.15);
      const tp = [];
      for (let s = 0; s <= 7; s++) {
        const k2 = s / 7;
        tp.push({ x: o.x + Math.cos(dirA) * len * k2, y: o.y + Math.sin(dirA) * len * k2 + len * 0.3 * k2 * k2, u: Math.min(1, o.u + k2 * 0.25), cx: 0, cy: 0 });
      }
      b.paths.push({ pts: tp, w0: Math.max(2.5, H * 0.006) });
    }
    const addB = (pi, i, bud) => {
      const R = U * K * rr(0.016, 0.026) * (bud ? 0.5 : 1);
      const fl = makeBlossom(R, 1200 + pts[Math.min(i, N - 1)].u * 2400 + rr(0, 900), bud);
      fl.p = initP;
      b.blossoms.push({ pi: pi, i: i, ox: rr(-8, 8), oy: rr(-4, 12), f: fl });
    };
    const step = mobile ? 3 : 2;
    for (let i = 6; i < N; i += step) addB(0, i, false);
    for (let pi = 1; pi < b.paths.length; pi++) {
      const n2 = b.paths[pi].pts.length;
      for (let i = 3; i < n2; i += mobile ? 2 : 1) addB(pi, i, i === n2 - 1);
    }
    for (let i = 5; i < N; i += 4) b.leaves.push({ pi: 0, i: i, rot: rr(-1.2, 1.2), len: rr(18, 28) * K });
    return b;
  }

  function layout() {
    rng = seeded(20270101);
    U = clamp(Math.min(W * 1.15, H), 420, 900);
    K = mobile ? 1.3 : 1;
    const n = Math.ceil(W / HS) + 2;
    hillPts = [0, 1, 2].map((l) => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = hillAt(l, i * HS); return a; });
    hillTop = hillPts.map((a) => Math.min.apply(null, a));
    initP = bloomStarted && lastT > bloomT0 + 9000 ? 1 : 0;
    flowers = [[], [], []];

    // far
    const nFar = mobile ? 6 : 11, farKinds = ["tulip", "daisy", "rose", "lav", "fmn", "daisy", "lily"];
    for (let i = 0; i < nFar; i++) {
      const x = ((i + rr(0.15, 0.85)) / nFar) * W, by = hillAt(0, x) + rr(0, 8), kind = farKinds[i % farKinds.length];
      const hy = by - H * rr(0.07, 0.15), R = U * K * 0.5 * (kind === "rose" ? 0.05 : kind === "tulip" ? 0.038 : kind === "lily" ? 0.055 : 0.02);
      flowers[0].push(make(kind, 0, x, by, hy, Math.max(R, 5), delayAt(x, 700)));
    }
    // mid tall
    const nTall = clamp(Math.round(W / (mobile ? 70 : 140)), 5, 12);
    const seq = ["rose", "lily", "tulip", "rose", "tulip", "lily", "rose", "tulip", "rose", "lily", "tulip", "rose"];
    for (let i = 0; i < nTall; i++) {
      const kind = seq[i % seq.length], x = ((i + 0.5 + rr(-0.26, 0.26)) / nTall) * W, by = hillAt(1, x) + rr(2, 18);
      let len, R;
      if (kind === "rose") { len = H * rr(0.2, 0.31); R = U * K * rr(0.046, 0.06); }
      else if (kind === "tulip") { len = H * rr(0.24, 0.36); R = U * K * rr(0.034, 0.042); }
      else { len = H * rr(0.26, 0.38); R = U * K * rr(0.05, 0.062); }
      flowers[1].push(make(kind, 1, x, by, Math.max(by - len, H * 0.3), R, delayAt(x, 0)));
    }
    // mid wild
    const nWild = mobile ? 7 : 15, wk = ["daisy", "fmn", "lav", "daisy", "fmn", "lav", "daisy"];
    for (let i = 0; i < nWild; i++) {
      const kind = wk[i % wk.length], x = ((i + rr(0.1, 0.9)) / nWild) * W, by = hillAt(1, x) + rr(6, 24);
      let len = H * rr(0.09, 0.2), R;
      if (kind === "daisy") R = U * K * rr(0.017, 0.024);
      else if (kind === "fmn") R = U * K * rr(0.011, 0.015);
      else { R = U * K * rr(0.011, 0.014); len = H * rr(0.15, 0.25); }
      flowers[1].push(make(kind, 1, x, by, by - len, R, delayAt(x, 300)));
    }
    // foreground
    const FG = mobile
      ? [["rose", 0.1, 0.7, 0.085], ["lily", 0.9, 0.66, 0.07], ["lav", 0.77, 0.74, 0.016], ["daisy", 0.32, 0.86, 0.03], ["fmn", 0.58, 0.9, 0.022]]
      : [["rose", 0.07, 0.66, 0.1], ["lily", 0.93, 0.6, 0.085], ["tulip", 0.18, 0.74, 0.056], ["lav", 0.84, 0.7, 0.017], ["lav", 0.28, 0.8, 0.015], ["daisy", 0.74, 0.84, 0.032], ["daisy", 0.42, 0.88, 0.03], ["fmn", 0.6, 0.9, 0.022]];
    for (let i = 0; i < FG.length; i++) {
      const e = FG[i], x = e[1] * W, f = make(e[0], 2, x, H * 1.04, H * e[2], U * K * e[3], delayAt(x, 400));
      f.sway = (f.by - f.hy0) * 0.055;
      flowers[2].push(f);
    }
    flowers.forEach((arr) => arr.sort((a, b) => a.by - b.by));

    // grass
    blades = [[], []];
    const nb = [mobile ? 40 : 90, mobile ? 40 : 80];
    for (let l = 0; l < 2; l++) {
      for (let i = 0; i < nb[l]; i++) {
        const x = ((i + rr(0, 1)) / nb[l]) * W;
        blades[l].push({ x: x, by: (l === 0 ? hillAt(1, x) + 10 : hillAt(2, x) + 12), h: H * (l === 0 ? rr(0.03, 0.065) : rr(0.05, 0.12)), w: rr(1.4, 3.2), lean: rr(-8, 8), c: (rng() * 3) | 0 });
      }
    }
    // canopy (door ke cherry trees)
    canopy = [];
    const nc = mobile ? 4 : 8;
    for (let i = 0; i < nc; i++) { const x = ((i + rr(0.2, 0.8)) / nc) * W; canopy.push({ x: x, y: hillAt(0, x) - H * rr(0.02, 0.07), r: H * rr(0.07, 0.13), ph: rr(0, TAU) }); }
    // light rays
    rays = [];
    for (let i = 0; i < (mobile ? 3 : 5); i++) { const x0 = rr(0.05, 0.95) * W; rays.push({ x0: x0, w0: rr(14, 40), w1: rr(90, 200), shear: (x0 - W * 0.7) * 0.18 + rr(-40, 40), ph: rr(0, TAU), sp: rr(0.6, 1.4) }); }
    // bokeh
    bokeh = [];
    for (let i = 0; i < (mobile ? 4 : 7); i++) bokeh.push({ x: rr(0, W), y: rr(0.2, 0.9) * H, r: rr(26, 70), vx: rr(-5, 5), vy: rr(-4, -1), ph: rr(0, TAU), gi: i % 3 === 1 ? 2 : 0 });
    // fireflies
    ff = [];
    for (let i = 0; i < (mobile ? 10 : 20); i++) ff.push({ hx: rr(0.05, 0.95) * W, hy: rr(0.42, 0.95) * H, ax: rr(18, 60), ay: rr(10, 34), sx: rr(0.0003, 0.0008), sy: rr(0.0004, 0.001), ph: rr(0, TAU), ph2: rr(0, TAU), size: rr(16, 30), tw: rr(0.001, 0.003), ox: 0, oy: 0 });
    // drifting petals
    dp = [];
    const dsp = [SP.cherry[0][0], SP.cherry[1][0], SP.rose[0][0], SP.rose[1][0]];
    for (let i = 0; i < (mobile ? 7 : 14); i++) dp.push({ x: rr(0, W), y: rr(-0.1, 1) * H, vx: rr(4, 14), vy: rr(14, 30), rot: rr(0, TAU), vr: rr(-1.2, 1.2), fl: rr(0, TAU), fv: rr(1, 3), sz: rr(7, 13) * K, sp: dsp[i % 4] });
    // foreground dark leaves (frame)
    fgLeaves = [];
    const nl = mobile ? 2 : 4;
    for (let i = 0; i < nl; i++) {
      const left = i % 2 === 0;
      fgLeaves.push({ x: left ? -W * 0.01 + i * W * 0.02 : W * 1.01 - i * W * 0.02, y: H * 1.02, rot: (left ? 1 : -1) * rr(0.3, 0.75), len: H * rr(0.22, 0.36), ph: rr(0, TAU) });
    }
    // cherry branches
    branches = [makeBranch(-1), makeBranch(1)];
    if (mobile) branches.pop();
    parts = []; motes = []; fall = [];
    setupAurora();
  }

  /* =====================================================
     UPDATE + DRAW: flowers
     ===================================================== */
  function windAt(x, t) { return gw + 0.5 * Math.sin(t * 0.0009 + x * 0.0055) + 0.22 * Math.sin(t * 0.0021 + x * 0.013 + 2); }

  function stemPt(f, u) {
    const iu = 1 - u;
    P.x = iu * iu * f.bx + 2 * iu * u * f.sx + u * u * f.ex;
    P.y = iu * iu * f.by + 2 * iu * u * f.sy + u * u * f.ey;
    P.tx = 2 * iu * (f.sx - f.bx) + 2 * u * (f.ex - f.sx);
    P.ty = 2 * iu * (f.sy - f.by) + 2 * u * (f.ey - f.sy);
  }

  function updateFlower(f, t, dt) {
    const want = bloomStarted && t >= bloomT0 + f.delay;
    f.p = want ? Math.min(1, f.p + dt / f.dur) : Math.max(0, f.p - dt / 1.8);
    let tx = 0, ty = 0, near = 0;
    if (ptr.active) {
      const dx = f.cx - ptr.x, dy = f.cy - ptr.y, d = Math.hypot(dx, dy), r = f.R * 2.4 + 46;
      if (d < r && d > 0.01) { near = 1 - d / r; tx = (dx / d) * near * f.R * 0.55; ty = (dy / d) * near * f.R * 0.12; }
    }
    f.hover += (near - f.hover) * Math.min(1, dt * 8);
    f.agit = Math.max(f.agit - dt * 1.1, near);
    f.pvx += ((tx - f.px) * 90 - f.pvx * 9) * dt; f.px += f.pvx * dt;
    f.pvy += ((ty - f.py) * 90 - f.pvy * 9) * dt; f.py += f.pvy * dt;
    f.pulseV += ((0 - f.pulse) * 120 - f.pulseV * 8) * dt; f.pulse += f.pulseV * dt;
  }

  function drawFaceItems(f, cx, cy, hr, p, t, scale) {
    const k = (f.R / 100) * scale, sh = Math.sin(hr), ch = Math.cos(hr), n = f.items.length;
    for (let i = 0; i < n; i++) {
      const it = f.items[i], pp = ease(clamp01((p - it.delay) / 0.5));
      if (pp <= 0.001 && it.ramp) continue;
      const dx = Math.cos(it.a) * pp, dy = Math.sin(it.a) * pp - (1 - pp);
      let ang = Math.atan2(dy, dx) + Math.sin(t * 0.0008 + f.ph + i) * 0.012;
      if (f.agit > 0.01) ang += Math.sin(t * 0.011 + i * 1.7) * 0.1 * f.agit;
      const q = lerp(1, clamp(it.q * f.tilt, 0.3, 1), pp), off = it.lift * f.R * pp * scale;
      blitFace(it.sp, cx + sh * off, cy - ch * off, hr, q, ang, k * it.wid * lerp(0.6, 1, pp), k * it.len * lerp(0.45, 1, pp), it.ramp ? clamp01(pp * 1.8) : 1);
    }
    if (f.cen) {
      const cp = ease(clamp01((p - 0.35) / 0.4));
      if (cp > 0.01) blitFace(f.cen, cx, cy, hr, clamp(f.cq || 0.8, 0.5, 1) * (f.kind === "blossom" ? 1 : 0.9), -Math.PI / 2, f.cenSc * scale * cp, f.cenSc * scale * cp, cp);
    }
  }

  function drawStamens(f, cx, cy, hr, p, t) {
    if (p < 0.55) return;
    const s = ease(clamp01((p - 0.55) / 0.4)), R = f.R, c = Math.cos(hr), sn = Math.sin(hr);
    base();
    g.lineCap = "round";
    for (let i = 0; i < f.stam.length; i++) {
      const m = f.stam[i];
      const dx = m.dx * R * s + Math.sin(t * 0.0013 + m.ph) * R * 0.02, up = m.up * R * s;
      const ex = cx + dx * c + up * sn, ey = cy + dx * sn - up * c;
      const qx = cx + dx * 0.4 * c + up * 0.55 * sn, qy = cy + dx * 0.4 * sn - up * 0.55 * c;
      g.strokeStyle = "rgba(244,236,206,0.92)"; g.lineWidth = 1;
      g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(qx, qy, ex, ey); g.stroke();
      g.save();
      g.translate(ex, ey); g.rotate(hr + dx * 0.02 + 1.2);
      g.fillStyle = "rgb(186,92,44)"; g.beginPath(); g.ellipse(0, 0, R * 0.075, R * 0.03, 0, 0, TAU); g.fill();
      g.restore();
    }
    g.globalCompositeOperation = "lighter";
    blitGlow(SP.glow[0], cx + Math.sin(hr) * R * 0.35, cy - Math.cos(hr) * R * 0.35, R * 0.9, 0.22 * s * (0.8 + 0.2 * Math.sin(t * 0.002 + f.ph)));
    base();
  }

  function drawCup(f, hx, hy, hr, p, t) {
    const R = f.R, k = R / 100, c = Math.cos(hr), s = Math.sin(hr);
    for (let i = 0; i < f.items.length; i++) {
      const it = f.items[i], pp = ease(clamp01((p - it.delay) / 0.6));
      const fan = it.fan * pp + (f.agit > 0.01 ? Math.sin(t * 0.011 + i * 1.7) * 0.05 * f.agit : 0) + Math.sin(t * 0.0009 + f.ph + i) * 0.015;
      const offX = it.s * it.ring * R * (0.35 + 0.65 * pp);
      const x = hx + offX * c, y = hy + offX * s;
      blitUp(it.sp, x, y, hr + it.s * fan, k * it.wid * lerp(0.72, 1, pp), k * it.len * lerp(0.78, 1, pp) * (1 - 0.14 * Math.max(0, it.c) * pp), 1);
    }
  }

  function drawLav(f, hr, p, t, wind) {
    const R = f.R, sc = (R * 0.95) / 20;
    for (let j = 0; j < f.nf; j++) {
      const u = 0.56 + 0.44 * (j / (f.nf - 1)), bj = ease(clamp01((p - (j / f.nf) * 0.6) / 0.4));
      if (bj <= 0.01) continue;
      stemPt(f, u);
      const rot = Math.atan2(P.tx, -P.ty), sz = sc * (1 - 0.35 * (j / f.nf)) * bj, wob = Math.sin(t * 0.0012 + j) * 0.05;
      const sp2 = 1.6 + (j % 3) * 0.6;
      blitUp(f.fsp, P.x - sp2, P.y, rot - 0.8 + wob, sz * 0.85, sz, 1);
      blitUp(f.fsp, P.x + sp2, P.y - 1.5 - (j % 2) * 2, rot + 0.75 - wob, sz * 0.85, sz, 1);
    }
    stemPt(f, 1);
    blitUp(f.fsp, P.x, P.y, Math.atan2(P.tx, -P.ty), sc * 0.65 * ease(clamp01(p * 1.5)), sc * 0.65 * ease(clamp01(p * 1.5)), 1);
    stemPt(f, 0.8);
    f.cx = P.x; f.cy = P.y;
  }

  function drawBlade(x0, y0, x1, y1, cx, cy, w, col) {
    g.beginPath();
    g.moveTo(x0 - w, y0);
    g.quadraticCurveTo(cx - w * 0.55, cy, x1, y1);
    g.quadraticCurveTo(cx + w * 0.55, cy, x0 + w, y0);
    g.closePath();
    g.fillStyle = col; g.fill();
    g.strokeStyle = "rgba(190,230,160,0.28)"; g.lineWidth = 0.8;
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
  }

  function drawFlower(f, t, dt) {
    updateFlower(f, t, dt);
    const R = f.R, k = R / 100, wind = windAt(f.bx, t), p = f.p;
    const hx = f.hx0 + wind * f.sway + f.px;
    const hy = f.hy0 + Math.abs(wind) * f.sway * 0.14 + f.py;
    f.sx = f.bx + (hx - f.bx) * 0.22; f.sy = f.by + (hy - f.by) * 0.62; f.ex = hx; f.ey = hy;
    let tx = hx - f.sx, ty = hy - f.sy;
    const hr = Math.atan2(tx, -ty) * 0.55 + f.hr0 + wind * 0.05;
    const pulseS = 1 + 0.07 * f.pulse;
    const cx = hx + Math.sin(hr) * R * f.off, cy = hy - Math.cos(hr) * R * f.off;
    f.cx = cx; f.cy = cy;

    base();
    // blades (tulip / lavender)
    for (let i = 0; i < f.blades.length; i++) {
      const b = f.blades[i], x0 = f.bx + b.ox, y0 = f.by;
      const sw = wind * b.len * 0.06 + Math.sin(t * 0.0011 + i + f.ph) * 2;
      drawBlade(x0, y0, x0 + b.dir * b.len * 0.5 + sw, y0 - b.len * 0.62, x0 + b.dir * b.len * 0.12, y0 - b.len * 0.85, b.w, b.col);
    }
    // stem
    g.lineCap = "round";
    g.strokeStyle = f.stemCol; g.lineWidth = f.sw;
    g.beginPath(); g.moveTo(f.bx, f.by); g.quadraticCurveTo(f.sx, f.sy, hx, hy); g.stroke();
    g.strokeStyle = f.stemHi; g.lineWidth = f.sw * 0.36;
    g.beginPath(); g.moveTo(f.bx - f.sw * 0.18, f.by); g.quadraticCurveTo(f.sx - f.sw * 0.18, f.sy, hx - f.sw * 0.18, hy); g.stroke();
    // thorns
    if (f.thorns) {
      g.fillStyle = "rgba(150,76,84,0.9)";
      for (let i = 0; i < f.thorns; i++) {
        stemPt(f, 0.16 + i * 0.13);
        const l = Math.hypot(P.tx, P.ty) || 1, nx = (-P.ty / l) * (i % 2 ? 1 : -1), ny = (P.tx / l) * (i % 2 ? 1 : -1);
        g.beginPath(); g.moveTo(P.x + (P.tx / l) * 1.6, P.y + (P.ty / l) * 1.6); g.lineTo(P.x - (P.tx / l) * 1.6, P.y - (P.ty / l) * 1.6);
        g.lineTo(P.x + nx * 5 + (P.tx / l) * 2, P.y + ny * 5 + (P.ty / l) * 2); g.closePath(); g.fill();
      }
    }
    // side buds on little shoots
    for (let i = 0; i < f.buds.length; i++) {
      const b = f.buds[i];
      stemPt(f, b.t);
      const rr0 = Math.atan2(P.tx, -P.ty) + b.side * b.ang, ex = P.x + Math.sin(rr0) * b.len, ey = P.y - Math.cos(rr0) * b.len;
      base();
      g.strokeStyle = f.stemCol; g.lineWidth = f.sw * 0.6;
      g.beginPath(); g.moveTo(P.x, P.y); g.lineTo(ex, ey); g.stroke();
      const sc = (b.size / 100) * (0.85 + 0.15 * p);
      blitUp(b.sp, ex, ey, rr0, sc, sc, 1);
      base();
    }
    // leaves
    for (let i = 0; i < f.leaves.length; i++) {
      const lf = f.leaves[i], grow = 0.6 + 0.4 * clamp01(p * 2.2);
      stemPt(f, lf.t);
      const rot = Math.atan2(P.tx, -P.ty) + lf.side * lf.ang * (0.8 + 0.2 * grow) + Math.sin(t * 0.0013 + lf.ph) * 0.05 * (0.4 + wind);
      blitUp(lf.sp, P.x, P.y, rot, lf.sc * grow, lf.sc * grow, 1);
    }

    // head
    switch (f.kind) {
      case "rose": {
        drawFaceItems(f, cx, cy, hr, p, t, pulseS);
        for (let s = 0; s < 3; s++) blitUp(SP.leaf[0], hx, hy, hr + Math.PI + (s - 1) * lerp(0.5, 1.1, p), (R * 0.36) / 100, (R * 0.36) / 100, 1);
        break;
      }
      case "lily":
        drawFaceItems(f, cx, cy, hr, p, t, pulseS);
        drawStamens(f, cx, cy, hr, p, t);
        break;
      case "tulip":
        drawCup(f, hx, hy, hr, p, t);
        break;
      case "lav":
        drawLav(f, hr, p, t, wind);
        break;
      default:
        drawFaceItems(f, cx, cy, hr, p, t, pulseS);
    }
    base();

    // hover glow
    if (f.hover > 0.03 && !lowQ) {
      g.globalCompositeOperation = "lighter";
      blitGlow(SP.glow[0], f.cx, f.cy, R * 3.4, 0.3 * f.hover);
      base();
    }
    // pollen
    if (f.pollen && p > 0.85) {
      f.pollenT -= dt;
      if (f.pollenT <= 0 && motes.length < (mobile ? 30 : 56)) {
        f.pollenT = rr(0.7, 1.8);
        motes.push({ x: cx + rr(-0.3, 0.3) * R, y: cy - R * 0.4, vx: rr(2, 8), vy: -rr(5, 12), life: 0, max: rr(3, 5.5), sz: rr(5, 10) });
      }
    }
  }

  /* ---------- cherry branches ---------- */
  function drawBranch(b, t, dt) {
    const wind = windAt(b.sx, t), amp = H * 0.014;
    for (let a = 0; a < b.paths.length; a++) {
      const pts = b.paths[a].pts;
      for (let i = 0; i < pts.length; i++) { const q = pts[i], s = wind * amp * Math.pow(q.u, 1.5); q.cx = q.x + s; q.cy = q.y + Math.abs(s) * 0.15; }
    }
    base();
    g.lineCap = "round";
    for (let a = 0; a < b.paths.length; a++) {
      const path = b.paths[a], pts = path.pts, n = pts.length;
      for (let i = 1; i < n; i++) {
        const w = path.w0 * Math.pow(1 - i / n, 0.9) + 0.9;
        g.strokeStyle = "rgb(70,46,58)"; g.lineWidth = w;
        g.beginPath(); g.moveTo(pts[i - 1].cx, pts[i - 1].cy); g.lineTo(pts[i].cx, pts[i].cy); g.stroke();
        g.strokeStyle = "rgba(150,106,104,0.55)"; g.lineWidth = w * 0.35;
        g.beginPath(); g.moveTo(pts[i - 1].cx - w * 0.2, pts[i - 1].cy - w * 0.2); g.lineTo(pts[i].cx - w * 0.2, pts[i].cy - w * 0.2); g.stroke();
      }
    }
    for (let i = 0; i < b.leaves.length; i++) {
      const l = b.leaves[i], q = b.paths[l.pi].pts[l.i], sc = l.len / 100;
      blitUp(SP.leaf[0], q.cx, q.cy, l.rot + Math.sin(t * 0.0012 + i) * 0.06, sc, sc, 0.95);
    }
    for (let i = 0; i < b.blossoms.length; i++) {
      const e = b.blossoms[i], q = b.paths[e.pi].pts[e.i], f = e.f;
      updateFlower(f, t, dt);
      const x = q.cx + e.ox + f.px, y = q.cy + e.oy + f.py;
      f.cx = x; f.cy = y;
      if (f.bud) { const sc = (f.R * 2.2) / 100; blitUp(f.budSp, x, y, f.hr0, sc, sc, 1); continue; }
      drawFaceItems(f, x, y, f.hr0 + Math.sin(t * 0.0009 + f.ph) * 0.05, f.p, t, 1 + 0.07 * f.pulse);
    }
    base();
  }

  /* ---------- grass ---------- */
  function drawGrass(l, t, m) {
    base();
    const cols = [rgba(m.grassD, 1), rgba(mixc(m.grassD, m.grassL, 0.35), 1), rgba(mixc(m.grassD, m.grassL, 0.72), 0.95)];
    const arr = blades[l];
    for (let c = 0; c < 3; c++) {
      g.beginPath();
      for (let i = 0; i < arr.length; i++) {
        const b = arr[i];
        if (b.c !== c) continue;
        let push = 0;
        if (ptr.active && Math.abs(b.x - ptr.x) < 70 && ptr.y > b.by - b.h * 1.4) push = Math.sign(b.x - ptr.x) * (1 - Math.abs(b.x - ptr.x) / 70) * b.h * 0.35;
        const tipx = b.x + b.lean + windAt(b.x, t) * b.h * 0.22 + push, cxm = b.x + (tipx - b.x) * 0.25;
        g.moveTo(b.x - b.w, b.by);
        g.quadraticCurveTo(cxm, b.by - b.h * 0.6, tipx, b.by - b.h);
        g.quadraticCurveTo(cxm + b.w * 0.7, b.by - b.h * 0.55, b.x + b.w, b.by);
      }
      g.fillStyle = cols[c];
      g.fill();
    }
  }

  /* =====================================================
     NORTHERN LIGHTS (low-res canvas pe bante hain, phir smooth upscale = naram glow)
     ===================================================== */
  let au = null, actx = null, auW = 0, auH = 0;
  const AU_DIV = mobile ? 4 : 3, AU_FRAC = 0.62;
  function setupAurora() {
    au = document.createElement("canvas");
    au.width = Math.max(8, Math.ceil(W / AU_DIV)); au.height = Math.max(8, Math.ceil((H * AU_FRAC) / AU_DIV));
    actx = au.getContext("2d"); auW = au.width; auH = au.height;
  }

  function drawAurora(m, t) {
    if (!actx || m.auA < 0.03) return;
    const w = auW, h = auH, ts = t * 0.001, nR = lowQ || mobile ? 2 : 3, step = 5, n = Math.ceil(w / step) + 1;
    actx.setTransform(1, 0, 0, 1, 0, 0);
    actx.globalCompositeOperation = "source-over";
    actx.clearRect(0, 0, w, h);
    actx.globalCompositeOperation = "lighter";
    for (let r = 0; r < nR; r++) {
      const baseY = h * (0.5 + r * 0.14), amp = h * (0.15 - r * 0.02), sp = 0.22 + r * 0.07, ph = r * 2.3;
      const ys = [], tk = [];
      for (let i = 0; i < n; i++) {
        const x = i * step * (AU_DIV / 3);
        ys.push(baseY + amp * (Math.sin(x * 0.012 + ts * sp + ph) * 0.62 + Math.sin(x * 0.027 - ts * sp * 1.35 + ph * 1.7) * 0.3 + Math.sin(x * 0.005 + ts * sp * 0.5 + r) * 0.55));
        tk.push(h * (0.34 + 0.06 * r) * (0.72 + 0.28 * Math.sin(x * 0.02 + ts * 0.55 + r * 1.9)));
      }
      const LAY = 7;
      for (let k = 0; k < LAY; k++) {                           // neeche se upar: c0 -> c1 -> c2, dheere fade
        const a0 = k / LAY, a1 = (k + 1) / LAY, f = (k + 0.5) / LAY;
        const col = f < 0.5 ? mix3(m.au0, m.au1, f * 2) : mix3(m.au1, m.au2, (f - 0.5) * 2);
        const al = m.auA * (0.5 * Math.pow(1 - f, 1.5) + 0.03) * (r === 0 ? 1 : 0.8);
        actx.fillStyle = "rgba(" + (col[0] | 0) + "," + (col[1] | 0) + "," + (col[2] | 0) + "," + al.toFixed(3) + ")";
        actx.beginPath();
        for (let i = 0; i < n; i++) { const x = i * step, y = ys[i] - tk[i] * a1; if (i === 0) actx.moveTo(x, y); else actx.lineTo(x, y); }
        for (let i = n - 1; i >= 0; i--) actx.lineTo(i * step, ys[i] - tk[i] * a0);
        actx.closePath(); actx.fill();
      }
      // khadi kirnein (curtain streaks)
      actx.lineWidth = 1.6;
      for (let i = 1; i < n - 1; i += 2) {
        const x = i * step, sh = 0.5 + 0.5 * Math.sin(x * 0.09 + ts * 1.7 + r * 3 + Math.sin(ts * 0.5 + i) * 0.7);
        const ray = tk[i] * (0.65 + 0.7 * sh), al = m.auA * (0.03 + 0.1 * sh * sh);
        const grd = actx.createLinearGradient(0, ys[i], 0, ys[i] - ray);
        grd.addColorStop(0, "rgba(" + (m.au0[0] | 0) + "," + (m.au0[1] | 0) + "," + (m.au0[2] | 0) + "," + al.toFixed(3) + ")");
        grd.addColorStop(1, "rgba(" + (m.au2[0] | 0) + "," + (m.au2[1] | 0) + "," + (m.au2[2] | 0) + ",0)");
        actx.strokeStyle = grd;
        actx.beginPath(); actx.moveTo(x, ys[i]); actx.lineTo(x + Math.sin(ts * 0.8 + i * 0.3) * 3, ys[i] - ray); actx.stroke();
      }
    }
    // main canvas par: smooth upscale (glow) + halka bloom pass
    base();
    g.imageSmoothingEnabled = true;
    g.globalCompositeOperation = "lighter";
    const fadeIn = clamp01((t - bloomT0 + 900) / 2600);        // garden ke saath dheere jaagti hain
    g.globalAlpha = 0.85 * fadeIn;
    g.drawImage(au, 0, 0, W, H * AU_FRAC);
    g.globalAlpha = 0.32 * fadeIn;
    g.drawImage(au, -W * 0.03, -H * 0.04, W * 1.06, H * AU_FRAC * 1.1);
    base();
  }
  const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

  /* =====================================================
     ENVIRONMENT
     ===================================================== */
  function drawSky(m) {
    base();
    const g1 = g.createLinearGradient(0, H * 0.42, 0, H * 0.8);
    g1.addColorStop(0, rgba(m.fog, 0)); g1.addColorStop(1, rgba(m.fog, m.haze));
    g.fillStyle = g1; g.fillRect(0, H * 0.42, W, H * 0.4);
    const sx = W * m.sx, sy = H * m.sy, sr = H * m.sr;
    g.globalCompositeOperation = "lighter";
    let gr = g.createRadialGradient(sx, sy, 0, sx, sy, sr * 5.5);
    gr.addColorStop(0, rgba(m.sun, 0.34)); gr.addColorStop(0.35, rgba(m.sun, 0.1)); gr.addColorStop(1, rgba(m.sun, 0));
    g.fillStyle = gr; g.fillRect(sx - sr * 5.5, sy - sr * 5.5, sr * 11, sr * 11);
    gr = g.createRadialGradient(sx, sy, 0, sx, sy, sr);
    gr.addColorStop(0, rgba(mixc(m.sun, [255, 255, 255], 0.6), 0.95)); gr.addColorStop(0.82, rgba(m.sun, 0.8)); gr.addColorStop(1, rgba(m.sun, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill();
    base();
  }

  function drawCanopy(m, t) {
    base();
    for (let i = 0; i < canopy.length; i++) {
      const c = canopy[i], x = c.x + Math.sin(t * 0.0002 + c.ph) * 4;
      let gr = g.createRadialGradient(x, c.y, 0, x, c.y, c.r);
      gr.addColorStop(0, rgba(m.tree, 0.55)); gr.addColorStop(0.6, rgba(m.tree, 0.22)); gr.addColorStop(1, rgba(m.tree, 0));
      g.fillStyle = gr; g.fillRect(x - c.r, c.y - c.r, c.r * 2, c.r * 2);
      gr = g.createRadialGradient(x - c.r * 0.3, c.y - c.r * 0.3, 0, x - c.r * 0.3, c.y - c.r * 0.3, c.r * 0.5);
      gr.addColorStop(0, "rgba(255,255,255,0.16)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(x - c.r, c.y - c.r, c.r * 2, c.r * 2);
    }
  }

  function drawHill(l, m) {
    base();
    const cols = [m.hFar, m.hMid, m.hNear], amt = [0.3, 0.14, 0];
    const top = mixc(cols[l], m.fog, amt[l]), bot = mixc(cols[l], [6, 8, 18], 0.55), y0 = hillTop[l];
    const gr = g.createLinearGradient(0, y0, 0, H);
    gr.addColorStop(0, rgba(top, 1)); gr.addColorStop(1, rgba(bot, 1));
    g.fillStyle = gr;
    const pts = hillPts[l];
    g.beginPath(); g.moveTo(0, H + 2);
    for (let i = 0; i < pts.length; i++) g.lineTo(i * HS, pts[i]);
    g.lineTo(W + HS, H + 2); g.closePath(); g.fill();
    // warm rim light on the ridge
    g.strokeStyle = rgba(m.sun, l === 2 ? 0.1 : 0.16); g.lineWidth = 1.5;
    g.beginPath();
    for (let i = 0; i < pts.length; i++) { if (i === 0) g.moveTo(0, pts[0]); else g.lineTo(i * HS, pts[i]); }
    g.stroke();
  }

  function drawFog(y0, y1, a, m) {
    base();
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, rgba(m.fog, 0)); gr.addColorStop(0.55, rgba(m.fog, a)); gr.addColorStop(1, rgba(m.fog, 0));
    g.fillStyle = gr; g.fillRect(0, y0, W, y1 - y0);
  }

  function drawRays(m, t) {
    g.globalCompositeOperation = "lighter";
    const yb = H * 0.95, widths = [1, 0.62, 0.3], share = [0.4, 0.35, 0.3];
    for (let i = 0; i < rays.length; i++) {
      const r = rays[i], a = (0.05 + 0.07 * (0.5 + 0.5 * Math.sin(t * 0.00035 * r.sp + r.ph))) * m.rayA;
      const gr = g.createLinearGradient(0, 0, 0, yb);
      for (let k = 0; k < 3; k++) {
        gr.addColorStop(0, rgba(m.ray, a * share[k]));
        gr.addColorStop(1, rgba(m.ray, 0));
        g.fillStyle = gr;
        const w0 = r.w0 * widths[k] * 1.5, w1 = r.w1 * widths[k] * 1.5;
        g.beginPath();
        g.moveTo(r.x0 - w0 / 2, -10); g.lineTo(r.x0 + w0 / 2, -10);
        g.lineTo(r.x0 + r.shear + w1 / 2, yb); g.lineTo(r.x0 + r.shear - w1 / 2, yb);
        g.closePath(); g.fill();
      }
    }
    base();
  }

  /* =====================================================
     PARTICLES
     ===================================================== */
  function drawFireflies(t, dt) {
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < ff.length; i++) {
      const f = ff[i];
      let x = f.hx + Math.sin(t * f.sx + f.ph) * f.ax + Math.sin(t * f.sx * 2.3 + f.ph2) * f.ax * 0.4;
      let y = f.hy + Math.cos(t * f.sy + f.ph2) * f.ay + Math.sin(t * f.sy * 1.7 + f.ph) * f.ay * 0.4;
      let tox = 0, toy = 0;
      if (ptr.active) { const dx = ptr.x - x, dy = ptr.y - y, d = Math.hypot(dx, dy); if (d < 180) { tox = dx * 0.25 * (1 - d / 180); toy = dy * 0.25 * (1 - d / 180); } }
      f.ox += (tox - f.ox) * Math.min(1, dt * 2); f.oy += (toy - f.oy) * Math.min(1, dt * 2);
      x += f.ox; y += f.oy;
      const tw = 0.5 + 0.5 * Math.sin(t * f.tw + f.ph), al = (0.2 + 0.8 * tw * tw) * 0.9;
      for (let c = 0; c < 3; c++) if (moodW[c] > 0.02) blitGlow(SP.glow[c], x, y, f.size, al * moodW[c]);
    }
    base();
  }

  function drawDrift(t, dt) {
    for (let i = 0; i < dp.length; i++) {
      const d = dp[i];
      d.x += (d.vx + windAt(d.x, t) * 26) * dt + Math.sin(t * 0.0012 + i) * 0.3;
      d.y += d.vy * dt; d.rot += d.vr * dt; d.fl += d.fv * dt;
      if (d.y > H * 0.97 || d.x > W + 30) { d.x = rr(-0.2, 1) * W; d.y = -20; }
      const sc = d.sz / 100;
      blitUp(d.sp, d.x, d.y, d.rot, sc * (0.25 + 0.75 * Math.abs(Math.cos(d.fl))), sc, 0.85);
    }
    // kabhi kabhi poora blossom girta hai
    fallTimer -= dt;
    if (fallTimer <= 0 && fall.length < 2) {
      fallTimer = rr(5, 10);
      const f = makeBlossom(rr(11, 17) * K, 0, false); f.p = 1; f.tilt = 1;
      fall.push({ f: f, x: rr(0.1, 0.9) * W, y: -20, vy: rr(26, 42), rot: rr(0, TAU), vr: rr(-0.8, 0.8), fl: rr(0, TAU), fv: rr(1.2, 2.4) });
    }
    for (let i = fall.length - 1; i >= 0; i--) {
      const e = fall[i];
      e.y += e.vy * dt; e.x += (windAt(e.x, t) * 30 + Math.sin(t * 0.0013 + i) * 14) * dt; e.rot += e.vr * dt; e.fl += e.fv * dt;
      if (e.y > H * 0.96) { fall.splice(i, 1); continue; }
      e.f.tilt = 0.25 + 0.75 * Math.abs(Math.cos(e.fl));
      e.f.cq = e.f.tilt;
      drawFaceItems(e.f, e.x, e.y, e.rot, 1, t, 1);
    }
    base();
  }

  function drawMotes(t, dt) {
    const want = mobile ? 8 : 16;
    while (motes.length < want && !lowQ) motes.push({ x: rr(0, W), y: rr(0.25, 0.85) * H, vx: rr(-3, 6), vy: -rr(2, 7), life: rr(0, 4), max: rr(6, 10), sz: rr(4, 8) });
    g.globalCompositeOperation = "lighter";
    for (let i = motes.length - 1; i >= 0; i--) {
      const m = motes[i];
      m.life += dt;
      if (m.life >= m.max) { motes.splice(i, 1); continue; }
      m.x += (m.vx + windAt(m.x, t) * 10) * dt; m.y += m.vy * dt;
      const u = m.life / m.max, al = Math.min(1, u * 6) * (1 - u) * 0.55;
      blitGlow(SP.glow[0], m.x, m.y, m.sz * (1 + 0.2 * Math.sin(t * 0.003 + i)), al);
    }
    base();
  }

  function drawBokeh(t, dt, m) {
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < bokeh.length; i++) {
      const b = bokeh[i];
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y < -b.r) { b.y = H + b.r; b.x = rr(0, W); }
      if (b.x < -b.r) b.x = W + b.r; else if (b.x > W + b.r) b.x = -b.r;
      blitGlow(SP.glow[moodIdx === 1 ? 1 : b.gi], b.x, b.y, b.r * 2, 0.09 + 0.05 * Math.sin(t * 0.0008 + b.ph));
    }
    base();
  }

  function drawFgLeaves(t, m) {
    for (let i = 0; i < fgLeaves.length; i++) {
      const l = fgLeaves[i], sc = l.len / 100, rot = l.rot + Math.sin(t * 0.0007 + l.ph) * 0.03 * (0.5 + gw);
      blitUp(SP.leaf[3], l.x, l.y, rot, sc, sc, 0.95);
    }
    base();
  }

  function spawnPetals(f, x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + rr(-1.5, 1.5), sp = rr(40, 120);
      parts.push({ k: 0, x: x + rr(-6, 6), y: y + rr(-6, 6), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, rot: rr(0, TAU), vr: rr(-2.5, 2.5), fl: rr(0, TAU), fv: rr(2, 5), life: 0, max: rr(2.2, 3.6), sz: Math.max(8, f.R * rr(0.2, 0.32)), sp: f.pet || SP.cherry[0][0], gi: 0 });
    }
  }
  function spawnGlows(x, y, n, gi) {
    for (let i = 0; i < n; i++) parts.push({ k: 1, x: x + rr(-8, 8), y: y + rr(-8, 8), vx: rr(-30, 30), vy: rr(-46, -8), rot: 0, vr: 0, fl: 0, fv: 0, life: 0, max: rr(1.6, 2.8), sz: rr(7, 15), sp: null, gi: gi });
  }
  function burstAt(x, y) {
    let best = null, bd = 1e9;
    const consider = (f) => { const d = Math.hypot(x - f.cx, y - f.cy), lim = f.R * 1.4 + 16; if (d < lim && d < bd) { bd = d; best = f; } };
    for (let l = 2; l >= 0; l--) for (let i = 0; i < flowers[l].length; i++) consider(flowers[l][i]);
    for (let b = 0; b < branches.length; b++) for (let i = 0; i < branches[b].blossoms.length; i++) { const e = branches[b].blossoms[i]; if (!e.f.bud) consider(e.f); }
    if (best) {
      best.pulse = 0; best.pulseV = 7; best.agit = 1;
      spawnPetals(best, best.cx, best.cy, mobile ? 8 : 13);
      spawnGlows(best.cx, best.cy, mobile ? 5 : 8, 0);
    } else {
      spawnGlows(x, y, mobile ? 5 : 8, moodIdx === 1 ? 1 : 0);
    }
    const cap = mobile ? 80 : 150;
    if (parts.length > cap) parts.splice(0, parts.length - cap);
  }
  function drawParts(t, dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      if (p.life >= p.max) { parts.splice(i, 1); continue; }
      const u = p.life / p.max, al = Math.min(1, u * 8) * (1 - u * u);
      p.vx *= Math.pow(0.45, dt); p.vx += windAt(p.x, t) * 22 * dt;
      if (p.k === 0) { p.vy += 34 * dt; p.vy *= Math.pow(0.6, dt); p.rot += p.vr * dt; p.fl += p.fv * dt; } else p.vy -= 4 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.k === 0) {
        base();
        const sc = p.sz / 100;
        blitUp(p.sp, p.x, p.y, p.rot, sc * (0.25 + 0.75 * Math.abs(Math.cos(p.fl))), sc, al * 0.95);
      } else {
        g.globalCompositeOperation = "lighter";
        blitGlow(SP.glow[p.gi], p.x, p.y, p.sz * (1 + 0.3 * Math.sin(t * 0.01 + i)), al * 0.85);
      }
    }
    base();
  }

  /* =====================================================
     FRAME
     ===================================================== */
  function layerFlowers(l, t, dt) {
    const arr = flowers[l];
    for (let i = 0; i < arr.length; i++) drawFlower(arr[i], t, dt);
    base();
  }

  function draw(t, rafDt, active) {
    if (!ready || !active || !visible || !W) return;
    if (!bloomStarted) { bloomStarted = true; bloomT0 = t + 900; }
    frameNo++;
    dtAvg = dtAvg * 0.95 + (rafDt || 0.016) * 0.05;
    if (!lowQ && frameNo > 120 && dtAvg > 0.027) lowQ = true;
    if (lowQ && (frameNo & 1)) return;
    const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0.016;
    lastT = t;
    gw = 0.3 * Math.sin(t * 0.00031) + 0.18;
    lerpMood(Math.min(1, dt * 2.2));
    const m = mood;

    base();
    g.clearRect(0, 0, W, H);
    drawSky(m);
    drawAurora(m, t);
    drawCanopy(m, t);
    drawHill(0, m);
    layerFlowers(0, t, dt);
    drawFog(hillTop[0] - H * 0.04, hillTop[1] + H * 0.03, 0.34, m);
    drawHill(1, m);
    layerFlowers(1, t, dt);
    drawGrass(0, t, m);
    drawRays(m, t);
    for (let i = 0; i < branches.length; i++) drawBranch(branches[i], t, dt);
    drawHill(2, m);
    layerFlowers(2, t, dt);
    drawGrass(1, t, m);
    drawFgLeaves(t, m);
    drawBokeh(t, dt, m);
    drawDrift(t, dt);
    drawMotes(t, dt);
    drawFireflies(t, dt);
    drawParts(t, dt);
    base();
  }

  /* =====================================================
     SETUP
     ===================================================== */
  function setMood(i) {
    moodIdx = i; moodTarget = MOODS[i];
    tabBtns.forEach((b, k) => { if (b.dataset) b.classList.toggle("active", k === i); });
  }
  function bloomAgain() { bloomT0 = lastT + 1700; spawnGlows(W / 2, H * 0.5, 8, moodIdx === 1 ? 1 : 0); }

  function buildTabs() {
    const el = document.querySelector("#tabs");
    if (!el) return;
    ["🌅 Golden Hour", "🌙 Moonlit", "🌸 Blossom Dawn"].forEach((label, i) => {
      const b = document.createElement("button");
      b.textContent = label;
      b.addEventListener("click", () => setMood(i));
      el.appendChild(b); tabBtns.push(b);
    });
    const again = document.createElement("button");
    again.textContent = "✨ Bloom again";
    again.addEventListener("click", bloomAgain);
    el.appendChild(again);
    if (tabBtns[0]) tabBtns[0].classList.add("active");
  }

  function bindPointer() {
    let dn = null;
    const loc = (e) => { const r = fc.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    fc.addEventListener("pointermove", (e) => { const p = loc(e); ptr.x = p.x; ptr.y = p.y; ptr.active = true; });
    fc.addEventListener("pointerleave", () => { ptr.active = false; });
    fc.addEventListener("pointerdown", (e) => { const p = loc(e); ptr.x = p.x; ptr.y = p.y; ptr.active = true; dn = { x: p.x, y: p.y, t: performance.now() }; });
    fc.addEventListener("pointerup", (e) => {
      const p = loc(e);
      if (dn && Math.hypot(p.x - dn.x, p.y - dn.y) < 12 && performance.now() - dn.t < 600) burstAt(p.x, p.y);
      dn = null;
      if (e.pointerType !== "mouse") setTimeout(() => { ptr.active = false; }, 700);
    });
    fc.addEventListener("pointercancel", () => { dn = null; ptr.active = false; });
  }

  function resize() {
    if (!ready) return;
    const w = fc.clientWidth, h = fc.clientHeight;
    if (!w || !h) return;
    if (W && Math.abs(w - W) < 40 && Math.abs(h - H) < 140) return; // mobile address-bar jitter
    W = w; H = h;
    fc.width = Math.round(W * GD); fc.height = Math.round(H * GD);
    layout();
  }

  function init() {
    fc = document.querySelector("#flowerCanvas");
    if (!fc) return;
    g = fc.getContext("2d");
    GD = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    SP = buildSprites();
    buildTabs();
    bindPointer();
    if ("IntersectionObserver" in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(fc);
    ready = true;
    resize();
  }

  window.Garden = { init: init, resize: resize, draw: draw, setMood: setMood, _state: function () { return { flowers: flowers, branches: branches }; } };
})();
