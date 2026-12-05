// One-day world news image for Friday 4 December 2026.
// The picture is drawn by build.mjs from data/stories.json (see render.sh); this program ships the rendered file.
import { copyFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const picture = join(import.meta.dirname, 'entry.png');
const target = join(outDir, 'entry.png');
const size = statSync(picture).size;
if (size > 1048576) throw new Error(`entry.png is ${size} bytes, over the 1 MiB limit`);
copyFileSync(picture, target);
console.log(`entry.png written (${size} bytes)`);
