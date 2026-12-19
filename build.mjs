// Générateur statique bilingue FR/RU, sans dépendance : node build.mjs → dist/
// Contenus : src/<lang>/<collection>/<cle>.html  (lang = fr|ru ; collection = pages|projets|conseils)
// Un même nom de fichier dans fr/ et ru/ = deux traductions de la même page (liens hreflang + bouton de langue).
import { readdirSync, readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';

const cfg = JSON.parse(readFileSync('site.config.json', 'utf8'));
const images = existsSync('src/data/images.json') ? JSON.parse(readFileSync('src/data/images.json', 'utf8')) : {};
const redirects = existsSync('src/data/redirects.json') ? JSON.parse(readFileSync('src/data/redirects.json', 'utf8')) : {};
const tpl = readFileSync('src/template.html', 'utf8');
const css = readFileSync('src/styles.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').trim();
const LANGS = ['fr', 'ru'];
const warnings = [];
const warn = m => warnings.push(m);

// ---------- Textes d'interface ----------
const T = {
  fr: { locale: 'fr_FR', prefix: '', projets: 'projets', conseils: 'conseils', home: 'Accueil', skip: 'Aller au contenu',
    tagline: 'Architecte DPLG · Massy', projectsTitle: 'Projets', adviceTitle: 'Conseils', similar: 'Projets similaires',
    more: 'Pour aller plus loin', author: `${cfg.name}, architecte à ${cfg.city}`, contactLine: 'Un projet ? Parlons-en',
    draft: 'Brouillon – non publié, invisible pour Google', photo: 'photo', menu: 'Navigation principale', crumbs: 'Fil d’Ariane',
    langName: 'Français', ordre: 'N° Ordre des architectes', siret: 'SIRET', legal: 'Mentions légales', zone: 'Massy, Palaiseau, Paris, Hauts-de-Seine et Essonne',
    seeService: 'Découvrir le service', viewAll: 'Tous les projets',
    cat: { maison: 'Maison', appartement: 'Appartement', commerce: 'Commerce', interieur: 'Architecture intérieure', concours: 'Concours' } },
  ru: { locale: 'ru_RU', prefix: '/ru', projets: 'proekty', conseils: 'sovety', home: 'Главная', skip: 'Перейти к содержанию',
    tagline: 'Архитектор DPLG · Масси, Франция', projectsTitle: 'Проекты', adviceTitle: 'Советы', similar: 'Похожие проекты',
    more: 'Читайте также', author: `Алина Пайет, архитектор в Масси (Франция)`, contactLine: 'Есть проект? Давайте обсудим',
    draft: 'Черновик – не опубликован', photo: 'фото', menu: 'Главное меню', crumbs: 'Навигация',
    langName: 'Русский', ordre: 'Регистрационный № (Ordre des architectes)', siret: 'SIRET', legal: 'Правовая информация', zone: 'Масси, Палезо, Париж, О-де-Сен и Эсон',
    seeService: 'Подробнее об услуге', viewAll: 'Все проекты',
    cat: { maison: 'Дом', appartement: 'Квартира', commerce: 'Коммерческий объект', interieur: 'Интерьер', concours: 'Конкурс' } },
};

// ---------- Utilitaires ----------
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const sub = (s, o) => s.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in o ? o[k] : m));
// Typographie : français = insécables avant ? ! ; : » et après « ; toutes langues = nombre + unité.
// N'agit que sur le texte, jamais à l'intérieur des balises ni des commentaires.
function typo(html, lang) {
  return String(html).split(/(<!--[\s\S]*?-->|<[^>]+>)/).map((part, i) => {
    if (i % 2) return part;
    let s = part.replace(/(\d)\s+(m²|m2|m|cm|km|%|€|ans|mois|jours|semaines|м²|м|лет|месяцев)(?=[\s.,;:!?)»]|$)/g, '$1 $2');
    if (lang === 'fr') s = s.replace(/'/g, '’').replace(/[ \t]+([?!;:»])/g, ' $1').replace(/«[ \t]+/g, '« ');
    return s;
  }).join('');
}
const words = html => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const abs = path => cfg.baseUrl + path;

