// Optimisation des photos : _originaux/<dossier>/NN.(jpg|png|webp)
//   → public/img/<dossier>/<dossier>-NN-{480,960,1600}.{avif,webp}
//   (+ 2400 pour les couvertures de projets et héros de pages dont l’original dépasse 1600 px)
// + src/data/images.json  { "<dossier>/NN": { w, h, srcW, wide? } }
// Incrémental. Usage : npm run images  [-- <dossier> pour n'en traiter qu'un]
import sharp from 'sharp';
import { readdirSync, mkdirSync, statSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SRC = '_originaux', OUT = 'public/img', DATA = 'src/data/images.json';
const WIDTHS = [480, 960, 1600];
const WIDE = 2400;
const LIMIT = { 480: 80_000, 960: 120_000, 1600: 220_000, 2400: 340_000 };
const IMG = /^(\d{2})\.(jpe?g|png|webp)$/i;
sharp.concurrency(2);

// Couvertures de projets (champ image:, sinon photos/00) et héros de pages (champ hero:) :
// seules images autorisées à recevoir une variante 2400 px.
function heroRefs() {
  const refs = new Set();
  for (const lang of ['fr', 'ru']) {
    for (const coll of ['pages', 'projets']) {
      const dir = join('src', lang, coll);
      if (!existsSync(dir)) continue;
      for (const f of readdirSync(dir).filter(f => f.endsWith('.html'))) {
        const txt = readFileSync(join(dir, f), 'utf8');
        const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
        if (!m) continue;
        const fm = {};
        m[1].split(/\r?\n/).forEach(l => { const i = l.indexOf(':'); if (i > 0 && !l.trim().startsWith('#')) fm[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
        if (coll === 'projets') {
          const key = f.slice(0, -5);
          refs.add(fm.image || `${fm.photos || key}/00`);
        } else if (fm.hero) refs.add(fm.hero);
      }
    }
  }
  return refs;
}
const HEROES = heroRefs();

const data = existsSync(DATA) ? JSON.parse(readFileSync(DATA, 'utf8')) : {};
const only = process.argv[2];
const mtime = f => (existsSync(f) ? statSync(f).mtimeMs : 0);
let done = 0, skipped = 0;

// Encode un buffer brut dans un format, en baissant la qualité par paliers jusqu’à tenir sous la cible.
async function encode(raw, limit, format) {
  const opt = format === 'avif'
    ? { start: 52, step: 4, min: 36, effort: 3 }
    : { start: 76, step: 6, min: 36, effort: 5 };
  const input = () => sharp(raw.data, { raw: { width: raw.width, height: raw.height, channels: raw.channels } });
  let q = opt.start, buf;
  for (;;) {
    buf = format === 'avif'
      ? await input().avif({ quality: q, effort: opt.effort }).toBuffer()
      : await input().webp({ quality: q, effort: opt.effort }).toBuffer();
    if (buf.length <= limit || q <= opt.min) break;
    q = Math.max(opt.min, q - opt.step);
  }
  return { buf, q };
}

for (const dir of readdirSync(SRC).filter(d => !only || d === only)) {
  if (dir.startsWith('_') || !statSync(join(SRC, dir)).isDirectory()) continue; // _dossier = en attente
  mkdirSync(join(OUT, dir), { recursive: true });
  for (const f of readdirSync(join(SRC, dir)).sort()) {
    const m = f.match(IMG); if (!m) continue;
    const n = m[1], key = `${dir}/${n}`, input = join(SRC, dir, f);
    const out = (w, ext) => join(OUT, dir, `${dir}-${n}-${w}.${ext}`);
    const meta = await sharp(input, { limitInputPixels: false }).metadata();
    const swap = meta.orientation >= 5 && meta.orientation <= 8;
    const srcW = swap ? meta.height : meta.width;
    const srcH = swap ? meta.width : meta.height;
    const wide = HEROES.has(key) && srcW > 1600;
    const widths = wide ? [...WIDTHS, WIDE] : WIDTHS;
    const files = widths.flatMap(w => [out(w, 'avif'), out(w, 'webp')]);
    if (data[key] && typeof data[key].srcW === 'number' && !!data[key].wide === wide
      && files.every(p => mtime(p) > mtime(input))) { skipped++; continue; }

    // Décodage unique de l’original à la plus grande largeur utile, puis recadrage depuis ce buffer brut.
    const resized = await sharp(input, { limitInputPixels: false }).rotate()
      .resize({ width: wide ? WIDE : 1600, withoutEnlargement: true })
      .toColourspace('srgb')
      .raw().toBuffer({ resolveWithObject: true });
    const max = { data: resized.data, width: resized.info.width, height: resized.info.height, channels: resized.info.channels };
    async function rawAt(w) {
      if (max.width <= w) return max;
      const r = await sharp(max.data, { raw: { width: max.width, height: max.height, channels: max.channels } })
        .resize({ width: w, withoutEnlargement: true })
        .raw().toBuffer({ resolveWithObject: true });
      return { data: r.data, width: r.info.width, height: r.info.height, channels: r.info.channels };
    }

    for (const w of widths) {
      const raw = await rawAt(w);
      const limit = LIMIT[w];
      for (const ext of ['avif', 'webp']) {
        const { buf, q } = await encode(raw, limit, ext);
        if (buf.length > limit) console.warn(`⚠️  ${out(w, ext)} : ${Math.round(buf.length / 1000)} Ko (qualité ${q}, cible ${Math.round(limit / 1000)} Ko)`);
        writeFileSync(out(w, ext), buf);
      }
      if (w === 1600) data[key] = { w: raw.width, h: raw.height, srcW, ...(wide ? { wide: true } : {}) };
    }
    done++; console.log(`✓ ${key} (${srcW}×${srcH}${wide ? ', 2400' : ''})`);
  }
}
const sorted = Object.fromEntries(Object.entries(data).sort(([a], [b]) => a.localeCompare(b)));
mkdirSync('src/data', { recursive: true });
writeFileSync(DATA, JSON.stringify(sorted, null, 1) + '\n');
console.log(`✅ ${done} image(s) traitée(s), ${skipped} déjà à jour → ${DATA}`);
