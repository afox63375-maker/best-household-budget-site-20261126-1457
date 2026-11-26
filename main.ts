// SakuKeluarga — hand-in program (Node 22, standard library only).
//
// What it does: copies this repository's app/ (the static household budget
// site) and screenshots/ (real renders of that site) into the output
// directory, then writes output/dossier.json with the vendored make.fun
// library. The grader runs this program twice and requires both runs to
// write the same bytes; everything here is deterministic — no dates, no
// random values, files copied in directory order.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Where the repository lives (this file's directory) and where the entry goes.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, as the kit's RULES.txt states them: at most 4
// screenshots of 256 KiB each, app/ at most 993 files and directories and
// 16 MiB, and the dossier text at most 160 KiB.
const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function mustExist(path, what) {
  if (!existsSync(path)) throw new Error('missing ' + what + ': ' + path);
}

function countFiles(dir) {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += statSync(p).isDirectory() ? countFiles(p) : 1;
  }
  return n;
}

// 1. The site itself, exactly as it ships in the repository.
mustExist(join(repoRoot, 'app', 'index.html'), 'app/index.html');
mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });

// 2. The screenshots of the site running, first by name is the cover.
mustExist(join(repoRoot, 'screenshots'), 'screenshots/');
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

// 3. The dossier the judge reads, byte for byte what the library writes.
const dossier = buildDossier(outDir, DOSSIER_OPTIONS);
writeFileSync(join(outDir, 'dossier.json'), dossier);

// 4. A short summary on stdout so a local run can be eyeballed. The
// numbers are plain counts of what was copied, so they are the same on
// every run and never change the bytes written above.
const appFiles = countFiles(join(outDir, 'app'));
const shotFiles = readdirSync(join(outDir, 'screenshots')).filter((n) => !n.startsWith('.'));
console.log(
  'SakuKeluarga handed in: ' + appFiles + ' app files, ' + shotFiles.length +
  ' screenshots (' + shotFiles.join(', ') + '), dossier ' + dossier.length + ' bytes.',
);
