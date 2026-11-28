/* main.ts — hands the household budget site in.
   Copies app/ and screenshots/ from this repository to /output (or
   $MAKEFUN_OUTPUT_DIR) and writes /output/dossier.json with buildDossier
   from vendor/makefun-frontend.ts. Node 22, standard library only.
   Deterministic: the same input files always give the same bytes. */

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const MAX_SHOT_BYTES = 262144;

/* Fail fast with a plain message when the screenshots break the gate,
   instead of letting buildDossier refuse with its own words. */
function checkScreenshots(): void {
  const dir = join(repoRoot, 'screenshots');
  const files = readdirSync(dir).filter((f) => !f.startsWith('.'));
  if (files.length < 3 || files.length > 4) {
    throw new Error(`main.ts: screenshots/ holds ${files.length} images, the gate wants 3 or 4`);
  }
  for (const f of files) {
    const size = statSync(join(dir, f)).size;
    if (size > MAX_SHOT_BYTES) {
      throw new Error(`main.ts: screenshots/${f} is ${size} bytes, over the 256 KiB cap`);
    }
  }
  console.log(`screenshots: ${files.length} images, all within 256 KiB`);
}

function copyTree(name: string): void {
  const src = join(repoRoot, name);
  const dst = join(outDir, name);
  if (!existsSync(src)) throw new Error(`main.ts: ${name}/ is missing from the repository`);
  cpSync(src, dst, { recursive: true });
}

checkScreenshots();
/* Never rmSync the output directory itself: the grader mounts /output
   as a volume, and removing a mount point fails with EBUSY. Only clear
   the contents this entry rewrites. */
mkdirSync(outDir, { recursive: true });
rmSync(join(outDir, 'app'), { recursive: true, force: true });
rmSync(join(outDir, 'screenshots'), { recursive: true, force: true });
rmSync(join(outDir, 'dossier.json'), { force: true });
copyTree('app');
copyTree('screenshots');

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
