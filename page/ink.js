// ink.js — typesetting for the front page: fonts, text fitting and an audit of every text and pill drawn.
// Each text gets a preferred and a minimum size. It shrinks from one to the other to fit its box; if it still does not
// fit at the minimum it is cut with an ellipsis and logged in window.OVERFLOW. Every text box and pill is recorded in
// window.BOXES, so an audit can prove that no text runs under a pill, a tag or another text.
'use strict';

window.OVERFLOW = [];
window.SHRUNK = [];
window.BOXES = [];

const INK = {
  serif: '"Noto Serif", "DejaVu Serif", serif',
  sans: '"Noto Sans", "DejaVu Sans", sans-serif',
  narrow: '"Liberation Sans Narrow", "Nimbus Sans Narrow", "Noto Sans", sans-serif',
  ctx: null,

  font(size, opts = {}) {
    const fam = opts.family || INK.sans;
    return `${opts.italic ? 'italic ' : ''}${opts.weight || 400} ${size}px ${fam}`;
  },

  width(text, size, opts) {
    INK.ctx.font = INK.font(size, opts);
    return INK.ctx.measureText(text).width;
  },

  /** Greedy word wrap of `text` to `w` px at `size`; returns lines. */
  wrap(text, w, size, opts) {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    for (const word of words) {
      const t = cur ? cur + ' ' + word : word;
      if (!cur || INK.width(t, size, opts) <= w) cur = t;
      else { lines.push(cur); cur = word; }
    }
    if (cur) lines.push(cur);
    return lines;
  },

  /** Records a rectangle for the audit. kind: 'text' | 'pill' | 'art'. owner groups a pill with its own label. */
  box(kind, x, y, w, h, owner, what) {
    window.BOXES.push({ kind, x, y, w, h, owner: owner || null, what: what || '' });
  },

  /**
   * Fits `text` into the box (x, y, w, maxLines) and draws it. Size goes from opts.size down to opts.min in 0.5 px
   * steps; returns the height used. Logs to SHRUNK when it went below opts.size, to OVERFLOW when it did not fit at min.
   */
  block(text, x, y, w, maxLines, opts) {
    const ctx = INK.ctx;
    const min = opts.min ?? opts.size;
    const lh = opts.lh ?? 1.18;
    let size = opts.size;
    let lines = INK.wrap(text, w, size, opts);
    while ((lines.length > maxLines || lines.some((l) => INK.width(l, size, opts) > w)) && size > min) {
      size = Math.max(min, size - 0.5);
      lines = INK.wrap(text, w, size, opts);
    }
    if (size < opts.size) window.SHRUNK.push(`${opts.id || text.slice(0, 30)}: ${opts.size}→${size}px`);
    if (lines.length > maxLines || lines.some((l) => INK.width(l, size, opts) > w)) {
      window.OVERFLOW.push(`${opts.id || ''} "${text.slice(0, 50)}" (needs ${lines.length} lines of ${maxLines} at ${size}px)`);
      lines = lines.slice(0, maxLines);
      let last = lines[maxLines - 1] || '';
      while (last && INK.width(last + '…', size, opts) > w) last = last.slice(0, -1);
      lines[maxLines - 1] = last + '…';
    }
    ctx.font = INK.font(size, opts);
    ctx.fillStyle = opts.color || '#1b1b1b';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    const step = size * lh;
    let maxW = 0;
    lines.forEach((l, i) => {
      ctx.fillText(l, x, y + size * 0.92 + i * step);
      maxW = Math.max(maxW, ctx.measureText(l).width);
    });
    const h = lines.length ? (lines.length - 1) * step + size * 1.12 : 0;
    INK.box('text', x, y, maxW, h, opts.owner, opts.id || text.slice(0, 24));
    return { h, size, lines: lines.length };
  },

  /** One line, shrunk to fit `w` (never wrapped). align: left | right | center. Returns the width drawn. */
  line(text, x, y, w, opts) {
    const ctx = INK.ctx;
    const min = opts.min ?? opts.size;
    let size = opts.size;
    while (INK.width(text, size, opts) > w && size > min) size = Math.max(min, size - 0.5);
    if (size < opts.size) window.SHRUNK.push(`${opts.id || text.slice(0, 30)}: ${opts.size}→${size}px`);
    let t = text;
    if (INK.width(t, size, opts) > w) {
      window.OVERFLOW.push(`${opts.id || ''} "${text.slice(0, 50)}" (one line, ${Math.round(INK.width(text, size, opts))} > ${Math.round(w)} px at ${size}px)`);
      while (t && INK.width(t + '…', size, opts) > w) t = t.slice(0, -1);
      t += '…';
    }
    ctx.font = INK.font(size, opts);
    ctx.fillStyle = opts.color || '#1b1b1b';
    ctx.textBaseline = 'alphabetic';
    const tw = ctx.measureText(t).width;
    const x0 = opts.align === 'right' ? x + w - tw : opts.align === 'center' ? x + (w - tw) / 2 : x;
    ctx.textAlign = 'left';
    ctx.fillText(t, x0, y + size * 0.92);
    INK.box('text', x0, y, tw, size * 1.12, opts.owner, opts.id || text.slice(0, 24));
    return tw;
  },

  /** A rounded pill with a centred label; returns its width. Its label is owned by the pill, so they may overlap. */
  pill(text, x, y, h, opts) {
    const ctx = INK.ctx;
    const size = opts.size;
    const pad = opts.pad ?? Math.round(h * 0.45);
    const tw = INK.width(text, size, opts);
    const w = Math.ceil(tw + pad * 2);
    const x0 = opts.right ? x - w : x;
    const id = 'pill:' + (opts.id || text) + ':' + window.BOXES.length;
    ctx.fillStyle = opts.bg;
    INK.round(x0, y, w, h, opts.r ?? h / 2);
    ctx.fill();
    if (opts.stroke) { ctx.strokeStyle = opts.stroke; ctx.lineWidth = 1; ctx.stroke(); }
    INK.box('pill', x0, y, w, h, id, text);
    INK.line(text, x0 + pad, y + (h - size * 1.12) / 2 + 0.5, tw + 1, { ...opts, owner: id, align: 'left' });
    return w;
  },

  round(x, y, w, h, r) {
    const ctx = INK.ctx;
    r = Math.min(r, h / 2, w / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },

  /** Every pair of boxes that collide: text over text, or text over a pill it does not belong to. */
  collisions() {
    const B = window.BOXES;
    const hit = (a, b) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
    const out = [];
    const cv = INK.ctx.canvas;
    for (const b of B) if (b.x < -0.5 || b.y < -0.5 || b.x + b.w > cv.width + 0.5 || b.y + b.h > cv.height + 0.5) out.push(`${b.kind} "${b.what}" runs off the page`);
    for (let i = 0; i < B.length; i++) {
      for (let j = i + 1; j < B.length; j++) {
        const a = B[i], b = B[j];
        if (a.kind === 'art' || b.kind === 'art') continue;
        if (a.kind === 'pill' && b.kind === 'pill') { if (hit(a, b)) out.push(`pill "${a.what}" × pill "${b.what}"`); continue; }
        if (a.owner && a.owner === b.owner) continue;
        if ((a.kind === 'pill' && b.owner === a.owner) || (b.kind === 'pill' && a.owner === b.owner)) continue;
        if (hit(a, b)) out.push(`${a.kind} "${a.what}" × ${b.kind} "${b.what}"`);
      }
    }
    return out;
  },
};

window.INK = INK;
