# Brief produit et direction artistique

## Vision
NODE_07 est un portfolio de développeur freelance Vue.js / Node.js. Le visiteur découvre une **plateforme industrielle suspendue** au sein d'une mégastructure infinie, en noir et blanc. Trois terminaux permettent d'accéder à du contenu professionnel. L'expérience est contemplative, mais la navigation reste immédiate.

## Référence visuelle
`../public/reference/node07-art-direction.png` : grands piliers verticaux, passerelles métalliques, plateformes en béton, profondeur atmosphérique, lumière blanche diffuse dans le lointain, premier plan presque noir. Cette image sert de guide de composition, contraste et densité ; ne pas l'afficher comme fond permanent.

## Palette et typographie
- Noir : #0A0A0A ; gris charbon : #222222 ; gris béton : #666666 ; gris clair : #C8C8C8 ; blanc : #F1F1F1.
- Aucun accent chromatique.
- Typographie sans-serif sobre, espacements de lettres généreux pour les libellés de terminal.
- UI en HTML/CSS au-dessus du canvas, contrastée et accessible.

## Scène MVP
- Un sol/plateforme centrale, un vide suggéré par le brouillard.
- 6 à 12 piliers / modules industriels de dimensions différentes, répétés avec variation.
- 1 ou 2 passerelles, garde-corps simplifiés.
- Trois points d'accès distincts : terminal PROJECTS, panneau cartographique SKILLS, boîte aux lettres UPLINK.
- Éclairage directionnel doux, ombres modérées, fog pour masquer les limites.
- Caméra perspective semi-guidée ; pas de déplacement FPS ni collisions.

## Interactions
1. Arrivée : vue d'ensemble, indication « Explorer les terminaux » et menu HTML accessible.
2. Hover / focus d'un terminal : léger éclaircissement, libellé 01/02/03 ; pointeur.
3. Sur desktop, clic / activation clavier : transition caméra douce vers terminal, ouverture du panneau HTML latéral dont le contenu adopte une interface d'écran terminal (évolution Terminal Code). Le mobile distingue sélection et consultation, voir ci-dessous.
4. Fermeture / Escape : retour à la vue d'ensemble et restitution du focus.
   Les bulles PROJECTS / SKILLS / CONTACT sont compactes et visibles uniquement
   dans la vue d'ensemble desktop ou le repli sans 3D ; elles disparaissent dès l'ouverture d'une section.
5. Déplacement souris : parallaxe très légère, désactivée en mode mouvement réduit.

## Terminaux

### Direction du panneau — Terminal Code

Le panneau latéral reste à droite, au-dessus de la scène. Son contenu classique
est remplacé par une interface monochrome de terminal code : texte monospace,
en-tête de session et sorties textuelles. La scène Three.js, son écran physique,
la caméra et le personnage ne sont pas modifiés par cette évolution.
Il ne s'agit pas de projeter du HTML sur le mesh ou de déplacer le panneau dans
la 3D. Le plan détaillé se trouve dans `../PLAN.md`. T2 ajoute les commandes locales
`help`, `projects`, `session`, `clear`, `exit` et les boutons équivalents. La console
conserve jusqu'à 30 sorties pendant son ouverture, puis repart de la section
du terminal choisi lors de la réouverture. M3 ajoute `skills` et `contact`.
Les contrôles HTML, le focus et Échap restent disponibles.

### Contenus

Décision artistique après M3 : SKILLS remplace le nom SYSTEM. Seul PROJECTS
possède un écran physique ; les compétences utilisent un panneau métallique
avec une carte imprimée, et UPLINK une boîte postale étrange, plus à droite sur
la plateforme. La navigation et le panneau HTML sont conservés.
- **01 // PROJECTS** : répertoire compact cliquable. Un clic ou `project <id>` ouvre une page dédiée dans un onglet interne au terminal. Les emplacements de démonstration sont signalés ; aucune stack, rôle ou lien indisponible n'est listé dans le répertoire.
- **02 // SKILLS** : compétences Vue, Node.js, TypeScript, outils, sans jauges arbitraires.
- **03 // UPLINK** : présentation courte, email, GitHub, disponibilité à renseigner.

## UX et accessibilité
- Parcours mobile validé comme prototype après M4 : panorama d'arrivée puis
  sélection de PROJECTS / SKILLS / CONTACT en bas. Le premier appui cadre le lieu ;
  « Consulter » ouvre ensuite le contenu. Fermeture => même lieu, retour explicite
  possible au panorama. Les cadrages mobiles sont indépendants du desktop.
  Si la 3D échoue, le menu HTML ouvre directement les contenus.
- Menu HTML visible « Projets / Compétences / Contact » accessible même si WebGL échoue.
- Sur mobile, privilégier boutons et panneaux ; scène simplifiée, aucune interaction nécessitant hover.
- `prefers-reduced-motion` : pas de mouvements automatiques, transitions immédiates.
- Contrastes lisibles, focus visible, navigation clavier, titres sémantiques.
- Ne pas imposer de chargement long pour lire le contenu.

## Architecture indicative
```
src/
  App.vue
  components/
    scene/WorkshopScene.vue
    scene/TerminalObject.vue
    ui/PortfolioNav.vue
    ui/ContentPanel.vue
  composables/usePortfolioNavigation.ts
  data/portfolio.ts
public/reference/node07-art-direction.png
```
Adapter l'arborescence à l'API TresJS réellement installée. Le state `activeSection` vaut `overview | projects | skills | contact`.

## Ajout validé — silhouette humaine statique

- Silhouette noire avec un léger contour blanc, décorative et sans contrôle utilisateur.
- Vue d'ensemble : de dos sur le pont reliant les plateformes gauche et droite, regard vers le vide.
- Ouverture de PROJECTS : pose de dos trois quarts, penchée vers le terminal, mains au clavier.
- Ouverture de SKILLS : de dos devant le panneau, en train de lire la carte.
- Ouverture d'UPLINK : de trois quarts dos, bras levé pour déposer une lettre dans la fente de la boîte.
- Fermeture : retour immédiat à la pose de contemplation. Aucun déplacement ni animation corporelle.

## Hors périmètre MVP
Monde ouvert, personnage contrôlable ou animé, audio automatique, physique, shaders personnalisés complexes, WebGPU obligatoire, backend, CMS, compte utilisateur, scènes multiples.
