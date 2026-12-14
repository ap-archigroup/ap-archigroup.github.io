// Optimisation des photos : _originaux/<dossier>/NN.(jpg|png|webp) → public/img/<dossier>/<dossier>-NN-{480,960,1600}.webp
// + src/data/images.json  { "<dossier>/NN": { w, h } }  (dimensions de la sortie la plus grande)
// Incrémental. Usage : npm run images  [-- <dossier> pour n'en traiter qu'un]
import sharp from 'sharp';
import { readdirSync, mkdirSync, statSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SRC = '_originaux', OUT = 'public/img', DATA = 'src/data/images.json';
const WIDTHS = [480, 960, 1600];
const LIMIT = { 960: 120_000, 1600: 220_000 };
const IMG = /^(\d{2})\.(jpe?g|png|webp)$/i;
sharp.concurrency(2);

const data = existsSync(DATA) ? JSON.parse(readFileSync(DATA, 'utf8')) : {};
const only = process.argv[2];
const mtime = f => (existsSync(f) ? statSync(f).mtimeMs : 0);
let done = 0, skipped = 0;

for (const dir of readdirSync(SRC).filter(d => !only || d === only)) {
  if (dir.startsWith('_') || !statSync(join(SRC, dir)).isDirectory()) continue; // _dossier = en attente
  mkdirSync(join(OUT, dir), { recursive: true });
  for (const f of readdirSync(join(SRC, dir)).sort()) {
    const m = f.match(IMG); if (!m) continue;
    const key = `${dir}/${m[1]}`, input = join(SRC, dir, f);
    const out = w => join(OUT, dir, `${dir}-${m[1]}-${w}.webp`);
    if (data[key] && WIDTHS.every(w => mtime(out(w)) > mtime(input))) { skipped++; continue; }
    const meta = await sharp(input, { limitInputPixels: false }).metadata();
    for (const w of WIDTHS) {
      let q = 72, buf;
      do {
        buf = await sharp(input, { limitInputPixels: false }).rotate()
          .resize({ width: w, withoutEnlargement: true })
          .webp({ quality: q, effort: 5 }).toBuffer();
        q -= 8;
      } while (LIMIT[w] && buf.length > LIMIT[w] && q >= 48);
      if (LIMIT[w] && buf.length > LIMIT[w]) console.warn(`⚠️  ${out(w)} : ${Math.round(buf.length / 1000)} Ko`);
      writeFileSync(out(w), buf);
      if (w === 1600) { const i = await sharp(buf).metadata(); data[key] = { w: i.width, h: i.height }; }
    }
    done++; console.log(`✓ ${key} (${meta.width}×${meta.height})`);
  }
}
const sorted = Object.fromEntries(Object.entries(data).sort(([a], [b]) => a.localeCompare(b)));
mkdirSync('src/data', { recursive: true });
writeFileSync(DATA, JSON.stringify(sorted, null, 1) + '\n');
console.log(`✅ ${done} image(s) traitée(s), ${skipped} déjà à jour → ${DATA}`);
