# AGENTS.md – consignes pour tout agent qui travaille sur ce site

> À lire **en entier** avant toute modification. Documents liés :
> `PLAN.md` (feuille de route de construction), `DESIGN.md` (charte visuelle),
> `GUIDE-ARTICLES.md` (guide de rédaction destiné à la cliente),
> `IDEES-ARTICLES.md` (file d’attente des articles), `TODO.md` (canal de la cliente).

## Mission
Site vitrine d’**Alina Payet, architecte (ENSAV 2006, HMONP), cabinet AP ArchiGroup à Massy (Essonne, 91300)**, qui intervient à Massy, Palaiseau et dans le nord de l’Essonne / sud des Hauts-de-Seine.
But n°1, absolu : **être trouvée sur Google** (recherche locale + Google Images + longue traîne).

Stratégie en trois couches, reliées par le maillage interne :
1. **Pages piliers** (accueil, services, agence, contact, page locale Palaiseau) : les requêtes commerciales (« architecte Massy », « architecte extension maison Essonne »…).
2. **Pages projets** (une par réalisation, beaucoup de photos) : preuves concrètes, requêtes géolocalisées (« rénovation appartement Massy », « surélévation maison Massy »), et **Google Images**.
3. **Articles « conseils »** (`/conseils/…`) : une **question précise** par page (longue traîne, peu de concurrence) qui renvoie vers un service et un projet.

## Bilingue français / russe (très important)
Une grande partie de la clientèle d’Alina est **russophone**. Le site est en **français** (racine `/`) et en **russe** (`/ru/`). Pas d’anglais pour l’instant.

- **Fichiers** : `src/fr/<collection>/<cle>.html` et `src/ru/<collection>/<cle>.html` (collections : `pages`, `projets`, `conseils`). **Le même nom de fichier dans `fr/` et `ru/` = la même page traduite** : le build crée alors les balises `hreflang` (fr, ru, x-default = fr), les liens alternatifs du sitemap, et le bouton FR/RU pointe vers la traduction (sinon vers l’accueil de l’autre langue).
- **URL** : FR `/<slug>/`, `/projets/<slug>/`, `/conseils/<slug>/` ; RU `/ru/<slug>/`, `/ru/proekty/<slug>/`, `/ru/sovety/<slug>/`. Le slug vaut le nom du fichier sauf si `slug:` est indiqué ; les pages russes ont un slug translittéré (`uslugi`, `o-nas`, `kontakty`, `proekty`), les projets gardent le même slug dans les deux langues.
- **Liens internes** : toujours `{{u:cle}}` (ou `{{u:cle#ancre}}`), jamais une URL écrite à la main. Le build le résout dans la langue de la page (repli sur le français si la traduction n’existe pas) et s’en sert pour détecter les pages orphelines.
- **Le russe n’est pas une traduction mot à mot.** Les russophones ne cherchent pas « architecte Massy » mais « русскоговорящий архитектор Франция / Париж », « архитектор во Франции на русском », « разрешение на строительство во Франции », « ремонт дома во Франции ». Les pages RU expliquent le système français (permis de construire, déclaration préalable, PLU, mairie) à quelqu’un qui ne le connaît pas, et mettent en avant l’accompagnement **en russe**. Noms de villes : Масси, Палезо, Антони, Эсон, Иль-де-Франс. Termes officiels français entre parenthèses la première fois (« разрешение на строительство (permis de construire) »).
- Russe : orthographe et grammaire soignées, guillemets « ёлочки » sans espaces intérieures, tiret long « — ». La typographie française (espaces insécables avant `? ! : ;`) n’est appliquée **qu’aux pages FR**.
- Une page publiée en FR n’a pas besoin d’exister en RU (et inversement), mais toute page piliers (accueil, projets, services, agence, contact) **doit** exister dans les deux langues.
- Les articles RU sont des sujets **propres** au public russophone (voir `IDEES-ARTICLES.md` § « Articles en russe »), pas forcément des traductions des articles FR.

