// Planche contact pour regarder des photos d’un coup (utile pour rédiger les LEGENDES).
// Usage : node tools/planche.mjs project planche.jpg <dossier>   |   node tools/planche.mjs covers planche.jpg
// Ne pas committer les planches générées.
import sharp from 'sharp';
import { readdirSync, existsSync } from 'node:fs';
const [,, mode, out, ...dirs] = process.argv; // mode=covers|project
const S = 300, items = [];
if (mode === 'covers') for (const d of readdirSync('public/img')) items.push([`public/img/${d}/${d}-00-480.webp`, d]);
else { const d = dirs[0]; for (const f of readdirSync(`public/img/${d}`).filter(f => f.endsWith('-480.webp')).sort()) items.push([`public/img/${d}/${f}`, f.match(/-(\d\d)-480/)[1]]); }
const cols = 5, rows = Math.ceil(items.length / cols);
const comps = [];
for (const [i, [f, label]] of items.entries()) {
  if (!existsSync(f)) continue;
  const x = (i % cols) * S, y = Math.floor(i / cols) * (S + 24);
  comps.push({ input: await sharp(f).resize(S, S, { fit: 'contain', background: '#fff' }).toBuffer(), left: x, top: y });
  comps.push({ input: Buffer.from(`<svg width="${S}" height="24"><text x="4" y="17" font-size="${mode==='covers'?11:16}" font-family="Arial">${label}</text></svg>`), left: x, top: y + S });
}
await sharp({ create: { width: cols * S, height: rows * (S + 24), channels: 3, background: '#fff' } }).composite(comps).jpeg({ quality: 70 }).toFile(out);
console.log(out);
