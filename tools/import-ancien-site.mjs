// Import unique des photos de l'ancien site vers _originaux/<slug>/NN.ext
// Usage : node tools/import-ancien-site.mjs <chemin/vers/ancien-depot>
// (ancien dépôt : git@github.com:ap-archigroup/ap-archigroup.github.io.git)
// Ne réécrit pas un dossier _originaux/<slug> déjà présent.
import { readdirSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const src = process.argv[2];
if (!src) { console.error('Usage : node tools/import-ancien-site.mjs <ancien-depot>'); process.exit(1); }
const base = join(src, 'projects', 'list_of_projects');

// nouveau slug → dossiers de l'ancien site (fusionnés dans cet ordre)
const MAP = {
  'reamenagement-maison-palaiseau': ['Palaiseau-Maison-2022'],
  'renovation-appartement-massy': ['Massy-Appartement-2022'],
  'surelevation-maison-massy': ['Massy-Maison-Extension'],
  'extension-surelevation-maison-fontenay-aux-roses': ['Fontenay aux roses-2023'],
  'extension-maison-piscine-la-celle-saint-cloud': ['La Celle Saint Cloud Wiem-2023'],
  'reamenagement-appartement-asnieres-sur-seine': ['Asnieres-Appartement-2022'],
  'cafe-ocean-tree-antony': ['Ocean-Tree-2016', 'Ocean-Tree-V2-2015', 'Ocean-Tree-V1-2015'],
  'renovation-maison-massy-2014': ['Massy-Renovation-2014'],
  'architecture-interieure-massy': ['Massy-Design-2015'],
  'architecture-interieure-antony': ['Antony-Design-2015'],
  'surelevation-extension-maison-seine-et-marne': ['Seine-et-Marne-Maison'],
  'renovation-extension-nogent-sur-marne': ['Nogent-sur-Marne-2014'],
  'renovation-appartement-paris': ['Paris-Renovation-2011'],
  'agence-immobiliere-vincennes': ['Agence-Charles-V-Vincennes'],
  'surelevation-extension-villa-eze': ['Eze-Villa'],
  'villa-la-tranche-sur-mer': ['Tranche-sur-mer-Exterieurs', 'Tranche-sur-mer-Interieurs', 'Tranche-sur-mer-V1'],
  'appartement-nice': ['Nice-Appartement-2016', 'Nice-Design-2016'],
  'concours-pistes-michelin-clermont-ferrand': ['Pistes Michelin 3D-2025'],
  'concours-auberge-jeunesse-syracuse': ['Ceracuse-2022'],
  'renovation-saint-ouen': ['Saint-Ouen-2012'],
  'chambre-hotel-londres': ['Parc-Hotel-Londres'],
  // À confirmer par la cliente avant publication (voir TODO.md) :
  'hotel-iles-kouriles': ['Hotel-Itouroup-2022'],
};

const IMG = /\.(jpe?g|png|webp)$/i;
const num = f => parseInt(f, 10);
for (const [slug, folders] of Object.entries(MAP)) {
  const out = join('_originaux', slug);
  if (existsSync(out)) { console.log(`= ${slug} (déjà présent)`); continue; }
  mkdirSync(out, { recursive: true });
  let n = 0;
  folders.forEach((folder, fi) => {
    const dir = join(base, folder);
    const files = readdirSync(dir).filter(f => IMG.test(f));
    const preview = files.find(f => /^preview\./i.test(f));
    if (fi === 0 && preview) copyFileSync(join(dir, preview), join(out, '00' + extname(preview).toLowerCase()));
    files.filter(f => !/^preview\./i.test(f)).sort((a, b) => num(a) - num(b) || a.localeCompare(b))
      .forEach(f => copyFileSync(join(dir, f), join(out, String(++n).padStart(2, '0') + extname(f).toLowerCase())));
  });
  console.log(`+ ${slug} : ${n} photos`);
}
