// main.ts — entry program for make.fun news-image-20261205: "Sum up 5 December's world news in one image".
//
// The image, entry.png beside this file, is a 1024×1024 front page of Saturday 5 December 2026 (UTC day) drawn by this
// repository's own canvas code in page/ (see README.md and tools/render.sh). The grader runs this program with no
// network; it checks entry.png against the gate's rules and writes it, byte for byte, to /output/entry.png.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';

const LIMITS = { maxBytes: 1_048_576, maxWidth: 1024, maxHeight: 1024 };

const png = readFileSync(new URL('./entry.png', import.meta.url));
const problems = checkPng(png);
writeFileSync(join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'entry.png'), png);
if (problems.length) for (const p of problems) console.error('main.ts: entry.png ' + p);
else console.log(`main.ts: wrote entry.png (${png.length} bytes, whole PNG within the gate's limits)`);

/**
 * Every way `b` falls short of a whole PNG within LIMITS: signature, chunk CRCs, IHDR size, IEND last, and image data
 * that inflates to exactly the bytes its header describes (the gate's "the image data its header describes").
 */
function checkPng(b: Buffer): string[] {
  const out: string[] = [];
  if (b.length > LIMITS.maxBytes) out.push(`is ${b.length} bytes (max ${LIMITS.maxBytes})`);
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 8 || !sig.every((v, i) => b[i] === v)) return [...out, 'has no PNG signature'];
  let at = 8;
  let ended = false;
  let first = true;
  let header: { w: number; h: number; depth: number; colour: number; interlace: number } | null = null;
  const idat: Buffer[] = [];
  while (at < b.length) {
    if (at + 12 > b.length) { out.push(`has a truncated chunk at byte ${at}`); break; }
    const len = b.readUInt32BE(at);
    const type = b.toString('latin1', at + 4, at + 8);
    if (at + 12 + len > b.length) { out.push(`chunk ${type} runs past the end of the file`); break; }
    const crc = b.readUInt32BE(at + 8 + len);
    if (crc32(b.subarray(at + 4, at + 8 + len)) !== crc) out.push(`chunk ${type} at byte ${at} has a bad CRC`);
    if (first) {
      if (type !== 'IHDR') out.push('does not start with IHDR');
      else {
        const w = b.readUInt32BE(at + 8), h = b.readUInt32BE(at + 12);
        if (w < 1 || h < 1 || w > LIMITS.maxWidth || h > LIMITS.maxHeight) out.push(`is ${w}x${h} pixels (max ${LIMITS.maxWidth}x${LIMITS.maxHeight})`);
        header = { w, h, depth: b[at + 16]!, colour: b[at + 17]!, interlace: b[at + 20]! };
      }
      first = false;
    }
    if (type === 'IDAT') idat.push(b.subarray(at + 8, at + 8 + len));
    at += 12 + len;
    if (type === 'IEND') { ended = true; break; }
  }
  if (!ended) out.push('has no IEND chunk');
  if (!idat.length) return [...out, 'has no image data (IDAT)'];
  if (header && header.interlace === 0) {
    // channels per colour type: grey 1, RGB 3, palette 1, grey+alpha 2, RGBA 4; each row starts with a filter byte
    const channels = ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 } as Record<number, number>)[header.colour];
    if (!channels) out.push(`has an unknown colour type ${header.colour}`);
    else {
      const expected = header.h * (1 + Math.ceil((header.w * channels * header.depth) / 8));
      try {
        const raw = inflateSync(Buffer.concat(idat));
        if (raw.length !== expected) out.push(`image data inflates to ${raw.length} bytes, header describes ${expected}`);
      } catch (e) {
        out.push(`image data does not inflate (${(e as Error).message})`);
      }
    }
  }
  return out;
}

/** CRC-32 (ISO-HDLC), as PNG chunks use it. */
function crc32(data: Uint8Array): number {
  let c = ~0 >>> 0;
  for (const byte of data) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
}