// ---------- Chargement des contenus ----------
const COLL = { pages: 'page', projets: 'projet', conseils: 'article' };
const all = [];
for (const lang of LANGS) for (const [coll, type] of Object.entries(COLL)) {
  const dir = `src/${lang}/${coll}`;
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter(f => f.endsWith('.html'))) {
    const raw = readFileSync(join(dir, f), 'utf8');
    const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!m) throw new Error(`${dir}/${f} : front matter manquant`);
    const key = f.slice(0, -5);
    const p = { lang, type, coll, key, file: `${dir}/${f}`, body: m[2] };
    m[1].split(/\r?\n/).forEach(l => { const i = l.indexOf(':'); if (i > 0 && !l.trim().startsWith('#')) p[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
    p.slug ??= key === 'accueil' ? '' : key;
    p.related = (p.related || '').split(',').map(s => s.trim()).filter(Boolean);
    p.photosExclude = (p.photosExclude || '').split(',').map(s => s.trim()).filter(Boolean);
    p.draft = p.statut === 'brouillon';
    p.featured = p.featured === 'true';
    p.order = +(p.order || 99);
    const t = T[lang];
    p.path = type === 'projet' ? `${t.prefix}/${t.projets}/${p.slug}/`
      : type === 'article' ? `${t.prefix}/${t.conseils}/${p.slug}/`
      : `${t.prefix}/${p.slug}${p.slug ? '/' : ''}`;
    if (type === 'projet') { p.photos ||= key; p.image ||= `${p.photos}/00`; }
    for (const k of ['title', 'description', 'alt', 'nav', 'court', 'ville', 'mission']) if (p[k]) p[k] = typo(p[k], lang);
    all.push(p);
  }
}
const find = (lang, key, coll) => all.find(p => p.lang === lang && p.key === key && (!coll || p.coll === coll));
const twin = p => all.find(q => q.lang !== p.lang && q.key === p.key && q.coll === p.coll);
const live = p => !p.draft && p.noindex !== 'true';
const href = p => cfg.basePath + p.path;

// ---------- Images ----------
const imageWidths = (ref, wide = false) => {
  const d = images[ref], srcW = d.srcW || d.w;
  const list = wide && d.wide && srcW > 1600 ? [480, 960, 1600, 2400] : [480, 960, 1600];
  const out = [];
  for (const nominal of list) {
    const w = Math.min(nominal, srcW);
    if (out.length && out[out.length - 1].w === w) continue;
    out.push({ nominal, w });
  }
  return out;
};
const imgPath = (ref, nominal, ext) => {
  const [dir, n] = ref.split('/');
  return `${cfg.basePath}/img/${dir}/${dir}-${n}-${nominal}.${ext}`;
};
function picture(ref, alt, { sizes = '100vw', lazy = true, square = false, link = false, wide = false } = {}) {
  const d = images[ref];
  if (!d) { warn(`image inconnue « ${ref} » (lancer npm run images ?)`); return ''; }
  const vs = imageWidths(ref, wide);
  const set = ext => vs.map(v => `${imgPath(ref, v.nominal, ext)} ${v.w}w`).join(', ');
  const img = `<img src="${imgPath(ref, 960, 'webp')}" srcset="${set('webp')}" sizes="${sizes}" width="${d.w}" height="${d.h}" alt="${esc(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}${square ? ' class="sq"' : ''}>`;
  const pic = `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">${img}</picture>`;
  return link ? `<a href="${imgPath(ref, 1600, 'webp')}" class="zoom">${pic}</a>` : pic;
}
const preload = (ref, { wide = false, sizes = '100vw' } = {}) => {
  const d = images[ref]; if (!d) return '';
  const srcset = imageWidths(ref, wide).map(v => `${imgPath(ref, v.nominal, 'avif')} ${v.w}w`).join(', ');
  return `<link rel="preload" as="image" type="image/avif" imagesrcset="${srcset}" imagesizes="${sizes}" fetchpriority="high">`;
};
const galleryRefs = p => Object.keys(images).filter(k => k.startsWith(p.photos + '/') && !k.endsWith('/00') && k !== p.image && !p.photosExclude.includes(k)).sort();
function legends(p) {
  const out = {};
  const m = p.body.match(/<!--LEGENDES\s*([\s\S]*?)-->/);
  if (m) m[1].split(/\r?\n/).forEach(l => {
    const [n, alt, cap] = l.split('|').map(s => s && s.trim());
    if (n && alt) out[n.padStart(2, '0')] = { alt: typo(alt, p.lang), cap: cap ? typo(cap, p.lang) : '' };
  });
  return out;
}

// ---------- Blocs ----------
const meta = p => [p.ville && `${p.ville}${p.departement ? ` (${p.departement})` : ''}`, p.annee, T[p.lang].cat[p.categorie]].filter(Boolean).join(' · ');
const card = p => (inbound[p.lang + p.key] = (inbound[p.lang + p.key] || 0) + 1, `<li><a href="${href(p)}">${images[p.image] ? picture(p.image, p.alt || p.title, { sizes: '(min-width:960px) 31vw, (min-width:560px) 48vw, 100vw', square: true }) : ''}<span class="card-t">${esc(p.court || p.title)}</span><span class="card-m">${esc(meta(p))}</span></a></li>`);
const projectsOf = (lang, filter) => all.filter(p => p.lang === lang && p.type === 'projet' && live(p) && filter(p))
  .sort((a, b) => a.order - b.order || String(b.annee || '').localeCompare(String(a.annee || '')));
const articlesOf = lang => all.filter(p => p.lang === lang && p.type === 'article' && live(p)).sort((a, b) => String(b.date).localeCompare(String(a.date)));
const grid = list => list.length ? `<ul class="grid">${list.map(card).join('')}</ul>` : '';
const artList = list => list.length ? `<ul class="posts">${list.map(a => `<li><a href="${href(a)}"><span class="post-t">${esc(a.title)}</span><span class="post-d">${esc(a.description)}</span></a></li>`).join('')}</ul>` : '';

function shortcodes(p, body) {
  return body
    .replace(/<!--PROJETS(?::([\w=,-]+))?-->/g, (_, arg = '') => {
      const [k, v] = arg.split('=');
      return grid(projectsOf(p.lang, q => !arg ? true : k === 'featured' ? q.featured : k === 'categorie' ? q.categorie === v
        : k.split(',').includes(q.key)));
    })
    .replace(/<!--CONSEILS(?::(\d+))?-->/g, (_, n) => artList(articlesOf(p.lang).slice(0, n ? +n : undefined)))
    .replace(/<!--IMG:([\w-]+\/\d+)\|([^>]*?)-->/g, (_, ref, alt) => `<figure class="inline">${picture(ref, typo(alt, p.lang), { sizes: '(min-width:800px) 720px, 100vw', link: true })}</figure>`)
    .replace(/<!--IMGHERO-->/g, () => p.hero ? picture(p.hero, p.heroalt || p.title, { lazy: false, wide: true }) : '')
    .replace(/<!--LEGENDES[\s\S]*?-->/g, '');
}

// Liens internes : {{u:cle}} → URL de la page « cle » dans la langue courante (repli sur le français).
const inbound = {};
function links(p, body) {
  return body.replace(/\{\{u:([\w-]+)(#[\w-]+)?\}\}/g, (_, key, hash = '') => {
    const t = find(p.lang, key) || find('fr', key);
    if (!t) { warn(`${p.file} : lien {{u:${key}}} vers une page inconnue`); return '#'; }
    if (t !== p) inbound[t.lang + t.key] = (inbound[t.lang + t.key] || 0) + 1;
    return href(t) + hash;
  });
}

// ---------- Données structurées ----------
function jsonld(p, url) {
  const t = T[p.lang];
  const person = { '@type': 'Person', name: cfg.name, jobTitle: p.lang === 'ru' ? 'Архитектор DPLG' : cfg.jobTitle, url: cfg.baseUrl + '/',
    alumniOf: 'École nationale supérieure d’architecture de Versailles', knowsLanguage: cfg.languages };
  if (cfg.sameAs.length) person.sameAs = cfg.sameAs;
  const g = [];
  if (p.type === 'page' && (p.key === 'accueil' || p.key === 'contact')) {
    const biz = { '@context': 'https://schema.org', '@type': 'ProfessionalService', '@id': cfg.baseUrl + '/#agence',
      name: `${cfg.brand} – ${cfg.name}, ${p.lang === 'ru' ? 'архитектор' : 'architecte'}`, description: p.description, url, inLanguage: p.lang,
      telephone: '+33' + cfg.phone.replace(/\s/g, '').slice(1), email: cfg.email, image: abs('/img/og-default.jpg'),
      address: { '@type': 'PostalAddress', streetAddress: cfg.address, postalCode: cfg.postalCode, addressLocality: cfg.city, addressRegion: cfg.region, addressCountry: 'FR' },
      areaServed: cfg.areaServed.map(name => ({ '@type': 'City', name })), knowsLanguage: cfg.languages, founder: person };
    if (cfg.lat && cfg.lng) biz.geo = { '@type': 'GeoCoordinates', latitude: cfg.lat, longitude: cfg.lng };
    if (cfg.mapsUrl) biz.hasMap = cfg.mapsUrl;
    if (cfg.sameAs.length || cfg.googleBusinessUrl) biz.sameAs = [...cfg.sameAs, cfg.googleBusinessUrl].filter(Boolean);
    g.push(biz);
  }
  if (p.key === 'agence') g.push({ '@context': 'https://schema.org', ...person, '@type': 'Person', mainEntityOfPage: url });
  if (p.type === 'projet') g.push({ '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.title, description: p.description,
    url, inLanguage: p.lang, creator: person, ...(p.annee && { dateCreated: p.annee }),
    ...(p.ville && { locationCreated: { '@type': 'Place', name: p.ville } }),
    image: [p.image, ...galleryRefs(p)].filter(r => images[r]).map(r => imgUrl(r)) });
  if (p.type === 'article') g.push({ '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.description,
    inLanguage: p.lang, author: person, datePublished: p.date, dateModified: p.updated || p.date, mainEntityOfPage: url,
    image: p.image && images[p.image] ? imgUrl(p.image) : abs('/img/og-default.jpg') });
  if (p.slug !== '') {
    const trail = [[t.home, abs(t.prefix + '/')]];
    if (p.type === 'projet') trail.push([t.projectsTitle, abs(find(p.lang, 'projets')?.path || '/')]);
    if (p.type === 'article') trail.push([t.adviceTitle, abs(find(p.lang, 'conseils')?.path || '/')]);
    trail.push([p.title, url]);
    g.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  }
  return g.map(x => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join('\n');
}
const imgUrl = ref => { const [d, n] = ref.split('/'); return abs(`/img/${d}/${d}-${n}-1600.webp`); };

// ---------- Contrôles SEO ----------
const titles = {};
for (const p of all) {
  const id = p.file;
  if (p.title.length > 60) warn(`${id} : title de ${p.title.length} car. (≤ 60)`);
  const dl = (p.description || '').length;
  if (dl < 110 || dl > 160) warn(`${id} : description de ${dl} car. (110–160)`);
  if (!/^[a-z0-9-]*$/.test(p.slug)) warn(`${id} : slug « ${p.slug} » non conforme ([a-z0-9-])`);
  const tk = p.lang + p.title; if (titles[tk]) warn(`${id} : même title que ${titles[tk]}`); titles[tk] = id;
  if (live(p) && /<!--\s*À COMPLÉTER/.test(p.body)) warn(`${id} : contient encore des « À COMPLÉTER » (voir TODO.md)`);
  p.related.forEach(r => { const t = find(p.lang, r); if (!t) warn(`${id} : related inconnu « ${r} »`); else inbound[t.lang + t.key] = (inbound[t.lang + t.key] || 0) + 1; });
  if (p.type === 'article') {
    if (p.related.length < 2) warn(`${id} : moins de 2 « related »`);
    if (live(p) && words(p.body) < 700) warn(`${id} : ${words(p.body)} mots (≥ 700)`);
  }
  if (p.type === 'projet') {
    if (live(p) && words(p.body) < 250) warn(`${id} : ${words(p.body)} mots (≥ 250 pour un projet)`);
    const lg = legends(p), refs = galleryRefs(p);
    const missing = refs.filter(r => !lg[r.split('/')[1]]).length;
    if (missing) warn(`${id} : ${missing}/${refs.length} photo(s) sans légende/alt dans le bloc LEGENDES`);
    const alts = Object.values(lg).map(l => l.alt); if (new Set(alts).size !== alts.length) warn(`${id} : alt en double`);
    if (live(p) && !refs.length) warn(`${id} : aucune photo (dossier « ${p.photos} » absent de images.json)`);
  }
}

// ---------- Rendu ----------
function render(p) {
  const t = T[p.lang], url = abs(p.path), other = twin(p);
  let body = links(p, p.body);
  if (p.type === 'projet') {
    const lg = legends(p);
    const gal = galleryRefs(p).map((r, i) => {
      const n = r.split('/')[1], l = lg[n] || { alt: `${p.title} – ${t.photo} ${i + 1}`, cap: '' };
      return `<figure>${picture(r, l.alt, { sizes: '(min-width:960px) 50vw, 100vw', link: true })}${l.cap ? `<figcaption>${esc(l.cap)}</figcaption>` : ''}</figure>`;
    }).join('');
    if (!body.includes('<!--GALERIE-->')) body += '<!--GALERIE-->';
    body = body.replace('<!--GALERIE-->', `</div><div class="gallery">${gal}</div><div class="prose">`);
    const sim = projectsOf(p.lang, q => q !== p && q.categorie === p.categorie).slice(0, 3);
    const svc = p.service && (find(p.lang, p.service) || find('fr', p.service));
    body = `<article class="project"><header class="wrap head">
<nav class="crumbs" aria-label="${t.crumbs}"><a href="${cfg.basePath}${t.prefix}/">${t.home}</a> / <a href="${href(find(p.lang, 'projets') || find('fr', 'projets'))}">${t.projectsTitle}</a></nav>
<p class="label">${esc(meta(p))}</p><h1>${esc(p.title)}</h1>${p.mission ? `<p class="label">${esc(p.mission)}${p.surface ? ' · ' + esc(p.surface) : ''}</p>` : ''}</header>
${images[p.image] ? `<div class="hero-img">${picture(p.image, p.alt || p.title, { lazy: false, wide: true })}</div>` : ''}
<div class="wrap"><div class="prose">${shortcodes(p, body)}${svc ? `<p><a class="more-link" href="${href(svc)}">${t.seeService} : ${esc(svc.nav || svc.title)}</a></p>` : ''}</div></div>
${sim.length ? `<aside class="wrap section"><p class="label">${t.similar}</p>${grid(sim)}</aside>` : ''}</article>`;
  } else if (p.type === 'article') {
    const rel = p.related.map(r => find(p.lang, r)).filter(r => r && live(r)).map(r => `<li><a href="${href(r)}">${esc(r.title)}</a></li>`).join('');
    const contact = find(p.lang, 'contact') || find('fr', 'contact');
    body = `<article class="wrap prose article"><nav class="crumbs" aria-label="${t.crumbs}"><a href="${cfg.basePath}${t.prefix}/">${t.home}</a> / <a href="${href(find(p.lang, 'conseils') || find('fr', 'conseils'))}">${t.adviceTitle}</a></nav>
<h1>${esc(p.title)}</h1>${p.image ? `<figure class="lead">${picture(p.image, p.alt || p.title, { lazy: false, sizes: '(min-width:800px) 720px, 100vw' })}</figure>` : ''}
${shortcodes(p, body)}
<p class="author">${esc(t.author)}</p>
${rel ? `<aside class="more"><h2>${t.more}</h2><ul>${rel}</ul></aside>` : ''}
${contact ? `<p><a class="more-link" href="${href(contact)}">${t.contactLine}</a></p>` : ''}</article>`;
  } else body = shortcodes(p, body);
  if (p.draft) body = `<p class="draft">${t.draft}</p>` + body;

  const nav = all.filter(q => q.lang === p.lang && q.type === 'page' && q.nav && live(q)).sort((a, b) => a.order - b.order)
    .map(q => `<a href="${href(q)}"${q === p || (p.type === 'projet' && q.key === 'projets') || (p.type === 'article' && q.key === 'conseils') ? ' aria-current="page"' : ''}>${esc(q.nav)}</a>`).join('');
  const sw = LANGS.filter(l => l !== p.lang).map(l => {
    const target = other && live(other) ? other : find(l, 'accueil');
    return target ? `<a class="lang" href="${href(target)}" hreflang="${l}" lang="${l}" title="${T[l].langName}">${l.toUpperCase()}</a>` : '';
  }).join('');
  const alternates = other && live(other) && live(p)
    ? [p, other].map(q => `<link rel="alternate" hreflang="${q.lang}" href="${abs(q.path)}">`).join('') +
      `<link rel="alternate" hreflang="x-default" href="${abs((p.lang === 'fr' ? p : other).path)}">` : '';
  const legal = find(p.lang, 'mentions-legales') || find('fr', 'mentions-legales');
  // Pied de page : n’afficher que les informations professionnelles réellement fournies (voir TODO.md).
  const footPro = [cfg.ordreArchitectes && `${t.ordre} : ${cfg.ordreArchitectes}`, cfg.siret && `SIRET : ${cfg.siret}`]
    .filter(Boolean).map(esc).join('<br>');
  const ogimg = p.image && images[p.image] ? imgUrl(p.image) : abs('/img/og-default.jpg');
  const html = sub(tpl, {
    lang: p.lang, subset: p.lang === 'ru' ? 'cyrillic' : 'latin', css, nav, langswitch: sw, alternates, content: typo(body, p.lang), title: esc(p.title), description: esc(p.description),
    canonical: url, ogimage: ogimg, ogtype: p.type === 'article' ? 'article' : 'website', locale: t.locale,
    jsonld: jsonld(p, url), preload: p.type === 'projet' ? preload(p.image, { wide: true })
      : p.type === 'article' ? (p.image ? preload(p.image, { sizes: '(min-width:800px) 720px, 100vw' }) : '')
      : p.hero ? preload(p.hero, { wide: true }) : '',
    robots: live(p) ? 'index,follow,max-image-preview:large' : 'noindex,follow',
    home: `${cfg.basePath}${t.prefix}/`, tagline: t.tagline, skip: t.skip, menuLabel: t.menu,
    legal: legal ? `<a href="${href(legal)}">${t.legal}</a>` : '', ordreLabel: t.ordre, zone: t.zone, footPro: footPro ? `<p>${footPro}</p>` : '', ...VARS,
  });
  return sub(html, VARS); // second passage : variables écrites dans le contenu des pages
}
// Variables utilisables partout (gabarit et contenus) : {{phone}}, {{email}}, {{mapsUrl}}…
const VARS = {
  name: cfg.name, brand: cfg.brand, legalName: cfg.legalName || cfg.brand, phone: cfg.phone, phoneHref: '+33' + cfg.phone.replace(/\s/g, '').slice(1), email: cfg.email,
  address: cfg.address, postalCode: cfg.postalCode, city: cfg.city, ordre: cfg.ordreArchitectes || '—', siret: cfg.siret || '—',
  siren: cfg.siren || '', ape: cfg.ape || '', assurance: cfg.assurance || '',
  mapsUrl: cfg.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${cfg.address} ${cfg.postalCode} ${cfg.city}`)}`,
  year: String(new Date().getFullYear()), base: cfg.basePath,
};

// ---------- Écriture ----------
rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });
const write = (rel, s) => { const f = join('dist', rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); };
for (const p of all) write(join(p.path, 'index.html'), render(p));
for (const p of all.filter(p => p.type !== 'page' && live(p) && !inbound[p.lang + p.key]))
  warn(`${p.file} : page orpheline (aucun lien entrant via {{u:…}} ou related)`);

// Redirections des anciennes URL (meta refresh 0 s + canonical : traité comme une redirection permanente par Google)
for (const [from, to] of Object.entries(redirects)) {
  const target = abs(to), file = from.endsWith('.html') ? from : join(from, 'index.html');
  // Garde-fou : une redirection ne doit jamais écraser une vraie page (Windows ignore aussi la casse : /RU ≡ /ru)
  if (all.some(p => join(p.path, 'index.html').toLowerCase() === join('/', file).toLowerCase())) {
    warn(`redirects.json : « ${from} » écraserait une page du site, ignorée`); continue;
  }
  write(file,
    `<!doctype html><html lang="fr"><meta charset="utf-8"><title>Redirection</title><meta name="robots" content="noindex"><link rel="canonical" href="${target}"><meta http-equiv="refresh" content="0;url=${cfg.basePath}${to}"><p><a href="${cfg.basePath}${to}">${target}</a></p></html>`);
}

// 404
const p404 = find('fr', '404');
if (!p404) write('404.html', `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page introuvable</title><meta name="robots" content="noindex"><style>body{font:18px/1.6 system-ui,sans-serif;color:#363636;max-width:34rem;margin:15vh auto;padding:0 1.5rem}a{color:inherit}</style><h1>Page introuvable</h1><p>Cette page n’existe pas ou a été déplacée.</p><p><a href="${cfg.basePath}/">Accueil</a> · <a href="${cfg.basePath}/projets/">Projets</a> · <a href="${cfg.basePath}/ru/" lang="ru">Главная (RU)</a></p></html>`);

// Sitemap (avec images) et robots.txt
const sm = all.filter(live).map(p => {
  const imgs = p.type === 'projet' ? [p.image, ...galleryRefs(p)] : p.image ? [p.image] : p.hero ? [p.hero] : [];
  const alt = twin(p) && live(twin(p)) ? [p, twin(p)].map(q => `<xhtml:link rel="alternate" hreflang="${q.lang}" href="${abs(q.path)}"/>`).join('') : '';
  return `<url><loc>${abs(p.path)}</loc>${p.updated || p.date ? `<lastmod>${p.updated || p.date}</lastmod>` : ''}${alt}${imgs.filter(r => images[r]).map(r => `<image:image><image:loc>${imgUrl(r)}</image:loc></image:image>`).join('')}</url>`;
});
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sm.join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);

const n = l => all.filter(p => p.lang === l).length;
[...new Set(warnings)].forEach(w => console.warn('⚠️  ' + w));
console.log(`${warnings.length ? '⚠️ ' : '✅'} FR ${n('fr')} pages · RU ${n('ru')} pages · ${sm.length} URL dans le sitemap · ${new Set(warnings).size} avertissement(s) → dist/`);
