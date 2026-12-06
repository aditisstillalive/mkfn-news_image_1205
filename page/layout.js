// layout.js — composes the 1024×1024 front page of one UTC day from window.DAY (stories.js):
// masthead with the date, UTC timeline, day-in-numbers strip, region tabs with counts, 3 hero cards, 10 story cards,
// locator map with numbered pins, numbered also-list, DATE CHECK box and a legend footer.
'use strict';

(function frontPage() {
  const W = 1024, H = 1024, M = 8;
  const cv = document.getElementById('page');
  const ctx = cv.getContext('2d');
  INK.ctx = ctx;
  const D = window.DAY;
  const C = {
    paper: '#f4f0e6', ink: '#16202e', navy: '#14233a', rule: '#c9c1ad', mute: '#5d6470', red: '#c0262d',
    gold: '#f0c24b', card: '#ffffff',
  };
  const BADGE = { CONFIRMED: '#23794a', OFFICIAL: '#2457a3', REPORTED: '#b8741a' };
  const regionOf = Object.fromEntries(D.regions.map((r) => [r.key, r]));

  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);

  // ---------- masthead ----------
  ctx.fillStyle = C.navy;
  ctx.fillRect(0, 0, W, 118);
  INK.line('THE WORLD IN ONE DAY', M + 4, 6, 300, { size: 12, weight: 700, color: C.gold, id: 'kicker' });
  INK.line(D.strapline, W - 500 - M - 4, 6, 500, { size: 11.5, min: 10, weight: 700, color: '#dfe6f0', align: 'right', id: 'strap' });
  // the day covered, boxed at the right; the date takes every pixel left of it
  const bx = W - 236, by = 28, bw = W - bx - M - 4, bh = 56;
  INK.line(D.dateTitle, M + 2, 22, bx - M - 14, { size: 64, min: 50, weight: 800, family: INK.serif, color: '#ffffff', id: 'date' });
  ctx.strokeStyle = C.gold; ctx.lineWidth = 2;
  INK.round(bx, by, bw, bh, 6); ctx.stroke();
  INK.line('DAY COVERED (UTC)', bx + 10, by + 6, bw - 20, { size: 11, weight: 700, color: C.gold, id: 'covered-k' });
  INK.line(D.window, bx + 10, by + 24, bw - 20, { size: 14, min: 11, weight: 700, family: INK.narrow, color: '#fff', id: 'covered' });
  INK.box('art', bx, by, bw, bh);
  // lead headlines line
  let tx = M + 4;
  D.topline.forEach((t, i) => {
    if (i) { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(tx + 7, 102, 2.6, 0, 7); ctx.fill(); tx += 16; }
    tx += INK.line(t, tx, 93, W - tx - M, { size: 14, min: 12, weight: 700, color: '#ffffff', id: 'top' + i }) + 2;
  });

  // ---------- UTC timeline ----------
  const tlY = 118, tlH = 42;
  ctx.fillStyle = '#ebe4d3'; ctx.fillRect(0, tlY, W, tlH);
  INK.line(D.weekday.toUpperCase(), M + 4, tlY + 7, 70, { size: 11, weight: 800, color: C.navy, id: 'tl-k1' });
  INK.line('IN UTC', M + 4, tlY + 22, 70, { size: 11, weight: 800, color: C.red, id: 'tl-k2' });
  const ax0 = 100, ax1 = W - M - 14, axY = tlY + 21;
  const tX = (t) => { const [h, m] = t.replace('~', '').split(':').map(Number); return ax0 + ((h + m / 60) / 24) * (ax1 - ax0); };
  ctx.strokeStyle = C.navy; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(ax0, axY); ctx.lineTo(ax1, axY); ctx.stroke();
  // hour marks sit on the axis line itself (white on navy chips) so they never meet an event label
  for (let h = 0; h <= 24; h += 6) {
    const x = ax0 + (h / 24) * (ax1 - ax0);
    INK.pill(String(h).padStart(2, '0'), x - 9, axY - 5.5, 11, { size: 7.5, weight: 800, color: '#fff', bg: C.navy, pad: 3, r: 2, id: 'tick' + h });
  }
  // labels alternate above and below the axis; each one is placed where it does not collide with its row-mates
  // each label goes in the row (above or below the axis) where it needs the smallest shift from its own time, and
  // never past the axis ends; a label that cannot be placed is logged as an overflow
  const rows = [[], []];
  const events = [...D.timeline].sort((a, b) => a.t.localeCompare(b.t));
  const fit = (row, want, w) => {
    let lx = want;
    for (let pass = 0; pass < 4; pass++) {
      for (const r of rows[row]) if (lx < r.x1 + 6 && lx + w > r.x0 - 6) lx = r.x1 + 6;
    }
    return lx + w <= W - M ? lx : null;
  };
  events.forEach((e, i) => {
    const x = tX(e.t);
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(x, axY, 4, 0, 7); ctx.fill();
    const text = `${e.t} ${e.label}`;
    const w = INK.width(text, 10, { weight: 600 }) + 2;
    const want = Math.min(Math.max(x - w / 2, M + 84), W - M - w);
    const opts = [0, 1].map((r) => ({ r, lx: fit(r, want, w) })).filter((o) => o.lx !== null);
    if (!opts.length) { window.OVERFLOW.push(`timeline label ${text} has no room`); return; }
    opts.sort((a, b) => Math.abs(a.lx - want) - Math.abs(b.lx - want) || (a.r === i % 2 ? -1 : 1));
    const { r: row, lx } = opts[0];
    rows[row].push({ x0: lx, x1: lx + w });
    const ly = row === 0 ? tlY + 3 : tlY + 28;
    ctx.strokeStyle = C.red; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(x, axY + (row ? 4 : -4)); ctx.lineTo(Math.min(Math.max(x, lx), lx + w), row ? ly : ly + 12); ctx.stroke();
    INK.line(e.t, lx, ly, 40, { size: 10, weight: 800, color: C.red, id: 'tlt' + i });
    INK.line(e.label, lx + INK.width(e.t + ' ', 10, { weight: 800 }), ly, w, { size: 10, weight: 600, color: C.ink, id: 'tll' + i });
  });

  // ---------- the day in numbers ----------
  const nY = tlY + tlH, nH = 46;
  ctx.fillStyle = C.navy; ctx.fillRect(0, nY, W, nH);
  INK.line('THE DAY IN', M + 4, nY + 10, 80, { size: 11, weight: 800, color: C.gold, id: 'num-k1' });
  INK.line('NUMBERS', M + 4, nY + 24, 80, { size: 11, weight: 800, color: C.gold, id: 'num-k2' });
  const nx0 = 92, nw = (W - nx0 - M) / D.numbers.length;
  D.numbers.forEach((n, i) => {
    const x = nx0 + i * nw;
    ctx.strokeStyle = '#3a4c69'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, nY + 7); ctx.lineTo(x, nY + nH - 7); ctx.stroke();
    INK.line(n.v, x + 8, nY + 2, nw - 14, { size: 24, min: 18, weight: 800, family: INK.serif, color: '#fff', id: 'nv' + i });
    INK.line(n.l, x + 8, nY + 31, nw - 14, { size: 10, min: 8.5, family: INK.narrow, color: '#c9d3e2', id: 'nl' + i });
  });

  // ---------- region tabs with counts ----------
  const rY = nY + nH + 6;
  const all = [...D.stories, ...D.also];
  INK.line(`${all.length} STORIES BY REGION`, M + 4, rY + 4, 140, { size: 11, weight: 800, color: C.navy, id: 'reg-k' });
  const rx0 = 158, rw = (W - rx0 - M) / D.regions.length;
  D.regions.forEach((r, i) => {
    const n = all.filter((s) => s.reg === r.key).length;
    ctx.fillStyle = r.col;
    INK.round(rx0 + i * rw + 2, rY, rw - 4, 20, 3); ctx.fill();
    INK.box('pill', rx0 + i * rw + 2, rY, rw - 4, 20, 'tab' + i, r.name);
    INK.line(`${r.name}  ${n}`, rx0 + i * rw + 6, rY + 3, rw - 12, { size: 12, weight: 800, color: '#fff', align: 'center', owner: 'tab' + i, id: 'tab' + i });
  });

  // ---------- story cards ----------
  function badge(conf, xr, y, owner) {
    return INK.pill(conf, xr, y, 15, { size: 8, weight: 800, color: '#fff', bg: BADGE[conf], right: true, pad: 5, id: owner + ':badge' });
  }

  function numberDisc(n, x, y, r) {
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    INK.box('pill', x - r, y - r, 2 * r, 2 * r, 'disc' + n, '#' + n);
    INK.line(String(n), x - r, y - r * 0.62, 2 * r, { size: r * 1.15, weight: 800, color: '#fff', align: 'center', owner: 'disc' + n, id: 'disc' + n });
  }

  /** One card: scene on top, its tag pill in the scene's top-right corner, then kicker, headline, text, sources. */
  function card(s, x, y, w, h, big) {
    const reg = regionOf[s.reg];
    const id = 'card' + s.n;
    ctx.fillStyle = C.card; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = C.rule; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.fillStyle = reg.col; ctx.fillRect(x, y, w, 3);
    const sh = big ? 104 : 50;
    // the scene keeps out of the tag (top right) and the number disc (top left): it gets those corners as no-text zones
    const tagH = big ? 20 : 16;
    const tagW = INK.width(s.tag, big ? 12 : 10, { weight: 800 }) + (big ? 16 : 12);
    const scene = { x, y: y + 3, w, h: sh, keepOut: [{ x: x + w - tagW - 4, y: y + 3, w: tagW + 4, h: tagH + 6 }, { x, y: y + 3, w: big ? 36 : 28, h: big ? 36 : 28 }] };
    ctx.save();
    ctx.beginPath(); ctx.rect(scene.x, scene.y, scene.w, scene.h); ctx.clip();
    const draw = window.SCENES[s.scene];
    if (!draw) window.OVERFLOW.push(`missing scene ${s.scene}`);
    else draw(ctx, scene, s);
    ctx.restore();
    INK.box('art', scene.x, scene.y, scene.w, scene.h);
    INK.pill(s.tag, x + w - 4, y + 7, tagH, { size: big ? 12 : 10, weight: 800, color: '#fff', bg: C.red, right: true, r: 3, pad: big ? 8 : 6, id: id + ':tag' });
    numberDisc(s.n, x + (big ? 17 : 13), y + (big ? 19 : 15), big ? 13 : 10);

    const px = x + (big ? 10 : 7), pw = w - (big ? 20 : 14);
    let cy = y + 3 + sh + (big ? 7 : 5);
    INK.line(`${s.place} · ${s.field}`, px, cy, pw, { size: big ? 10.5 : 9, min: 8, weight: 800, color: reg.col, id: id + ':kick' });
    cy += big ? 15 : 11;
    cy += INK.block(s.head, px, cy, pw, 2, { size: big ? 21 : 14, min: big ? 18.5 : 12.5, weight: 800, family: INK.serif, color: C.ink, lh: 1.06, id: id + ':head' }).h + (big ? 6 : 3);
    const footY = y + h - (big ? 20 : 18);
    cy += INK.block(s.sub, px, cy, pw, big ? 2 : 3, { size: big ? 12.5 : 10, min: big ? 11.5 : 9, color: '#2c3440', lh: 1.17, id: id + ':sub' }).h + 5;
    // footer: sources at the left, the confidence badge at the right; the sources get only the room left of the badge
    ctx.strokeStyle = '#e3ddcf'; ctx.beginPath(); ctx.moveTo(px, footY - 3); ctx.lineTo(px + pw, footY - 3); ctx.stroke();
    const bw = badge(s.conf, x + w - (big ? 8 : 5), footY, id);
    INK.line(s.src.join(' · '), px, footY + 3, pw - bw - 6, { size: big ? 10 : 9, min: 7.5, weight: 700, family: INK.narrow, color: C.mute, id: id + ':src' });
  }

  const hY = rY + 26, hH = 242, hW = (W - 2 * M - 2 * 8) / 3;
  D.stories.slice(0, 3).forEach((s, i) => card(s, M + i * (hW + 8), hY, hW, hH, true));
  const cW = (W - 2 * M - 4 * 7) / 5, cH = 158;
  const rowA = hY + hH + 6, rowB = rowA + cH + 6;
  D.stories.slice(3, 8).forEach((s, i) => card(s, M + i * (cW + 7), rowA, cW, cH, false));
  D.stories.slice(8, 13).forEach((s, i) => card(s, M + i * (cW + 7), rowB, cW, cH, false));

  // ---------- locator map ----------
  const mY = rowB + cH + 6, mH = 140, mW = 214;
  ctx.fillStyle = C.card; ctx.fillRect(M, mY, mW, mH);
  ctx.strokeStyle = C.rule; ctx.strokeRect(M + 0.5, mY + 0.5, mW - 1, mH - 1);
  INK.line('WHERE IT HAPPENED', M + 7, mY + 5, 150, { size: 12, weight: 800, family: INK.serif, color: C.red, id: 'map-k' });
  const pinned = D.stories.filter((s) => typeof s.lat === 'number');
  INK.line(`${pinned.length} pins · #1–${D.stories.length}`, M + mW - 87, mY + 7, 80, { size: 9, color: C.mute, align: 'right', id: 'map-n' });
  const map = { x: M + 6, y: mY + 22, w: mW - 12, h: mH - 28 };
  ctx.fillStyle = '#dbe7f0'; ctx.fillRect(map.x, map.y, map.w, map.h);
  const G = window.GEO;
  const P = (lon, lat) => [map.x + ((lon + 180) / 360) * map.w, map.y + ((G.latTop - lat) / (G.latTop - G.latBottom)) * map.h];
  ctx.save(); ctx.beginPath(); ctx.rect(map.x, map.y, map.w, map.h); ctx.clip();
  ctx.fillStyle = '#c9c0a8'; ctx.strokeStyle = '#a99f86'; ctx.lineWidth = 0.6;
  for (const ring of G.land) {
    ctx.beginPath();
    ring.forEach(([lo, la], i) => { const [px, py] = P(lo, la); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  INK.box('art', map.x, map.y, map.w, map.h);
  // pins: nudge apart pins that would overlap, with a leader line to the true spot
  const placed = [];
  pinned.forEach((s) => {
    const [px, py] = P(s.lon, s.lat);
    let qx = px, qy = py;
    for (let k = 0; k < 24 && placed.some((p) => Math.hypot(p[0] - qx, p[1] - qy) < 13); k++) {
      const a = k * 2.4; qx = px + Math.cos(a) * (8 + k * 1.2); qy = py + Math.sin(a) * (8 + k * 1.2);
    }
    qx = Math.min(Math.max(qx, map.x + 7), map.x + map.w - 7); qy = Math.min(Math.max(qy, map.y + 7), map.y + map.h - 7);
    placed.push([qx, qy]);
    if (qx !== px || qy !== py) { ctx.strokeStyle = C.red; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(qx, qy); ctx.stroke(); }
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(px, py, 1.6, 0, 7); ctx.fill();
    ctx.fillStyle = regionOf[s.reg].col; ctx.beginPath(); ctx.arc(qx, qy, 6.3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.font = INK.font(s.n > 9 ? 7.5 : 8.5, { weight: 800 }); ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText(String(s.n), qx, qy + 3); ctx.textAlign = 'left';
  });

  // ---------- also on this day ----------
  const aX = M + mW + 7, aW = W - aX - M;
  ctx.fillStyle = C.navy; ctx.fillRect(aX, mY, aW, mH);
  INK.line(`ALSO ON ${D.weekday.toUpperCase()} ${D.dayMonth.toUpperCase()}`, aX + 9, mY + 5, 330, { size: 12, weight: 800, family: INK.serif, color: C.gold, id: 'also-k' });
  const first = D.stories.length + 1;
  INK.line(`${D.also.length} MORE · #${first}–${first + D.also.length - 1} · ALL SOURCED`, aX + aW - 309, mY + 7, 300, { size: 9.5, weight: 700, color: '#c9d3e2', align: 'right', id: 'also-n' });
  const per = Math.ceil(D.also.length / 3), colW = (aW - 18) / 3;
  D.also.forEach((s, i) => {
    const col = Math.floor(i / per), row = i % per;
    const x = aX + 9 + col * colW, y = mY + 23 + row * 12.8;
    const n = first + i;
    INK.line(String(n), x, y, 16, { size: 9.5, weight: 800, color: C.gold, id: 'an' + n });
    const cw = INK.line(s.place, x + 16, y, 60, { size: 9.5, weight: 800, family: INK.narrow, color: '#9fc0ea', id: 'ap' + n });
    const so = { size: 7.5, weight: 700, family: INK.narrow };
    const srcW = INK.width(s.src[0], 7.5, so) + 2;
    INK.line(s.head, x + 20 + cw, y, colW - cw - 30 - srcW, { size: 10.5, min: 9, family: INK.narrow, color: '#fff', id: 'ah' + n });
    INK.line(s.src[0], x + colW - srcW - 8, y + 2, srcW, { ...so, color: '#8ea0ba', id: 'as' + n });
  });

  // ---------- DATE CHECK ----------
  const dY = mY + mH + 6, dH = H - dY - 22;
  ctx.fillStyle = '#fbe9e4'; ctx.fillRect(M, dY, W - 2 * M, dH);
  ctx.strokeStyle = C.red; ctx.lineWidth = 1.5; ctx.strokeRect(M + 0.75, dY + 0.75, W - 2 * M - 1.5, dH - 1.5);
  INK.line('DATE CHECK', M + 8, dY + 4, 110, { size: 12, weight: 800, family: INK.serif, color: C.red, id: 'dc-k' });
  INK.line(`NOT ${D.dayShort.toUpperCase()} · LEFT OUT`, M + 8, dY + 19, 110, { size: 8.5, weight: 800, color: C.red, id: 'dc-k2' });
  INK.block(D.dateCheck.join(' · '), M + 128, dY + 4, W - 2 * M - 136, 2, { size: 10.5, min: 9, color: C.ink, lh: 1.25, id: 'datecheck' });

  // ---------- footer legend ----------
  const fY = H - 18;
  INK.line(D.footer, M + 4, fY + 2, 560, { size: 9, min: 8, color: C.mute, id: 'foot' });
  let lx = W - M - 4;
  [['REPORTED', '1 outlet'], ['OFFICIAL', 'official statement'], ['CONFIRMED', '2+ outlets']].forEach(([k, v]) => {
    const vw = INK.width(v, 9, {});
    INK.line(v, lx - vw, fY + 2, vw + 1, { size: 9, color: C.mute, id: 'leg' + k });
    lx -= vw + 5;
    lx -= badge(k, lx, fY, 'leg' + k) + 12;
  });

  window.COLLISIONS = INK.collisions();
  window.RENDERED = true;
})();
