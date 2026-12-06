// motifs.js — flat vector motifs the scenes are built from: skies, ground, skylines, smoke, fire, missiles, drones,
// ships, flags, people, cars and buildings. Each draws in the current canvas with plain paths; nothing is loaded.
'use strict';

const ART = {
  /** A seeded random stream, so every render of the page is identical. */
  rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  },

  sky(ctx, b, top, bottom) {
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(b.x, b.y, b.w, b.h);
  },

  ground(ctx, b, y, col) { ctx.fillStyle = col; ctx.fillRect(b.x, y, b.w, b.y + b.h - y); },

  /** Windowed blocks along a baseline; lit windows in `lit`. */
  skyline(ctx, x0, x1, base, hMin, hMax, body, lit, seed) {
    const r = ART.rng(seed);
    let x = x0;
    while (x < x1) {
      const w = 10 + r() * 16, h = hMin + r() * (hMax - hMin);
      ctx.fillStyle = body; ctx.fillRect(x, base - h, w, h);
      ctx.fillStyle = lit;
      for (let wy = base - h + 4; wy < base - 4; wy += 6) for (let wx = x + 2.5; wx < x + w - 3; wx += 5) if (r() < 0.45) ctx.fillRect(wx, wy, 2.2, 2.6);
      x += w + 1 + r() * 3;
    }
  },

  smoke(ctx, x, y, s, col, seed) {
    const r = ART.rng(seed);
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = col; ctx.globalAlpha = 0.75 - i * 0.07;
      ctx.beginPath(); ctx.arc(x + (r() - 0.3) * s * 0.8 + i * s * 0.18, y - i * s * 0.42, s * (0.35 + i * 0.09), 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  fire(ctx, x, y, s) {
    const tongue = (col, k) => {
      ctx.fillStyle = col; ctx.beginPath();
      ctx.moveTo(x - s * k, y);
      ctx.quadraticCurveTo(x - s * k * 0.9, y - s * k * 1.2, x - s * k * 0.2, y - s * k * 2.1);
      ctx.quadraticCurveTo(x + s * k * 0.1, y - s * k * 1.2, x + s * k * 0.45, y - s * k * 1.6);
      ctx.quadraticCurveTo(x + s * k * 1.05, y - s * k * 0.8, x + s * k, y);
      ctx.closePath(); ctx.fill();
    };
    tongue('#e2401c', 1); tongue('#f7931e', 0.68); tongue('#ffe066', 0.36);
  },

  /** A missile pointing along angle `a` (radians) with a fading trail behind it. */
  missile(ctx, x, y, a, len, trail) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    const g = ctx.createLinearGradient(-trail, 0, 0, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,236,200,0.9)');
    ctx.strokeStyle = g; ctx.lineWidth = len * 0.18; ctx.beginPath(); ctx.moveTo(-trail, 0); ctx.lineTo(-len * 0.4, 0); ctx.stroke();
    ctx.fillStyle = '#d8dde4'; ctx.fillRect(-len * 0.45, -len * 0.08, len * 0.8, len * 0.16);
    ctx.fillStyle = '#b3262d'; ctx.beginPath(); ctx.moveTo(len * 0.35, -len * 0.08); ctx.lineTo(len * 0.55, 0); ctx.lineTo(len * 0.35, len * 0.08); ctx.fill();
    ctx.fillStyle = '#8a929d'; ctx.beginPath(); ctx.moveTo(-len * 0.45, -len * 0.08); ctx.lineTo(-len * 0.55, -len * 0.2); ctx.lineTo(-len * 0.3, -len * 0.08); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-len * 0.45, len * 0.08); ctx.lineTo(-len * 0.55, len * 0.2); ctx.lineTo(-len * 0.3, len * 0.08); ctx.fill();
    ctx.restore();
  },

  /** A delta-wing attack drone seen from below. */
  drone(ctx, x, y, s, col) {
    ctx.fillStyle = col || '#2a2f38';
    ctx.beginPath(); ctx.moveTo(x + s, y); ctx.lineTo(x - s * 0.7, y - s * 0.75); ctx.lineTo(x - s * 0.45, y); ctx.lineTo(x - s * 0.7, y + s * 0.75); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - s * 0.9, y - s * 0.08, s * 0.5, s * 0.16);
  },

  /** A tanker in profile: hull, deck pipes and an aft superstructure. */
  tanker(ctx, x, y, w, hull) {
    const h = w * 0.16;
    ctx.fillStyle = hull || '#7b2d26';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w * 0.93, y + h); ctx.lineTo(x + w * 0.04, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b2f36'; ctx.fillRect(x + w * 0.02, y - h * 0.18, w * 0.96, h * 0.2);
    ctx.fillStyle = '#e9e6df'; ctx.fillRect(x + w * 0.05, y - h * 1.25, w * 0.15, h * 1.1);
    ctx.fillStyle = '#3a4250'; ctx.fillRect(x + w * 0.07, y - h * 1.05, w * 0.11, h * 0.18);
    ctx.fillStyle = '#c94b2a'; ctx.fillRect(x + w * 0.09, y - h * 1.75, w * 0.04, h * 0.5);
    ctx.strokeStyle = '#9aa1aa'; ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) { const px = x + w * (0.3 + i * 0.13); ctx.beginPath(); ctx.moveTo(px, y - h * 0.18); ctx.lineTo(px, y - h * 0.5); ctx.stroke(); }
  },

  waves(ctx, b, y, col, seed) {
    const r = ART.rng(seed);
    ctx.strokeStyle = col; ctx.lineWidth = 1;
    for (let row = 0; row < 5; row++) {
      const wy = y + row * ((b.y + b.h - y) / 5) + 3;
      for (let x = b.x + r() * 20; x < b.x + b.w; x += 18 + r() * 14) { ctx.beginPath(); ctx.arc(x, wy, 4, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    }
  },

  /** A horizontal-striped flag; stripes = colours top to bottom. */
  flag(ctx, x, y, w, h, stripes, pole) {
    if (pole !== false) { ctx.fillStyle = '#555'; ctx.fillRect(x - 1.5, y, 1.5, h * 2.4); }
    stripes.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(x, y + (i * h) / stripes.length, w, h / stripes.length + 0.4); });
  },

  /** A simple standing figure: head and torso. */
  person(ctx, x, base, s, col, head) {
    ctx.fillStyle = col;
    INK.round(x - s * 0.32, base - s * 1.1, s * 0.64, s * 1.1, s * 0.22); ctx.fill();
    ctx.fillStyle = head || '#8a5a3c';
    ctx.beginPath(); ctx.arc(x, base - s * 1.38, s * 0.26, 0, 7); ctx.fill();
  },

  car(ctx, x, base, w, col) {
    const h = w * 0.32;
    ctx.fillStyle = col;
    INK.round(x, base - h, w, h * 0.62, 3); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + w * 0.2, base - h * 0.95); ctx.lineTo(x + w * 0.72, base - h * 0.95); ctx.lineTo(x + w * 0.86, base - h); ctx.lineTo(x + w * 0.1, base - h); ctx.fill();
    INK.round(x + w * 0.16, base - h * 1.55, w * 0.62, h * 0.65, 4); ctx.fill();
    ctx.fillStyle = '#bcd3e6'; ctx.fillRect(x + w * 0.22, base - h * 1.42, w * 0.22, h * 0.4); ctx.fillRect(x + w * 0.5, base - h * 1.42, w * 0.22, h * 0.4);
    ctx.fillStyle = '#1e1e1e';
    [0.22, 0.78].forEach((k) => { ctx.beginPath(); ctx.arc(x + w * k, base - h * 0.35, h * 0.3, 0, 7); ctx.fill(); });
  },

  /** A small text label inside a scene, kept out of the card's no-text corners. */
  label(text, x, y, w, b, opts) {
    const box = { x, y, w, h: opts.size * 1.2 };
    const clash = (b.keepOut || []).some((k) => box.x < k.x + k.w && k.x < box.x + box.w && box.y < k.y + k.h && k.y < box.y + box.h);
    if (clash) window.OVERFLOW.push(`scene label "${text}" sits in a no-text corner`);
    return INK.line(text, x, y, w, opts);
  },
};

window.ART = ART;
