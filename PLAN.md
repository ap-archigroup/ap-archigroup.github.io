# PLAN.md – feuille de route (pour l’agent développeur)

Lire d’abord `AGENTS.md` et `DESIGN.md`. Exécuter les phases **dans l’ordre**, cocher les cases, committer à la fin de chaque phase. Ne pas passer à la phase suivante tant que les **critères d’acceptation** ne sont pas remplis.

Ancien site (source des photos et textes, ne pas réutiliser son code) : `git@github.com:ap-archigroup/ap-archigroup.github.io.git` (domaine `ap-archigroup.com`, FR/EN/RU, jQuery). Projet modèle de la même famille : `C:\Users\zakga\OneDrive\Documents\site\isabelle-cuchet`.

## État au 14/12/2026 (fait par l’agent « meta »)

- ✅ `build.mjs` bilingue FR/RU, zéro dépendance : collections, `{{u:cle}}`, galeries automatiques + `LEGENDES`, brouillons, `hreflang`, JSON-LD (ProfessionalService, Person, CreativeWork, Article, BreadcrumbList), sitemap avec images et alternates, redirections, 404, contrôles SEO.
- ✅ `tools/images.mjs` (sharp) : photos → `public/img/<projet>/<projet>-NN-{480,960,1600}.{avif,webp}` (+ variante `2400` pour les couvertures et héros dont l’original dépasse 1600 px) + `src/data/images.json` (`w`, `h`, `srcW`, `wide`). `tools/import-ancien-site.mjs` (table ancien dossier → slug). `tools/planche.mjs` (planche contact pour regarder les photos). `tools/serve.mjs` (prévisualisation).
- ✅ Polices auto-hébergées latin + cyrillique, `src/template.html`, `src/styles.css` (charte `DESIGN.md`), favicon, `apple-touch-icon.png`, `og-default.jpg`, `CNAME`, `redirects.json`.
- ✅ Pages FR : accueil, projets, services, agence, contact, mentions légales (noindex), conseils (brouillon tant qu’il n’y a pas d’article).
- ✅ Pages RU : accueil, proekty, uslugi, o-nas, kontakty.
- ✅ 12 projets FR + RU (textes courts et prudents, **à enrichir** avec les fiches projet de la cliente) : Palaiseau, Massy appartement, Massy surélévation, Fontenay-aux-Roses, La Celle-Saint-Cloud, La Tranche-sur-Mer, Èze, Seine-et-Marne, Michelin, Syracuse, Asnières, Ocean Tree.
- ⚠️ Pas encore de dépôt git local ni de branche distante (phase 0).
- ⚠️ La plupart des visuels sont des **perspectives 3D**, pas des photos de chantier livré : ne jamais écrire « réalisé » sans confirmation de la cliente.
- ✅ **Mise en ligne le 14/12/2026** : dépôt initialisé sur `main`, ancien site conservé dans le tag `ancien-site-2026`, GitHub Pages publié par GitHub Actions, domaine `ap-archigroup.com` et HTTPS déjà en place.

`node build.mjs` affiche aujourd’hui ~74 avertissements, tous attendus : textes de projets < 250 mots, photos sans légende, `À COMPLÉTER`. Ils guident les phases ci-dessous.

---

## Phase 0 — Dépôt git (terminée le 14/12/2026)
- [x] `git init -b main` ; `.gitignore` exclut `dist/ node_modules/ _originaux/ planche*.jpg`.
- [x] `.github/workflows/deploy.yml` (node 22, déclenché sur `main`).
- [x] `git remote add origin git@github.com:ap-archigroup/ap-archigroup.github.io.git` ; premier commit ; push sur `main` (mise en ligne directe demandée par la cliente).

**Acceptation** : `public/img` est commité (≈ 45 Mo, pas les originaux), `git status` propre.

## Phase 1 — Légendes des photos (gros levier Google Images)
Pour chaque projet de `src/fr/projets/` :
- [ ] `node tools/planche.mjs project planche.jpg <slug>` puis **regarder** la planche (numéros sous chaque vignette).
- [ ] Remplir le bloc `<!--LEGENDES … -->` : une ligne par photo `NN | alt | légende courte`. Alt factuel, 8–16 mots, unique, mentionne la pièce/la vue et la ville une fois sur trois environ (pas de bourrage). Préciser « perspective » pour une image 3D. Remplacer la ligne d’instruction entre parenthèses.
- [ ] Même chose en russe dans `src/ru/projets/<slug>.html` (traduire les légendes FR, même numérotation).
- [ ] Vérifier le texte d’intro au regard des photos (ex. : la piscine existe-t-elle vraiment sur les images ?) et le corriger si besoin.

**Acceptation** : plus aucun avertissement « sans légende/alt » ni « alt en double ».

