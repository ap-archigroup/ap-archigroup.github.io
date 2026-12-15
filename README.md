# Site d’Alina Payet – architecte à Massy (AP ArchiGroup)

Site statique : https://ap-archigroup.com/ (dépôt `ap-archigroup/ap-archigroup.github.io`).
Objectif : **référencement Google local, Google Images et longue traîne** autour de l’architecture (extension, surélévation, rénovation) à Massy, Palaiseau et en Essonne.

> **Agents** : lire `AGENTS.md` (règles), puis `PLAN.md` (construction), `DESIGN.md` (charte).
> **Cliente** : lire `GUIDE-ARTICLES.md`, écrire ses idées dans `IDEES-ARTICLES.md` et ses demandes dans `TODO.md`.

## Utilisation

```bash
npm install               # une seule fois (installe sharp pour les images)
npm run images            # _originaux/ → public/img/ (AVIF + WebP) + src/data/images.json
node build.mjs            # génère dist/ + avertissements SEO (zéro dépendance)
npm run serve             # prévisualisation : http://localhost:8080/  (russe : /ru/)
```

## Structure

```
site.config.json          nom, adresse, téléphone, n° Ordre, SIRET, villes desservies… (source unique)
build.mjs                 bilingue FR/RU : pages, galeries, hreflang, sitemap (avec images), JSON-LD, redirections, contrôles SEO
tools/images.mjs          optimisation des photos (sharp : AVIF + repli WebP, 480/960/1600 + 2400 pour les héros) — local uniquement
tools/planche.mjs         planche contact pour regarder les photos d’un projet
tools/import-ancien-site.mjs  import unique depuis l’ancien dépôt (déjà fait)
tools/serve.mjs           serveur de prévisualisation
_originaux/<slug>/        photos HD d’origine (ignorées par git, sauvegardées par OneDrive ; _dossier = en attente)
src/template.html         gabarit commun
src/styles.css            CSS unique, inliné
src/fr/pages|projets|conseils/   contenus français  → /…, /projets/…, /conseils/…
src/ru/pages|projets|conseils/   contenus russes    → /ru/…, /ru/proekty/…, /ru/sovety/…
src/data/                 images.json (généré), redirects.json (anciennes URL)
public/                   copié tel quel (img/, assets/fonts/, favicon, CNAME)
```

Même nom de fichier dans `src/fr/` et `src/ru/` = même page traduite (hreflang + bouton FR/RU automatiques).

## Ajouter un projet

1. Créer `_originaux/<slug>/` et y mettre les photos nommées `00.jpg` (couverture), `01.jpg`, `02.jpg`… (si `00` fait moins de 1600 px de large, choisir une autre photo du dossier via `image: <slug>/NN` dans le frontmatter des deux pages projet).
2. `npm run images` (AVIF + WebP ; la variante 2400 px est réservée aux couvertures et héros dont l’original dépasse 1600 px)
3. Créer `src/fr/projets/<slug>.html` puis `src/ru/projets/<slug>.html` (modèle : `PLAN.md` annexe), avec un bloc `LEGENDES` décrivant chaque photo (`node tools/planche.mjs project planche.jpg <slug>` pour les voir).
4. `node build.mjs` → corriger les avertissements → commit → push.

## Ajouter un article

Ajouter la question dans `IDEES-ARTICLES.md` puis demander à l’agent : « rédige les articles en attente ». Workflow complet dans `AGENTS.md`.

## Mise en ligne (GitHub Pages)

- *Settings › Pages › Source : GitHub Actions*, *Custom domain* : `ap-archigroup.com`, *Enforce HTTPS*.
- DNS : `A` `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` ; `CNAME` `www` → `ap-archigroup.github.io.`
- Vérifier : `Resolve-DnsName ap-archigroup.com -Type A`.
- Après chaque grosse mise à jour : Search Console › Sitemaps › renvoyer `sitemap.xml`.

L’ancien site (jQuery, FR/EN/RU) est conservé dans le tag git `ancien-site-2026`. Ses URL sont redirigées (`src/data/redirects.json`).