## Règles SEO (non négociables)
1. **1 page = 1 intention de recherche = 1 `<h1>`.** Les articles ont pour titre la **question réelle** d’un internaute (« Faut-il… ? », « Combien coûte… ? »). Le `<h1>` reprend le `title`.
2. `title` ≤ 60 caractères ; `description` 110–160 caractères, qui **répond ou promet la réponse** et contient l’expression clé (et la ville quand c’est pertinent).
3. **Pas de cannibalisation** : avant de créer une page, vérifier qu’aucune page ne vise déjà la même requête (`grep -ri "mot-clé" src/`). **Zéro contenu dupliqué** : ne pas recopier un service dans un article, résumer en une phrase + lien.
4. **Articles** : 700–1 200 mots, réponse directe dans les 2 premières phrases, `<h2>` formulés comme des sous-questions, paragraphes courts, au moins **une photo d’un vrai projet de la cliente** (jamais de banque d’images si une photo maison existe).
5. **Projets** : 250–600 mots **factuels** (programme, contraintes, solutions, matériaux, mission confiée) + galerie. Le texte est ce qui fait indexer les photos : une galerie sans texte ne se positionne pas.
6. **Maillage** : chaque article ≥ 3 liens internes dans le corps (1 service + 1 projet + 1 autre article) et ≥ 2 entrées `related`. Chaque projet est lié depuis ≥ 1 article ou service. Ancres descriptives (« notre surélévation de maison à Massy »), jamais « cliquez ici ». Le build signale les pages orphelines : **corriger avant de committer**.
7. **Local sans bourrage** : citer naturellement Massy, Palaiseau, Antony, Orsay, Igny, Verrières-le-Buisson, Chilly-Mazarin, Wissous, Champlan, Saclay, Gif-sur-Yvette, Bures-sur-Yvette, Villebon-sur-Yvette, Longjumeau, Essonne (91) quand c’est vrai et utile. **Interdit : les pages « architecte à [ville] » clonées** (doorway pages, pénalisées). Seule exception prévue : `architecte-palaiseau` (projet réel sur place, texte 100 % original).
8. **Images** (c’est un site photo, c’est ici que tout se joue) :
   - jamais d’original dans le dépôt : passer par `npm run images` (voir README). Le script génère pour chaque photo du **AVIF** (servi en priorité) et du **WebP** (repli) en 480, 960 et 1600 px, plus une variante **2400 px** uniquement pour les couvertures de projets et héros de pages dont l’original dépasse 1600 px (`wide: true` dans `src/data/images.json`) ;
   - le HTML utilise `<picture>` : `<source type="image/avif" srcset="…">` + `<img>` WebP de repli. C’est `build.mjs` (`picture()`, `preload()`) qui l’assemble : ne jamais écrire ces balises à la main. Le preload AVIF reprend exactement le même `srcset` et le même `sizes` que l’image affichée ;
   - `src/data/images.json` (généré) contient pour chaque photo `w`/`h` (dimensions de la sortie 1600 px), `srcW` (largeur utile de l’original) et éventuellement `wide`. Ne jamais l’éditer à la main ; les largeurs réelles sont déduites par le build sans jamais surdimensionner l’original ;
   - nom de fichier descriptif : `surelevation-maison-massy-03-960.webp`, pas `3.jpg` (même nom pour `.avif`) ;
   - `alt` descriptif et factuel, 8–16 mots, différent pour chaque photo (« Séjour ouvert sur jardin avec baie vitrée coulissante, maison rénovée à Palaiseau ») ; jamais vide sauf image purement décorative ; jamais de liste de mots-clés ;
   - `width`/`height` toujours renseignés (fournis par `src/data/images.json`), `loading="lazy"` partout **sauf** l’image principale de la page (`fetchpriority="high"`, pas de lazy) ;
   - aucune image avec texte incrusté ; poids cibles (AVIF) : 480 px ≤ 80 Ko, 960 px ≤ 120 Ko, 1600 px ≤ 220 Ko, 2400 px ≤ 340 Ko. Le script baisse la qualité par paliers (AVIF dès q52, plancher q36 ; WebP dès q76) pour tenir ces cibles ;
   - **couvertures basse résolution** : si l’original `00` (ou la photo de couverture) fait moins de 1600 px de large (anciennes vignettes 570×400), renseigner `image: <dossier>/NN` dans le frontmatter des pages projet FR **et** RU pour choisir une photo haute résolution du même dossier. La couverture choisie est automatiquement retirée de la galerie (`/00` et `p.image` exclus) ; vérifier que `alt` correspond toujours à la nouvelle image ;
   - `og:image`, JSON-LD et le sitemap continuent de pointer vers le WebP 1600 px ; les liens de la visionneuse pointent vers le WebP 1600 px.
