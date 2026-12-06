// scenes.js — one drawn scene per illustrated story, keyed by the story's `scene`. Each gets the scene box
// b = {x, y, w, h, keepOut} and its story s. Labels drawn in a scene come from the story or its sourced `fig`.
'use strict';

window.SCENES = {
  // 1 · Ukraine: a night city under a missile and drone barrage, interceptor flashes and fires
  barrage(ctx, b, s) {
    ART.sky(ctx, b, '#0d1630', '#33436b');
    const r = ART.rng(5);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 40; i++) ctx.fillRect(b.x + r() * b.w, b.y + r() * b.h * 0.5, 1, 1);
    const base = b.y + b.h - 10;
    ART.skyline(ctx, b.x, b.x + b.w, base, 22, 58, '#1c2438', '#f3c661', 11);
    ART.ground(ctx, b, base, '#141a28');
    ART.smoke(ctx, b.x + b.w * 0.3, base - 40, 14, '#4a4f5c', 3);
    ART.fire(ctx, b.x + b.w * 0.3, base - 30, 12);
    ART.smoke(ctx, b.x + b.w * 0.72, base - 34, 11, '#4a4f5c', 9);
    ART.fire(ctx, b.x + b.w * 0.72, base - 24, 9);
    ART.missile(ctx, b.x + b.w * 0.56, b.y + 30, 0.55, 22, 60);
    ART.missile(ctx, b.x + b.w * 0.86, b.y + 52, 0.75, 18, 50);
    [[0.18, 0.28], [0.27, 0.2], [0.43, 0.33], [0.64, 0.16]].forEach(([kx, ky]) => ART.drone(ctx, b.x + b.w * kx, b.y + b.h * ky, 7, '#0b0f18'));
    // interceptions: starbursts
    [[0.47, 0.18], [0.8, 0.3]].forEach(([kx, ky]) => {
      const x = b.x + b.w * kx, y = b.y + b.h * ky;
      ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 1.5;
      for (let a = 0; a < 8; a++) { ctx.beginPath(); ctx.moveTo(x + Math.cos(a * 0.785) * 3, y + Math.sin(a * 0.785) * 3); ctx.lineTo(x + Math.cos(a * 0.785) * 9, y + Math.sin(a * 0.785) * 9); ctx.stroke(); }
    });
    ART.flag(ctx, b.x + b.w - 40, base - 66, 22, 14, ['#1f5fbf', '#f7d117']);
    ART.label(`${s.fig.cruise} CRUISE MISSILES · ${s.fig.drones} DRONES (ZELENSKYY)`, b.x + 8, b.y + b.h - 13, b.w - 16, b, { size: 9.5, weight: 800, color: '#ffe8a6', id: 'sc1' });
  },

  // 2 · Hormuz: a strait between two coasts, tankers burning, an IRGC claim
  tankers(ctx, b) {
    ART.sky(ctx, b, '#f6b26b', '#fbe2b8');
    const sea = b.y + b.h * 0.45;
    ctx.fillStyle = '#2f6f8f'; ctx.fillRect(b.x, sea, b.w, b.y + b.h - sea);
    ART.waves(ctx, b, sea + 4, 'rgba(255,255,255,0.35)', 7);
    // the two shores: Iran above, the Musandam tip below-left
    ctx.fillStyle = '#c79a5b';
    ctx.beginPath(); ctx.moveTo(b.x, sea); ctx.lineTo(b.x + b.w * 0.35, sea - 6); ctx.lineTo(b.x + b.w * 0.7, sea - 2); ctx.lineTo(b.x + b.w, sea - 8); ctx.lineTo(b.x + b.w, sea + 2); ctx.lineTo(b.x, sea + 2); ctx.fill();
    ctx.fillStyle = '#b5874d';
    ctx.beginPath(); ctx.moveTo(b.x, b.y + b.h); ctx.lineTo(b.x, b.y + b.h - 22); ctx.lineTo(b.x + b.w * 0.18, b.y + b.h - 30); ctx.lineTo(b.x + b.w * 0.26, b.y + b.h); ctx.fill();
    ART.tanker(ctx, b.x + b.w * 0.33, sea + 26, 92);
    ART.smoke(ctx, b.x + b.w * 0.48, sea + 12, 12, '#3b3b40', 4);
    ART.fire(ctx, b.x + b.w * 0.47, sea + 22, 10);
    ART.tanker(ctx, b.x + b.w * 0.66, sea + 48, 70, '#2c4a63');
    ART.smoke(ctx, b.x + b.w * 0.78, sea + 36, 9, '#3b3b40', 6);
    ART.fire(ctx, b.x + b.w * 0.78, sea + 45, 7);
    ART.tanker(ctx, b.x + b.w * 0.05, sea + 14, 54, '#5b3f2b');
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x + b.w * 0.8, b.y + 18, 10, 0, 7); ctx.fill();
    ART.label('IRAN', b.x + b.w * 0.42, sea - 19, 40, b, { size: 10, weight: 800, color: '#6b4a1f', id: 'sc2a' });
    ART.label('GULF OF OMAN →', b.x + b.w - 96, b.y + b.h - 14, 90, b, { size: 9, weight: 800, color: '#e5f1f7', align: 'right', id: 'sc2b' });
  },

  // 3 · Bitcoin: a coin, a padlock prised open and the slide from 4 Nov to Saturday's low
  bitcoin(ctx, b, s) {
    ART.sky(ctx, b, '#101828', '#1c2a44');
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1;
    for (let y = b.y + 14; y < b.y + b.h; y += 16) { ctx.beginPath(); ctx.moveTo(b.x, y); ctx.lineTo(b.x + b.w, y); ctx.stroke(); }
    const x0 = b.x + 44, x1 = b.x + b.w * 0.56, yTop = b.y + 26, yBot = b.y + b.h - 26;
    const r = ART.rng(21);
    ctx.strokeStyle = '#ff5a5f'; ctx.lineWidth = 2.5; ctx.beginPath();
    const n = 30;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t;
      const y = yTop + (yBot - yTop) * t + (i && i < n ? (r() - 0.5) * 10 : 0);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#ff5a5f'; ctx.beginPath(); ctx.arc(x1, yBot, 4, 0, 7); ctx.fill();
    ART.label(s.fig.fromLabel, x0 - 2, yTop - 15, 50, b, { size: 10, weight: 700, color: '#c9d3e2', id: 'sc3a' });
    ART.label(`SAT LOW ${s.fig.toLabel}`, x1 - 134, yBot + 6, 128, b, { size: 11, weight: 800, color: '#ff8a8e', align: 'right', id: 'sc3b' });
    // the coin, below the tag
    const cr = Math.min(30, b.h * 0.3), cx = b.x + b.w * 0.84, cy = b.y + b.h - cr - 8;
    ctx.fillStyle = '#f2a900'; ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c98a00'; ctx.lineWidth = 3; ctx.stroke();
    ctx.font = INK.font(34, { weight: 800 }); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('₿', cx, cy + 12); ctx.textAlign = 'left';
    // a crack across the coin
    ctx.strokeStyle = '#101828'; ctx.lineWidth = 2.2; ctx.beginPath();
    ctx.moveTo(cx - 6, cy - cr); ctx.lineTo(cx + 2, cy - 12); ctx.lineTo(cx - 5, cy); ctx.lineTo(cx + 6, cy + 12); ctx.lineTo(cx, cy + cr); ctx.stroke();
    // an open padlock beside it: the "broken encryption" fear
    const px = b.x + b.w * 0.64, py = b.y + b.h - 44;
    ctx.strokeStyle = '#9fb2c9'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px + 2, py - 3, 7, Math.PI, Math.PI * 1.9); ctx.stroke();
    ctx.fillStyle = '#9fb2c9'; ctx.fillRect(px - 2, py, 20, 15);
    ctx.fillStyle = '#101828'; ctx.fillRect(px + 7, py + 5, 2.5, 6);
    ART.label('AI vs LOCKS', px - 14, py + 19, 60, b, { size: 9.5, weight: 800, color: '#9fb2c9', id: 'sc3c' });
  },

  // 4 · Reko Diq: desert hills, a mine headframe and plant, smoke over the camp
  mine(ctx, b) {
    ART.sky(ctx, b, '#e9c89a', '#f6e4c8');
    const base = b.y + b.h - 8;
    ctx.fillStyle = '#d2a86f';
    ctx.beginPath(); ctx.moveTo(b.x, base); ctx.lineTo(b.x + b.w * 0.2, base - b.h * 0.45); ctx.lineTo(b.x + b.w * 0.42, base - 6); ctx.lineTo(b.x + b.w * 0.7, base - b.h * 0.5); ctx.lineTo(b.x + b.w, base); ctx.fill();
    ART.ground(ctx, b, base, '#b88a54');
    // terraced open pit at the right
    ctx.fillStyle = '#a77a46';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(b.x + b.w * 0.8, base + 2, 34 - i * 9, 7 - i * 2, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = i ? '#8f6537' : '#9a6e3e'; }
    // headframe
    const hx = b.x + b.w * 0.56, hh = b.h * 0.62;
    ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(hx - 10, base); ctx.lineTo(hx, base - hh); ctx.lineTo(hx + 10, base); ctx.moveTo(hx - 6, base - hh / 2); ctx.lineTo(hx + 6, base - hh / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(hx, base - hh, 3.5, 0, 7); ctx.stroke();
    // camp buildings, one burning
    ctx.fillStyle = '#eee8da'; ctx.fillRect(b.x + b.w * 0.24, base - 12, 28, 12); ctx.fillRect(b.x + b.w * 0.38, base - 9, 18, 9);
    ctx.fillStyle = '#7d8590'; ctx.fillRect(b.x + b.w * 0.24, base - 14, 28, 2.5);
    ART.smoke(ctx, b.x + b.w * 0.3, base - 18, 6, '#4d4a46', 12);
    ART.fire(ctx, b.x + b.w * 0.3, base - 11, 5);
  },

  // 5 · Saudi–Yemen: a port pier hit, coalition jets heading south
  houthi(ctx, b) {
    ART.sky(ctx, b, '#8fc0e0', '#d7ecf7');
    const sea = b.y + b.h * 0.58;
    ctx.fillStyle = '#2d7aa5'; ctx.fillRect(b.x, sea, b.w, b.y + b.h - sea);
    ctx.fillStyle = '#6e6358'; ctx.fillRect(b.x + 8, sea - 2, b.w * 0.45, 6);
    for (let i = 0; i < 6; i++) ctx.fillRect(b.x + 14 + i * 14, sea + 4, 2.5, 10);
    ART.smoke(ctx, b.x + b.w * 0.33, sea - 8, 8, '#55565c', 2);
    ART.fire(ctx, b.x + b.w * 0.33, sea, 6);
    const jet = (x, y, s) => {
      ctx.fillStyle = '#3d4654';
      ctx.beginPath(); ctx.moveTo(x + s, y); ctx.lineTo(x - s * 0.6, y - s * 0.12); ctx.lineTo(x - s * 0.2, y - s * 0.6); ctx.lineTo(x - s * 0.35, y - s * 0.1);
      ctx.lineTo(x - s, y - s * 0.3); ctx.lineTo(x - s * 0.9, y); ctx.lineTo(x - s, y + s * 0.3); ctx.lineTo(x - s * 0.35, y + s * 0.1); ctx.lineTo(x - s * 0.2, y + s * 0.6); ctx.lineTo(x - s * 0.6, y + s * 0.12); ctx.closePath(); ctx.fill();
    };
    jet(b.x + b.w * 0.66, b.y + b.h * 0.5, 13); jet(b.x + b.w * 0.86, b.y + b.h * 0.66, 10);
    ART.missile(ctx, b.x + b.w * 0.42, b.y + b.h * 0.3, 0.9, 12, 34);
  },

  // 6 · Fort Hood: base gate and flag; a calendar jump from 1961 to 2026
  fortHood(ctx, b) {
    ART.sky(ctx, b, '#c9d6e3', '#eef2f6');
    const base = b.y + b.h - 6;
    ART.ground(ctx, b, base, '#9aa57a');
    // the base gate: two pillars and a sign bar
    const gx = b.x + 34;
    ctx.fillStyle = '#7a6a55'; ctx.fillRect(gx, base - 30, 8, 30); ctx.fillRect(gx + 58, base - 30, 8, 30);
    ctx.fillStyle = '#5c4f3f'; ctx.fillRect(gx - 2, base - 34, 70, 7);
    ctx.fillStyle = '#c9c1ad'; ctx.fillRect(gx + 8, base - 6, 50, 3);
    ART.flag(ctx, gx + 80, base - 38, 26, 15, ['#b22234', '#fff', '#b22234', '#fff', '#b22234', '#fff', '#b22234']);
    ctx.fillStyle = '#3c3b6e'; ctx.fillRect(gx + 80, base - 38, 11, 8);
    // 1961 → 2026 calendar tiles, kept below the tag
    const tile = (x, t, col) => {
      const ty = base - 26;
      ctx.fillStyle = '#fff'; ctx.fillRect(x, ty, 30, 24); ctx.fillStyle = col; ctx.fillRect(x, ty, 30, 6);
      ctx.strokeStyle = '#9aa1aa'; ctx.strokeRect(x + 0.5, ty + 0.5, 29, 23);
      INK.line(t, x, ty + 9, 30, { size: 10.5, weight: 800, color: '#1b2533', align: 'center', id: 'sc6' + t });
    };
    tile(b.x + b.w - 78, '1961', '#888');
    tile(b.x + b.w - 36, '2026', '#c0262d');
    ctx.strokeStyle = '#1b2533'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(b.x + b.w - 46, base - 13); ctx.lineTo(b.x + b.w - 38, base - 13); ctx.stroke();
  },

  // 7 · The Gambia: the marble ballot — drums painted in candidates' colours and a hand dropping a marble
  marbles(ctx, b) {
    ART.sky(ctx, b, '#f1e5c9', '#f8f1e1');
    ctx.fillStyle = '#d9c59b'; ctx.fillRect(b.x, b.y + b.h - 12, b.w, 12);
    const cols = ['#d9a400', '#2e64b4', '#2d8a4e', '#b3263a', '#7a4ca0', '#e07b1a', '#4b4b4b'];
    const dw = (b.w - 40) / 7;
    cols.forEach((c, i) => {
      const x = b.x + 20 + i * dw, y = b.y + b.h - 40;
      ctx.fillStyle = c; ctx.fillRect(x + 2, y, dw - 6, 28);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x + dw / 2 - 1, y, (dw - 6) / 2, 3, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + dw / 2 - 1, y + 12, 3.5, 0, 7); ctx.fill();
    });
    // a marble falling into the third drum
    const mx = b.x + 20 + 2 * dw + dw / 2 - 1;
    ctx.fillStyle = '#e8edf5'; ctx.beginPath(); ctx.arc(mx, b.y + 20, 4.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a95a8'; ctx.lineWidth = 1; ctx.stroke();
    ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(mx, b.y + 26); ctx.lineTo(mx, b.y + b.h - 44); ctx.stroke(); ctx.setLineDash([]);
    ART.flag(ctx, b.x + b.w - 36, b.y + 8, 0, 0, [], false);
  },

  // 8 · Sudan: a village under a drone at dusk
  drone(ctx, b) {
    ART.sky(ctx, b, '#c46a3a', '#f0b27a');
    const base = b.y + b.h - 12;
    ART.ground(ctx, b, base, '#a5764a');
    const hut = (x, s) => {
      ctx.fillStyle = '#8b5e3c'; ctx.fillRect(x - s, base - s * 1.2, s * 2, s * 1.2);
      ctx.fillStyle = '#5e3d24'; ctx.beginPath(); ctx.moveTo(x - s * 1.25, base - s * 1.2); ctx.lineTo(x, base - s * 2.3); ctx.lineTo(x + s * 1.25, base - s * 1.2); ctx.fill();
    };
    [0.15, 0.32, 0.55, 0.85].forEach((k, i) => hut(b.x + b.w * k, 8 + (i % 2) * 2));
    ART.smoke(ctx, b.x + b.w * 0.42, base - 12, 8, '#4a3a33', 8);
    ART.fire(ctx, b.x + b.w * 0.42, base - 2, 7);
    ART.drone(ctx, b.x + b.w * 0.7, b.y + 22, 10, '#22252b');
  },

  // 9 · MI6 chief at the Doha Forum: a lectern and a huge casualty figure
  spyChief(ctx, b, s) {
    ART.sky(ctx, b, '#1d2b45', '#2c4064');
    // stage floor, a speaker behind a lectern, a screen of tally marks, the UK flag
    const base = b.y + b.h - 6;
    ctx.fillStyle = '#16213a'; ctx.fillRect(b.x, base, b.w, 6);
    const lx = b.x + 48;
    ART.person(ctx, lx, base - 14, 15, '#2a2f3a', '#e0b896');
    ctx.fillStyle = '#c9a54b';
    ctx.beginPath(); ctx.moveTo(lx - 12, base - 20); ctx.lineTo(lx + 12, base - 20); ctx.lineTo(lx + 9, base); ctx.lineTo(lx - 9, base); ctx.fill();
    const fx = b.x + 74, fy = base - 34;
    ctx.fillStyle = '#012169'; ctx.fillRect(fx, fy, 24, 15);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 24, fy + 15); ctx.moveTo(fx + 24, fy); ctx.lineTo(fx, fy + 15); ctx.stroke();
    ctx.strokeStyle = '#c8102e'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 24, fy + 15); ctx.moveTo(fx + 24, fy); ctx.lineTo(fx, fy + 15); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(fx + 12, fy); ctx.lineTo(fx + 12, fy + 15); ctx.moveTo(fx, fy + 7.5); ctx.lineTo(fx + 24, fy + 7.5); ctx.stroke();
    ctx.strokeStyle = '#c8102e'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#555'; ctx.fillRect(fx - 1.5, fy, 1.5, 34);
    // tally marks: rows of grey strokes stand for the toll (no figure beyond the sourced 600,000+)
    ctx.strokeStyle = '#7f8ca3'; ctx.lineWidth = 1.2;
    for (let r = 0; r < 2; r++) for (let g = 0; g < 3; g++) {
      const x0 = b.x + 110 + g * 26, y = base - 38 + r * 10;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * 5, y); ctx.lineTo(x0 + i * 5, y + 7); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(x0 - 2, y + 6); ctx.lineTo(x0 + 17, y + 1); ctx.stroke();
    }
    ART.label('UK ESTIMATE', b.x + b.w - 70, base - 12, 64, b, { size: 8.5, weight: 800, color: '#c9d3e2', align: 'right', id: 'sc9' });
  },

  // 10 · Zaporizhzhia: reactor domes, a pylon and a line coming back live
  nuclear(ctx, b) {
    ART.sky(ctx, b, '#bcd2e6', '#e6eef5');
    const base = b.y + b.h - 10;
    ART.ground(ctx, b, base, '#8c9a76');
    [0, 1, 2].forEach((i) => {
      const x = b.x + 30 + i * 30;
      ctx.fillStyle = '#d9dde2'; ctx.fillRect(x, base - 22, 22, 22);
      ctx.beginPath(); ctx.arc(x + 11, base - 22, 11, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 1; ctx.stroke();
    });
    const px = b.x + b.w * 0.75;
    ctx.strokeStyle = '#4a5260'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(px - 10, base); ctx.lineTo(px, base - 46); ctx.lineTo(px + 10, base);
    ctx.moveTo(px - 14, base - 36); ctx.lineTo(px + 14, base - 36); ctx.moveTo(px - 6, base - 20); ctx.lineTo(px + 6, base - 20); ctx.stroke();
    ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(b.x + 100, base - 26); ctx.quadraticCurveTo(b.x + b.w * 0.58, base - 20, px - 14, base - 36); ctx.stroke();
    ctx.fillStyle = '#f2b705';
    ctx.beginPath(); ctx.moveTo(b.x + b.w * 0.56, b.y + 12); ctx.lineTo(b.x + b.w * 0.5, b.y + 28); ctx.lineTo(b.x + b.w * 0.555, b.y + 28); ctx.lineTo(b.x + b.w * 0.52, b.y + 42); ctx.lineTo(b.x + b.w * 0.6, b.y + 22); ctx.lineTo(b.x + b.w * 0.555, b.y + 22); ctx.closePath(); ctx.fill();
  },

  // 11 · Venezuela: a convoy on the road to a basilica, stones in the air
  convoy(ctx, b) {
    ART.sky(ctx, b, '#9ad0ec', '#e2f2fa');
    const base = b.y + b.h - 8;
    ctx.fillStyle = '#7fae5a'; ctx.fillRect(b.x, base - 18, b.w, 18);
    ctx.fillStyle = '#5b5b5b'; ctx.fillRect(b.x, base - 10, b.w, 10);
    // basilica
    const bx = b.x + b.w - 62;
    ctx.fillStyle = '#f2ead8'; ctx.fillRect(bx, base - 44, 50, 34);
    ctx.fillRect(bx + 4, base - 60, 10, 18); ctx.fillRect(bx + 36, base - 60, 10, 18);
    ctx.fillStyle = '#c9a56a'; ctx.beginPath(); ctx.moveTo(bx + 2, base - 60); ctx.lineTo(bx + 9, base - 68); ctx.lineTo(bx + 16, base - 60); ctx.moveTo(bx + 34, base - 60); ctx.lineTo(bx + 41, base - 68); ctx.lineTo(bx + 48, base - 60); ctx.fill();
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(bx + 20, base - 26, 10, 16);
    ART.car(ctx, b.x + 12, base - 1, 40, '#2a3550');
    ART.car(ctx, b.x + 58, base - 1, 40, '#e8e8e8');
    ART.car(ctx, b.x + 104, base - 1, 34, '#2a3550');
    ctx.fillStyle = '#6a6056';
    [[0.3, 0.3], [0.38, 0.22], [0.45, 0.35], [0.22, 0.4]].forEach(([kx, ky]) => { ctx.beginPath(); ctx.arc(b.x + b.w * kx, b.y + b.h * ky, 2.6, 0, 7); ctx.fill(); });
  },

  // 12 · Shanghai: skyline with a hot sun and a thermometer at the record
  heat(ctx, b, s) {
    ART.sky(ctx, b, '#f5a04a', '#fbe0a6');
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(b.x + 36, b.y + 26, 15, 0, 7); ctx.fill();
    const base = b.y + b.h - 8;
    ART.skyline(ctx, b.x + 60, b.x + b.w - 40, base, 14, 34, '#7a5a4a', '#f9d48a', 33);
    // a tall tower and a ball tower
    ctx.fillStyle = '#5e4436'; ctx.fillRect(b.x + 110, base - 52, 8, 52);
    ctx.beginPath(); ctx.arc(b.x + 86, base - 36, 6, 0, 7); ctx.fill(); ctx.fillRect(b.x + 85, base - 36, 2, 36);
    ctx.fillStyle = '#6b8db0'; ctx.fillRect(b.x, base, b.w, 8);
    // thermometer
    const tx = b.x + b.w - 22;
    ctx.fillStyle = '#fff'; INK.round(tx - 5, b.y + 26, 10, 30, 5); ctx.fill();
    ctx.fillStyle = '#d7261e'; ctx.fillRect(tx - 2, b.y + 32, 4, 26);
    ctx.beginPath(); ctx.arc(tx, b.y + 58, 7, 0, 7); ctx.fill();
  },

  // 13 · Abu Dhabi: an F1 car on the front of the grid, chequered band
  pole(ctx, b) {
    ART.sky(ctx, b, '#3a2a5c', '#e98a6a');
    const base = b.y + b.h - 6;
    ctx.fillStyle = '#3b3e45'; ctx.fillRect(b.x, base - 26, b.w, 26);
    for (let i = 0; i < b.w / 8; i++) for (let j = 0; j < 2; j++) { if ((i + j) % 2) continue; ctx.fillStyle = '#fff'; ctx.fillRect(b.x + i * 8, base - 34 + j * 4, 8, 4); }
    ctx.fillStyle = '#111'; ctx.fillRect(b.x, base - 34, 0, 0);
    // the car, side view
    const x = b.x + 40, y = base - 8;
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 100, y - 6); ctx.lineTo(x + 112, y - 2); ctx.lineTo(x + 100, y + 1); ctx.lineTo(x, y + 1); ctx.closePath(); ctx.fill();
    ctx.fillRect(x + 36, y - 12, 26, 7);
    ctx.fillStyle = '#d4202c'; ctx.fillRect(x + 2, y - 16, 4, 10); ctx.fillRect(x - 2, y - 16, 14, 3);
    ctx.fillStyle = '#ffcc00'; ctx.fillRect(x + 48, y - 15, 9, 4);
    ctx.fillStyle = '#111'; [x + 18, x + 86].forEach((wx) => { ctx.beginPath(); ctx.arc(wx, y + 1, 7, 0, 7); ctx.fill(); });
    ctx.fillStyle = '#ffcc00'; ctx.font = INK.font(14, { weight: 800 });
  },
};
