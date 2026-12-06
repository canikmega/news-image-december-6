// News-image entry: the image summing up Sunday 6 December 2026 was drawn
// at build time (an HTML/SVG layout rendered to PNG; see BUILD_NOTES.md),
// and this program only copies those bytes to the grader's output
// directory. Copying is deterministic, so both grader runs write the
// same file. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.png');
copyFileSync(source, target);

// The gate's limits, checked here so a bad image shows up before submit:
// a whole PNG of at most 1 MiB and 1024 by 1024 pixels. The size comes
// from the PNG header: 8 signature bytes, then the IHDR chunk whose
// width and height sit at offsets 16 and 20.
const bytes = readFileSync(target);
const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng =
  bytes.length >= 24 && signature.every((value, i) => bytes[i] === value);
const width = isPng ? bytes.readUInt32BE(16) : 0;
const height = isPng ? bytes.readUInt32BE(20) : 0;
if (!isPng || bytes.length > 1048576 || width > 1024 || height > 1024) {
  console.error(`entry.png fails the gate: ${bytes.length} bytes, ${width}x${height}, png=${isPng}`);
  process.exit(1);
}
console.error(`entry.png ok: ${bytes.length} bytes, ${width}x${height}`);