9. **Données structurées** générées par `build.mjs` uniquement (jamais à la main) : `ProfessionalService` (accueil, contact), `Person` (agence), `CreativeWork` + images (projets), `Article` (conseils), `BreadcrumbList` (tout sauf accueil). Pas de FAQPage décorative.
10. **Sitemap** : `sitemap.xml` avec `<image:image>` pour chaque photo de projet/article (indexation Google Images). Les brouillons et pages `noindex` n’y figurent pas.
11. Toute modification de fond d’une page : renseigner `updated:` (devient `dateModified` et `lastmod`).
12. **URL** : slugs en minuscules ASCII `[a-z0-9-]` uniquement, sans accents ni apostrophes, ≤ 6 mots, sans année sauf si elle distingue deux projets. Une URL publiée **ne change plus** ; si c’est indispensable, ajouter une redirection dans `src/data/redirects.json`.

## Exactitude (déontologie d’architecte)
- Les règles d’urbanisme (seuils de surface, délais d’instruction, PLU, ABF, RE2020, aides…) **évoluent** : toute affirmation chiffrée doit être vérifiée sur une source officielle (service-public.fr, legifrance.gouv.fr, site de la mairie / PLU, ANAH) **au moment de la rédaction**, et la source notée dans un commentaire HTML `<!-- source : URL, consultée le AAAA-MM-JJ -->` à côté de l’affirmation. En cas de doute : formulation prudente + « à vérifier auprès de votre mairie », et signaler le point à la cliente dans `TODO.md`.
- **Ne jamais inventer** un chiffre de projet (surface, budget, durée, nombre de clients), une citation de client, un avis, un prix, une distinction ou une parution presse. Ce qui n’est pas fourni par la cliente n’existe pas : écrire `<!-- À COMPLÉTER : … -->` et l’ajouter à `TODO.md`.
- Pas de dénigrement de confrères, pas de promesse de délai ou de prix garantis, pas de « meilleur architecte de… ». Ton : expert, clair, chaleureux, à la 1re personne (« je ») pour Alina, sauf pages agence où « nous / l’agence » est possible — **rester cohérent sur une même page**.
- Faire relire tout nouvel article par la cliente avant publication (workflow brouillon ci-dessous).

## Articles à partir d’un simple titre (workflow « brouillon »)
La cliente n’écrit pas d’articles complets : elle ajoute **une ligne** (une question, éventuellement des notes et un projet à illustrer) dans `IDEES-ARTICLES.md`. Quand on demande à l’agent « rédige les articles en attente » :
1. Prendre les entrées de la section **« À rédiger »** (de haut en bas).
2. Vérifier la cannibalisation (règle 3). Si doublon : ne pas rédiger, le noter sous l’entrée.
3. Reformuler le titre en vraie question d’internaute si nécessaire (garder l’idée de la cliente), choisir le slug, l’expression clé, le service et le projet à lier.
4. Rédiger `src/fr/conseils/<slug>.html` (ou `src/ru/conseils/` pour un article russe) selon la règle 4 et `GUIDE-ARTICLES.md`, avec `statut: brouillon`. Utiliser les notes de la cliente en priorité ; toute information technique vérifiée (section Exactitude).
5. `node build.mjs`, corriger **tous** les avertissements.
6. Déplacer l’entrée dans la section **« En relecture »** de `IDEES-ARTICLES.md` avec l’URL de prévisualisation. Ne jamais supprimer ni reformuler ce que la cliente a écrit dans ses notes.
7. Quand la cliente écrit « OK » (ou ses corrections) sous l’entrée : appliquer les corrections, passer `statut: publie`, mettre `date:` au jour de publication, déplacer l’entrée dans **« Publiés »**.

