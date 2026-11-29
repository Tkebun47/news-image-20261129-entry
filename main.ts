// World News in One Page — Sunday 29 November 2026.
// The program copies the image shipped beside it to /output/entry.png.
// Node 22, standard library only. Outside the grader's container,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, openSync, closeSync, fstatSync, readSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

const src = new URL('./entry.png', import.meta.url);
const dest = join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'entry.png');
copyFileSync(src, dest);

// Refuse (on stderr) an image past the gate's limits, so a local run shows it.
const fd = openSync(dest, 'r');
try {
  const size = fstatSync(fd).size;
  const head = Buffer.alloc(Math.min(size, 33));
  readSync(fd, head, 0, head.length, 0);
  const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const isPng = pngSig.every((v, i) => head[i] === v);
  const width = isPng ? head.readUInt32BE(16) : 0;
  const height = isPng ? head.readUInt32BE(20) : 0;
  const problems: string[] = [];
  if (!isPng) problems.push('entry.png is not a PNG');
  if (size > MAX_BYTES) problems.push(`entry.png is ${size} bytes (max ${MAX_BYTES})`);
  if (isPng && (width > MAX_SIDE || height > MAX_SIDE)) {
    problems.push(`entry.png is ${width}x${height} pixels (max ${MAX_SIDE}x${MAX_SIDE})`);
  }
  if (problems.length > 0) {
    for (const p of problems) console.error(p);
    process.exit(1);
  }
  console.log(`copied entry.png (${size} bytes, ${width}x${height}) to ${dest}`);
} finally {
  closeSync(fd);
}
