# DESIGN.md – charte visuelle

Référence d’ambiance donnée par la cliente : https://www.studio-inside.fr/ (Stella Noula, architecte d’intérieur).
On en reprend **l’esprit**, pas le contenu : beaucoup de blanc, une typographie éditoriale à empattements pour les titres, des sections numérotées, des photos qui occupent l’espace, presque aucune couleur. **Ne rien copier** (textes, images, logo, code, mise en page au pixel).

Ce qui est différent ici : la cliente est **architecte** (maisons, extensions, surélévations, rénovations, concours). Les photos mêlent réalisations, perspectives 3D et plans : la grille doit accepter des images hétérogènes.

## Principes
1. **La photo d’abord.** Le texte encadre les images, jamais l’inverse. Pas d’icônes décoratives, pas d’illustrations.
2. **Calme.** Monochrome, grands blancs, une seule taille de grille, pas d’animation (sauf un fondu ≤ 200 ms au survol, désactivé si `prefers-reduced-motion`).
3. **Lisible.** Texte courant ≥ 17 px, interligne 1,65, mesure ≤ 68 caractères.
4. **Léger.** Tout ce qui suit se fait en CSS pur.

## Couleurs (variables CSS)
```css
:root{
  --bg:#ffffff;        /* fond */
  --ink:#363636;       /* texte principal (contraste AA sur blanc) */
  --ink-soft:#605e5e;  /* texte secondaire, légendes */
  --line:#e8e6e6;      /* filets, fonds de vignettes en chargement */
  --muted:#8f8f8f;     /* numéros de section, méta — jamais pour du texte courant */
  --accent:#2b5672;    /* liens au survol, focus ; usage minimal */
  --surface:#f6f5f3;   /* fond alterné de section (blanc cassé chaud) */
}
```

## Typographie
- **Titres** : *Playfair Display* (regular 400 + italique 400 optionnel), auto-hébergée, `public/assets/fonts/playfair-display-latin-400.woff2`.
- **Texte et navigation** : *Raleway* 400 (et 600 seulement si nécessaire), auto-hébergée, ou à défaut pile système `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- Prévoir des polices de repli avec `size-adjust` pour éviter le CLS.
- Échelle (mobile → bureau, avec `clamp`) :
  - `h1` : 2.1rem → 3.4rem, Playfair, interlettrage normal, `text-wrap: balance`
  - `h2` : 1.6rem → 2.2rem, Playfair
  - libellés / navigation / numéros : Raleway, **MAJUSCULES**, 0.8rem, `letter-spacing: .12em`
  - texte : 1.0625rem (17 px) → 1.125rem
- Italique Playfair pour les accroches courtes (« Un pied dans le passé, l’autre dans le futur »).

## Gabarit
- Largeur de contenu : texte `max-width: 68ch` ; grilles `max-width: 1320px` ; marges latérales `clamp(1.25rem, 5vw, 4rem)`.
- **En-tête** : nom « ALINA PAYET » (Raleway majuscules espacées) + sous-titre « Architecte · Massy » ; navigation en majuscules espacées à droite, puis le bouton de langue (FR / RU) séparé par un filet. **Pas de menu caché** : sur mobile, la navigation passe sous le nom et défile horizontalement (meilleur pour le SEO et l’accessibilité, zéro JS). En-tête non collant.
- **Navigation** : FR « PROJETS · SERVICES · AGENCE · (CONSEILS) · CONTACT · RU », RU « ПРОЕКТЫ · УСЛУГИ · О НАС · (СОВЕТЫ) · КОНТАКТЫ · FR ». Générée depuis les champs `nav:`/`order:` des pages.
- **Chiffres** : toujours `font-variant-numeric: lining-nums` (Raleway a des chiffres elzéviriens par défaut).
- **Pied de page** : NAP complet, n° Ordre des architectes, SIRET, liens réseaux (texte, pas d’icônes lourdes ; SVG inline ≤ 1 Ko si icônes), mentions légales, « © année AP ArchiGroup ».

## Accueil (sections numérotées)
1. **Héros** : une grande photo de réalisation (ratio 3:2 mobile, 16:9 bureau) + `h1` « Alina Payet, architecte à Massy » + accroche en italique + lien « Voir les projets ». Image LCP : `fetchpriority="high"`, préchargée.
2. **01 — L’agence** : 2–3 phrases (parcours, approche), lien vers `/agence/`.
3. **02 — Projets** : grille **carrée** (1 colonne < 560 px, 2 colonnes, 3 colonnes ≥ 960 px), `aspect-ratio: 1; object-fit: cover`, 9 projets mis en avant (`featured: true`). Sous chaque vignette : titre court + ville · année en majuscules discrètes. Survol : légère opacité + titre souligné.
4. **03 — Services** : liste typographique (pas de cartes à icônes) : Extension · Surélévation · Rénovation · Permis de construire · Architecture intérieure · Suivi de chantier, chacun lien vers sa page.
5. **04 — Conseils** : 3 derniers articles (titre-question + 1 ligne).
6. **05 — Contact** : phrase d’invitation, téléphone, e-mail, adresse, zone d’intervention, lien vers `/contact/`.

Numéro de section : `01` en `--muted`, Raleway majuscules, puis titre de section en Playfair.

## Page projet
- Fil d’Ariane discret, `h1` (ex. « Surélévation d’une maison à Massy »), ligne méta en majuscules : `MASSY (91) · 2022 · SURÉLÉVATION · MISSION COMPLÈTE`.
- Photo principale pleine largeur, puis texte (programme / contraintes / réponse architecturale), puis **galerie** : grille 2 colonnes (1 en mobile), images dans leur ratio d’origine (pas de recadrage dans la galerie, seulement dans les vignettes d’index), légendes courtes.
- Visionneuse : `<a href="…-1600.webp">` autour de chaque image ; `src/lightbox.js` (optionnel) ouvre un `<dialog>` avec navigation clavier ← → Échap.
- En bas : « Projets similaires » (3 vignettes) + lien vers le service correspondant.

## Page article (conseils)
- Colonne de texte unique 68ch, photo d’un projet réel en tête (ratio 3:2), `h2` en Playfair, encadrés « À retenir » en `--surface` (facultatif), bas de page : auteur court + « Pour aller plus loin ».

## Composants & états
- Liens dans le texte : soulignés (`text-underline-offset: .2em`), couleur `--ink`, survol `--accent`.
- Focus visible partout : `outline: 2px solid var(--accent); outline-offset: 3px`.
- Cibles tactiles ≥ 44 × 44 px.
- Pas de carrousel, pas de parallax, pas d’animation au scroll.