Un brouillon est généré à son URL avec `noindex`, un bandeau « Brouillon », et il est exclu des listes, du maillage automatique et du sitemap.

## Habillage
- La charte est dans `DESIGN.md` (inspiration : sobriété éditoriale, sections numérotées, grandes photos, grille carrée). **S’inspirer, ne jamais copier** le site de référence (ni textes, ni images, ni logo, ni code).
- Pas de date ni de signature en tête d’article ; une courte ligne auteur **en bas** (« Alina Payet, architecte à Massy ») est autorisée car utile au E-E-A-T.
- Fin d’article : un bloc « Pour aller plus loin » (articles liés) + **un seul** lien discret vers la page contact. Pas de pop-up, pas de bandeau agressif.

## Coordonnées (source unique : site.config.json)
Nom, adresse, téléphone, e-mail, n° d’inscription à l’Ordre, SIRET, liens réseaux sociaux et Google Business Profile vivent dans `site.config.json` et sont injectés par `{{variables}}`. **Ne jamais les écrire en dur.** Le NAP (nom, adresse, téléphone) doit être **strictement identique** partout (site, Google Business Profile, annuaires) : c’est un signal fort du SEO local. Variables utilisables dans les contenus : `{{phone}}`, `{{phoneHref}}`, `{{email}}`, `{{address}}`, `{{postalCode}}`, `{{city}}`, `{{mapsUrl}}`, `{{ordre}}`, `{{siret}}`.

## Typographie française (automatique)
Pages FR uniquement : `build.mjs` insère les espaces insécables (U+00A0) avant `? ! ; : »`, après `«`, devant `%`, `€`, `m²`. Écrire normalement avec une espace simple ; ne jamais saisir `&nbsp;`. Utiliser l’apostrophe typographique `’` dans les textes (le build la normalise aussi). Titres en `text-wrap: balance`.

## Performance et mobile (priorité absolue)
- Mobile-first, vérifier à 360 px. Lighthouse mobile ≥ 95 sur les 4 axes, LCP < 2 s, CLS < 0,05.
- Pas de framework, pas de CDN tiers, pas de Google Fonts distant, pas de jQuery, pas de traceur sans consentement.
- CSS unique inliné (≤ 15 Ko). JS : **zéro** par défaut ; seule exception autorisée : la visionneuse de galerie (`src/lightbox.js`, ≤ 3 Ko, inlinée, amélioration progressive : sans JS, chaque vignette ouvre l’image en grand).
- Polices (déjà en place dans `public/assets/fonts/`) : Playfair Display 400 + italique et Raleway variable 400–600, WOFF2 auto-hébergés, sous-ensembles **latin et cyrillique** séparés par `unicode-range` (le cyrillique n’est téléchargé que sur les pages russes). Ne pas ajouter d’autre police ni de graisse.

## Workflow
Éditer `src/` (jamais `dist/`), `node build.mjs`, **corriger tous les avertissements**, vérifier localement (`npm run serve` → http://localhost:8080/), committer sur `main` (déploiement GitHub Actions automatique). Liens internes : `{{u:cle}}` ; assets : `{{base}}/…`. Commits petits et explicites, en français.

## TODO.md — canal de communication avec la cliente
La cliente écrit ses demandes dans `TODO.md`. **Ce fichier ne doit jamais être supprimé**, même vide.
Quand un point est traité (et vérifié avec `node build.mjs`), supprimer **uniquement les lignes concernées**. Ne jamais réécrire ni reformuler les demandes de la cliente.
Les demandes **hors code** (Google Business Profile, Search Console, DNS, avis clients, annuaires…) restent dans `TODO.md` jusqu’à confirmation de la cliente.
