// World News in One Page — Sunday 29 November 2026.
//
// The program ships the image beside it to the output directory as
// entry.png. Node 22, standard library only, no network. The grader runs
// it twice and both runs must write the same bytes; since the file is
// copied verbatim, they do.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The gate's limits: at most 1 MiB and 1024 by 1024 pixels.
const MAX_BYTES = 1048576;
const MAX_WIDTH = 1024;
const MAX_HEIGHT = 1024;

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const dest = join(outDir, 'entry.png');

const image = readFileSync(new URL('./entry.png', import.meta.url));

// Read width and height out of the PNG's IHDR chunk (bytes 16..24).
function pngSize(buf) {
  if (buf.length < 24) return null;
  if (!PNG_MAGIC.every((byte, i) => buf[i] === byte)) return null;
  if (buf.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const size = pngSize(image);
const faults = [];
if (size === null) faults.push('entry.png is not a PNG with an IHDR chunk');
if (image.length > MAX_BYTES) faults.push(`entry.png is ${image.length} bytes (max ${MAX_BYTES})`);
if (size !== null && (size.width > MAX_WIDTH || size.height > MAX_HEIGHT)) {
  faults.push(`entry.png is ${size.width}x${size.height} pixels (max ${MAX_WIDTH}x${MAX_HEIGHT})`);
}
if (faults.length > 0) {
  for (const fault of faults) console.error(fault);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(dest, image);

// Read the file back and make sure what landed is exactly what shipped.
const written = readFileSync(dest);
if (!written.equals(image)) {
  console.error('entry.png written to output does not match the shipped image');
  process.exit(1);
}
console.log(`wrote ${dest} (${image.length} bytes, ${size.width}x${size.height})`);