## Phase 2 — Projets restants
Projets présents dans `_originaux/` et `public/img/` mais sans page : `renovation-maison-massy-2014`, `architecture-interieure-massy`, `architecture-interieure-antony`, `renovation-extension-nogent-sur-marne`, `renovation-appartement-paris`, `appartement-nice`, `renovation-saint-ouen`, `chambre-hotel-londres`. Titres d’origine : ancien dépôt `projects/projects.json`.
- [x] `agence-immobiliere-vincennes` : page FR + RU créée le 14/12/2026 d’après les documents de la cliente (plan RDC, planches façade, photomontage, 13 perspectives 3D), avec légendes des photos.
- [x] `centre-medical-chatenay-malabry` : page FR + RU créée le 14/12/2026 d’après les planches et photos de la cliente (12 visuels : 3 perspectives 3D, 3 photos de réalisation, 6 photos de l’existant), avec légendes.
- [ ] Créer `src/fr/projets/<slug>.html` puis `src/ru/projets/<slug>.html` sur le modèle des 12 existants (catégorie, ville, année, `order` à la suite, `featured: false`, `related` ×2, légendes).
- [ ] `hotel-iles-kouriles` (dans `_originaux/_hotel-iles-kouriles/`, ignoré) et les projets Ukraine/Russie 2008–2013 (non importés) : **uniquement si la cliente dit oui dans `TODO.md`**. Pour activer : renommer le dossier sans `_`, `npm run images -- hotel-iles-kouriles`.
- [ ] Quand la cliente renvoie une **fiche projet** (GUIDE-ARTICLES.md § 5) : réécrire le texte (250–600 mots : programme, contraintes, réponse architecturale, matériaux, mission), FR puis RU, retirer les `À COMPLÉTER` correspondants et la ligne de `TODO.md`.

**Acceptation** : chaque projet de priorité 1 a ≥ 250 mots dès que sa fiche est reçue ; zéro orphelin.

## Phase 3 — Pages services détaillées et page locale
Aujourd’hui `services.html` est une page hub avec ancres (`#extension`, `#surelevation`, `#renovation`, `#permis`, `#interieur`, `#chantier`). Créer une page dédiée par service, puis transformer chaque section du hub en résumé + lien.

| Clé (FR) | Slug FR | Slug RU | Requête FR | Requête RU |
|---|---|---|---|---|
| `architecte-extension-maison` | idem | `rasshirenie-doma` | architecte extension maison Massy / Essonne | расширение дома во Франции архитектор |
| `architecte-surelevation-maison` | idem | `nadstrojka-doma` | surélévation maison architecte Essonne | надстройка этажа дома Франция |
| `architecte-renovation` | idem | `remont-doma-kvartiry` | architecte rénovation maison appartement Massy | ремонт дома во Франции с архитектором |
| `permis-de-construire` | idem | `razreshenie-na-stroitelstvo` | architecte permis de construire Massy | разрешение на строительство во Франции |
| `architecture-interieure` | idem | `dizajn-interera` | architecture intérieure Massy, mobilier sur mesure | дизайн интерьера Париж на русском |
| `suivi-de-chantier` | idem | `avtorskij-nadzor` | suivi de chantier architecte Essonne | авторский надзор Франция |
| `architecte-palaiseau` | idem | — (FR seulement) | architecte Palaiseau | — |

- [ ] Chaque page : 500–900 mots, à qui ça s’adresse, déroulé (esquisse → APS/APD → PC/DP → consultation → DET → réception), 2–3 projets en vignettes (`<!--PROJETS:cle1,cle2,cle3-->`), 2–3 articles liés, zone d’intervention. Pages RU : expliquer le système français pour un public qui ne le connaît pas.
- [ ] `architecte-palaiseau` : texte 100 % original (quartiers, pavillons en meulière, plateau de Saclay, PLU de Palaiseau), projet Palaiseau en tête. Lien depuis l’accueil FR et la page contact.
- [ ] Mettre à jour `redirects.json` : `/services/architecture.html` → `/architecte-extension-maison/`, `constructing` → `/suivi-de-chantier/`, `furnishing` → `/architecture-interieure/` (+ variantes EN, et RU vers les pages RU).
- [ ] Toute affirmation réglementaire (ex. seuil des 150 m²) : vérifier sur service-public.fr et dater la source en commentaire (voir AGENTS.md « Exactitude »).

## Phase 4 — Conseils (articles FR et RU)
- [ ] Rédiger les 3 premiers articles FR et les 2 premiers RU de `IDEES-ARTICLES.md` (workflow brouillon d’AGENTS.md).
- [ ] Créer `src/ru/pages/conseils.html` (slug `sovety`, nav `Советы`) quand le premier article RU existe.
- [ ] Quand le premier article est validé : passer `src/fr/pages/conseils.html` en publié (retirer `statut: brouillon`) et ajouter une section « 05 — Conseils » sur l’accueil avec `<!--CONSEILS:3-->` (avant Contact, renuméroter).

## Phase 5 — Agence, contact, finitions
- [ ] Portrait d’Alina : `_originaux/_site/portrait.jpg` → `npm run images -- _site` (**renommer le dossier `site`** : les dossiers commençant par `_` sont ignorés) puis l’intégrer dans les deux pages agence.
- [ ] Remplir `site.config.json` dès que la cliente répond (`ordreArchitectes`, `siret`, `assurance`, `lat`/`lng`, `mapsUrl`, `googleBusinessUrl`, `sameAs`) et retirer les `À COMPLÉTER` correspondants.
- [ ] Visionneuse optionnelle `src/lightbox.js` (≤ 3 Ko, `<dialog>`, ← → Échap, inlinée seulement sur les pages projet). Sans JS, les liens vers les 1600 px fonctionnent déjà.

## Phase 6 — Recette
- [ ] `node build.mjs` : 0 avertissement hors `À COMPLÉTER` listés dans `TODO.md`.
- [ ] Lighthouse mobile (Chrome DevTools, pas la capture headless : elle impose 500 px de large) ≥ 95 ×4 sur : accueil FR, accueil RU, un projet, une page service.
- [ ] Test manuel 360 px, 768 px, 1440 px ; clavier ; bouton FR/RU sur chaque type de page.
- [ ] Liens cassés : `npx linkinator http://localhost:8080 --recurse` = 0.
- [ ] https://validator.schema.org/ et Rich Results Test sur accueil, projet, article ; https://validator.w3.org/nu/ sur 3 pages.
- [ ] Vérifier dans Search Console (si l’ancienne propriété existe) et avec `site:ap-archigroup.com` les anciennes URL indexées ; compléter `redirects.json`.

## Phase 7 — Bascule en production (**accord explicite de l’utilisateur avant chaque étape**)
1. [x] Taguer l’ancien site : tag `ancien-site-2026` poussé le 14/12/2026 (archives téléchargeables depuis GitHub).
2. [x] Remplacer `main` par la refonte (`push --force-with-lease`, accord donné le 14/12/2026).
3. [x] GitHub › Settings › Pages : *Source = GitHub Actions*, *Custom domain* = `ap-archigroup.com`, *Enforce HTTPS* (vérifié via l’API le 14/12/2026).
4. [x] DNS : A `@` → 185.199.108–111.153 ; CNAME `www` → `ap-archigroup.github.io.` (déjà en place, vérifié).
5. [ ] Search Console (propriété Domaine) : soumettre `sitemap.xml`, demander l’indexation des accueils FR/RU et des services. Bing Webmaster Tools : import depuis Search Console. Yandex Webmaster : utile pour le public russophone.

## Phase 8 — Après lancement (récurrent)
- 2 articles par mois (FR et RU en alternance) via `IDEES-ARTICLES.md`.
- Chaque nouveau projet : photos dans `_originaux/<slug>/`, `npm run images`, page FR + RU.
- Chaque mois : Search Console › Performances → requêtes en position 8–20 → enrichir la page ou noter un article dans `IDEES-ARTICLES.md`.
- Hors site (voir `TODO.md`) : Google Business Profile, avis, annuaires, et **communautés russophones** (groupes Facebook/Telegram « Русские во Франции », annuaires de professionnels russophones à Paris) avec lien vers `/ru/`.

---

## Annexe — Gabarits

### Projet (`src/fr/projets/<slug>.html`)
```html
---
title: Surélévation d’une maison à Massy (91)
description: 110–160 caractères, avec la ville et le type de travaux.
court: Surélévation à Massy          ← titre court sous la vignette
ville: Massy
departement: 91
annee: 2021
categorie: maison                    ← maison | appartement | commerce | interieur | concours
mission: Surélévation
surface: 45 m² créés                 ← facultatif
featured: true                       ← affiché sur l’accueil
order: 3                             ← ordre d’affichage
alt: Alt de l’image principale (00)
service: services                    ← clé de la page service liée
related: cle-projet-1, cle-projet-2
---
<p>Intro…</p>
<h2>Le programme</h2> … <h2>Les contraintes</h2> … <h2>La réponse architecturale</h2> …
<!--GALERIE-->
<!--LEGENDES
01 | Alt descriptif de la photo 01 | Légende courte
02 | …
-->
```

### Article (`src/fr/conseils/<slug>.html`)
```html
---
title: Extension de maison : déclaration préalable ou permis ?
description: 110–160 caractères qui répondent ou promettent la réponse.
date: 2027-01-10
statut: brouillon
motcle: extension maison déclaration préalable ou permis
image: surelevation-maison-massy/01
alt: Alt de l’image
related: autre-article, surelevation-maison-massy
---
<p>Réponse directe en 2 phrases, avec un lien {{u:services#permis}}.</p>
<h2>Sous-question ?</h2> …
<!--IMG:surelevation-maison-massy/03|Alt de l’image insérée-->
```

### Shortcodes disponibles
`<!--IMGHERO-->` (image `hero:` de la page) · `<!--PROJETS-->` · `<!--PROJETS:featured-->` · `<!--PROJETS:categorie=maison-->` · `<!--PROJETS:cle1,cle2-->` · `<!--CONSEILS-->` · `<!--CONSEILS:3-->` · `<!--IMG:dossier/NN|alt-->` · `<!--GALERIE-->` · `{{u:cle}}` · `{{u:cle#ancre}}` · `{{phone}}` `{{email}}` `{{mapsUrl}}`…
