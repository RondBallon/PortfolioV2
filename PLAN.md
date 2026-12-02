# Plan — Terminal Code

## Lisibilité du terminal — autorisée le 3 novembre 2026

- Priorité à l'historique : texte de 15 px, grande zone défilante, sans bannière
  d'ouverture ni barre de statut répétant les raccourcis clavier.
- Saisie sur une ligne avec exemple et bouton Exécuter. Instructions clavier
  accessibles aux lecteurs d'écran sans barre supplémentaire.
- Aide, Projets, Session, Effacer et Fermer sur une ligne compacte près de la
  saisie. SKILLS/UPLINK retirés des boutons ; commandes et accès de scène conservés.
- Onglets visibles après ouverture d'un projet ; retour du focus à la saisie
  à la fermeture du dernier onglet. Historique défilable au clavier.
- Après retour visuel : panneau réduit à 640 px / 44vw sur desktop pour dégager
  le personnage ; plein écran mobile conservé.
- Aucun changement de scène 3D ni des workflows GitHub. Contrôles : `check`
  et Chrome `test:m2`, sans lancer la suite complète ni l'endurance.

## Séparation des workflows — autorisée le 3 novembre 2026

- Quality conserve l'audit, les tests unitaires avec couverture, TypeScript, le build et les budgets sur push/PR.
- Pages reste manuel et vérifie ces contrôles rapides avant le build sous le chemin réel du dépôt.
- Browser validation devient le lancement manuel de `check:all`, avec Chrome, Firefox, GPU, accessibilité, endurance de 300 cycles et rapports. Aucun seuil ni scénario supprimé.
- Les commandes npm existantes restent inchangées. Cette séparation ne relance pas la suite longue et ne publie pas le site.
- Le dépôt `RondBallon/PortfolioV2` est configuré. Les mentions d'absence de dépôt ci-dessous décrivent les étapes historiques.

## Commentaires en français — effectué

- Traduire les commentaires des sources, tests, scripts et configurations,
  sans modifier le code exécutable, les identifiants ni les textes d'interface.
- Conserver les dépendances et rapports générés tels que `coverage/` hors de
  cette traduction ; ils sont régénérés par leurs outils.
- Garder les prochains commentaires en français, conformément à `AGENTS.md`.

## Affinage du personnage — autorisé

- Réduire l'aspect mannequin : manches arrondies sans boules d'articulation,
  pieds décalés et tête façonnée. Après retour visuel, affiner buste, épaules,
  manches et pantalon pour conserver une silhouette légère plutôt qu'une veste épaisse.
- Col montant retiré après retour visuel : cou court, tête rapprochée des épaules.
- Conserver les quatre poses statiques, les emplacements et la lettre UPLINK.
  Contour blanc discret, plus fin sur le bas du corps ; aucun obstacle aux clics.
- Vérifier dimensions, appuis, palette, contour, nettoyage et parcours Chrome.

## Préparation du dépôt et balancement du câble — autorisés

- Compléter `.gitignore` : dépendances, builds, caches, rapports/profils, fichiers
  temporaires, logs, environnements, authentification locale, clés privées et
  métadonnées des éditeurs/OS. Conserver le lockfile npm, sources/assets/docs,
  workflows et réglages VS Code partagés. Aucun dépôt principal initialisé.
- Câble : garder la chute accélérée initiale de 1,344 s, transmettre sa vitesse
  à un balancement plus ample, amortir sur 6,4 s au total et lisser la fin pour
  éviter un arrêt brusque. Paramètres centralisés dans `CABLE_MOTION`.
- Tests : continuité de vitesse, plusieurs oscillations décroissantes, arrêt
  progressif, clic unique, mouvement réduit et arrêt du rendu GPU après stabilisation.

## Ambiance et fiabilité desktop — autorisées

- Parcours téléphone jugé bon par l'utilisateur ; priorité au desktop pour la suite.
- Réduire les trois lumières générales de 7 % : 1,38291 / 0,246636 / 3,07551.
  Conserver les éclairages locaux et le remplissage mobile pour la lisibilité.
- Audit npm automatisé : toutes les dépendances, seuil low, sur push/PR,
  déclenchement manuel, contrôle hebdomadaire et avant publication Pages.
- Exclure `.env` et `.env.*` du futur dépôt.
- Test d'endurance permanent en Chrome production : échauffement des vues et
  shaders, 300 cycles de contenus/onglets/audio/interrupteurs, mesures après GC
  du heap JS, DOM, écouteurs et objets WebGL vivants. Contrôle négatif natif,
  limites fixes par rapport à l'échauffement et retour obligatoire au rendu au repos.
- Rapports JSON conservés avec les captures CI. Aucun déploiement engagé.

## Détails interactifs autorisés — trois premières découvertes

- Luminaire industriel sur la face intérieure du bâtiment droit, à l'écart de
  l'échelle : tube, cage de protection, capot et embouts boulonnés. Interrupteur
  réutilisable, deux clignotements à l'allumage puis lumière faible et locale.
- Câble sur le pilier derrière PROJECTS, sous la coursive : une attache lâche,
  l'autre reste en place ; chute et oscillation amortie, état final conservé.
- Balise sur la couronne d'une tour lointaine à gauche, visible entre les piliers :
  lueur blanche fixe et halo discret, allumée à l'arrivée. Interrupteur réutilisable ;
  trois pulsations à l'allumage, puis lumière stable ; extinction au clic suivant.
- Seule la chute du câble est unique par chargement ; pas de boucle ni persistance.
  Mouvement réduit : état final immédiat sans clignotement ni chute animée.
  Ouverture d'un contenu/lecteur : terminer les effets en cours et désactiver
  les nouveaux clics. Le panorama mobile conserve ces détails facultatifs.
- Géométrie séparée du contrôleur GSAP ; aucun moteur physique, aucune dépendance
  supplémentaire. Libérer animations, géométries et matériaux au démontage.
- Accès clavier aux mêmes actions, visible uniquement au focus pour ne pas
  ajouter de bulles dans la composition. Aucun changement des trois accès principaux.
- Tests : états et nettoyage, non-répétition, mouvement réduit, accès clavier,
  visibilité et absence d'obstacles devant les points de clic, clics réels Chrome,
  extinction/rallumage et arrêt des dessins GPU après chaque découverte.

## Ajustements autorisés après le prototype mobile — mur et audio

- Habiller toute la partie visible du mur gauche : câbles suspendus irréguliers,
  échelles, grilles, plaques et coursive, avec les primitives/batches existants.
- Haut-parleur cliquable sur la face intérieure du mur, centre à y = 13,5 : son
  bas dépasse la rambarde de la coursive (y = 12,2), sans collision avec l'échelle.
- PROJECTS à x = -7,5 au lieu de -5 ; conserver ensemble terminal, câbles propres,
  pose du personnage et cadrages rapprochés. SKILLS et CONTACT gardent leurs lieux.
- Bulles AUDIO et PROJECTS projetées depuis la scène, écart de 34 px au-dessus
  des objets, bornes d'écran ; masquage de l'accès AUDIO pendant les contenus.
- Lecteur HTML desktop séparé : ouverture par mesh/bouton, fermeture/clavier/focus,
  pause à la fermeture et au démontage, contrôles natifs et erreur lisible.
- Aucune piste fournie : `src/data/audio.ts` conserve `file: null`. Configuration
  future avec un fichier public relatif, compatible avec la base GitHub Pages.
- Garder le rendu à la demande : rotations statiques sorties du template,
  projections uniquement après rendu et libération des abonnements au démontage.
- Vérifications : unités (audio, focus, verrouillage des modales et projections),
  clic 3D réel du haut-parleur, bulles en 1440/2560 px, GPU au repos et parcours
  existants desktop/mobile via `npm run check:all`.

## Prototype mobile après M4 — autorisé

Le cadrage portrait précédent est rejeté visuellement malgré ses tests techniques.
Le prototype conserve la scène et le parcours desktop, avec sur mobile :

- Arrivée panoramique, pont/personnage et trois lieux visibles.
- Panorama légèrement rapproché après retour visuel ; remplissage blanc local
  sur la façade et la plateforme droite en mobile, sans nouvelle carte d'ombres.
  Intensité du remplissage réglée à 234 après renforcement à 260 puis réduction de 10 %.
- Trois destinations en bas de l'écran, sans bulles flottantes ni menu dupliqué.
- Affinage validé : sélecteur transparent sur deux rangées compactes (environ
  102 px), numéros et titres en ligne, zones tactiles conservées à 44 px.
- Premier appui sur une destination ou un objet : cadrage dédié, sans dialogue.
- « Consulter » : ouverture du contenu existant. Fermeture : retour au lieu
  sélectionné et focus sur Consulter. « Vue d'ensemble » rétablit le panorama.
- Les poses du personnage restent liées au contenu ouvert, pas au simple cadrage.
- En cas de panne 3D : retour aux accès HTML directs, sans étape caméra requise.
- Changement vers desktop : sélection mobile effacée, focus restauré au menu
  si le bouton mobile disparaît pendant une consultation.

Fichiers : `MobileExplorer.vue`, `usePortfolioNavigation.ts`, `sceneViews.ts`,
`CameraRig.vue`, intégration App/SceneViewport/WorkshopScene et styles séparés.
Ce prototype attend un retour visuel ; les panneaux ne sont pas redessinés ici.

## Objectif validé

Transformer le contenu du panneau latéral PROJECTS en un écran façon terminal
code, intégré au portfolio NODE_07. Le panneau conserve sa position à droite.
La scène Three.js reste telle quelle : aucune intégration de l'interface dans
l'écran 3D, aucun changement de caméra, de personnage ou de décor.

Statut : T1/T2 et les onglets projets sont implémentés et approuvés dans la
conversation. M3 est maintenant implémenté : trois points d'accès, vues caméra,
navigation HTML et commandes `skills` / `contact`. Les contenus des vrais
projets et les coordonnées restent à fournir. M4 a été autorisé, publication différée.
Ce chantier se situe après M2 et avant M3 ; chaque étape nécessite une validation
avant de poursuivre la suivante, conformément à `AGENTS.md`.

## T1 — Écran terminal dans le panneau

- Remplacer les fiches classiques par une présentation de console monochrome.
- Utiliser une typographie monospace, un en-tête de session et des blocs de sortie
  textuelle structurés, tout en conservant des titres et liens HTML sémantiques.
- Garder des contrôles visibles pour naviguer : aucune connaissance de commandes
  ne doit être nécessaire pour lire les projets ou fermer le panneau.
- Préserver le dialogue accessible : focus à l'ouverture, boucle Tab, Échap,
  restitution du focus et défilement interne sur petit écran.
- Présenter les données de démonstration comme telles, sans projets ni clients inventés.

Fichiers en place : `src/components/ui/ContentPanel.vue`, les composants de
`src/components/terminal/`, `src/composables/useModalDialog.ts`,
`src/composables/useTerminal.ts`, `src/data/projects.ts` et `src/styles/`.

Acceptation : le panneau ressemble à un écran terminal et reste utilisable au
clavier et sur mobile. L'ouverture et la fermeture du parcours PROJECTS ainsi
que l'accès HTML sans 3D fonctionnent. Aucun fichier de scène n'est modifié.

## T2 — Console interactive

Préalable demandé : socle de tests unitaires, couverture avec seuils par fichier,
pipeline CI et simplification des responsabilités. Voir `docs/TESTING.md`.
Ce socle est en place ; T2 a été autorisé ensuite.

Périmètre validé : `help`, `projects`, `session`, `clear` et `exit`, accessibles
par saisie ou boutons. Les commandes ignorent la casse et les espaces autour ;
une saisie vide ne fait rien, une commande inconnue produit un message d'aide.
Les sorties sont conservées pendant l'ouverture du panneau, dans une limite de
30 entrées. `clear` efface les sorties et `exit` ferme le panneau. Une fermeture
réinitialise la session : aucune persistance dans le navigateur.
La saisie est limitée à 160 caractères. Aucun historique de saisie par flèches,
autocomplétion n'est ajouté dans cette étape. L'extension `project <id>` est
implémentée pour ouvrir les onglets projets.

L'état (`useTerminal.ts`) et l'interprétation (`terminalCommands.ts`) sont séparés
de l'affichage (`TerminalScreen.vue` et `TerminalResponse.vue`).
Ne pas exécuter de JavaScript saisi, de commande système ou de requête backend.
Éviter les animations de frappe ou clignotements imposés pour lire les contenus.

## Extension T2 — Onglets projets

Extension T2 validée : retirer les fiches détaillées du répertoire et proposer une
liste cliquable. Un clic ou `project <id>` ouvre une page dédiée dans un onglet
interne au terminal. Les onglets sont réutilisés, sélectionnables et fermables ;
la console conserve son historique. `clear` conserve les onglets. Une fermeture
complète du panneau repart d'une console seule. Les vrais projets restent à fournir.

## Vérifications

- `npm run check:all` : tests avec couverture, TypeScript, build, implantation et Chrome.
- Adapter les tests aux évolutions de structure HTML du panneau.
- Vérifier clic terminal, menu HTML, fermeture, focus, mobile, mouvement réduit
  et chargement défaillant de la scène.
- Examiner les captures pour valider le style terminal et la lisibilité.

## M3 — SKILLS et UPLINK

Un terminal PROJECTS, un panneau SKILLS avec une carte imprimée et une boîte
aux lettres UPLINK, identifiés et placés dans `sceneViews.ts`, réutilisent le
panneau HTML et les commandes. UPLINK se situe plus à droite de son ancien
emplacement. Le survol et le focus sont partagés dans `useSceneHighlight.ts`.
Les données de profil
sont centralisées dans `src/data/portfolio.ts`. Chaque nouvelle ouverture
initialise la console sur la section choisie, sans perdre les onglets projets
durant une session. La silhouette a quatre poses statiques : sur le pont au
chargement, au clavier PROJECTS, en lecture de dos devant SKILLS et de trois
quarts dos pour poster une lettre dans UPLINK. La fermeture revient au pont.

M4 autorisé : livraison technique et optimisations. Aucun déploiement réalisé.

Affinage des accès : trois bulles compactes partagent `SceneCallouts.vue`,
les styles sont dans `src/styles/scene-callouts.css`. Les bulles restent
présentes dans le DOM pour restaurer le focus, mais sont masquées pendant
chaque vue rapprochée. Sur mobile, elles sont regroupées sur une rangée.
Les bulles n'affichent que numéro et titre ; PROJECTS et SKILLS sont abaissées
près des objets. L'écran PROJECTS est atténué au repos, et un contour clair
accompagne le survol et le focus clavier, avec une lumière locale modérée.
Les bulles 02 et 03 reprennent approximativement l'écart visuel entre la bulle
01 et son objet. Le survol est réinitialisé en vue rapprochée et le retour du
focus ne réactive pas le contour ; l'écran reste éclairé durant PROJECTS.
Les fichiers Chrome temporaires sont exclus des watchers Vite/VS Code et le
correcteur orthographique est configuré en français/anglais.

Correctif WebGL, étape 1 : la résolution des ombres utilise deux propriétés
scalaires 2048 × 2048, en préservant le vecteur Three.js. `check:all` et une
sonde Chrome temporaire confirment le correctif. Aucun changement du cadrage,
du redimensionnement ou de l'éclairage. Les tests GPU permanents ont ensuite été
ajoutés pour M4 ; voir `docs/WEBGL_AUDIT.md`.

Affinage visuel après correction des ombres : lumière générale réduite d'environ
20 %, puis remontée d'environ 6 % et encore 4 % (hémisphère 1,487 ; ambiante 0,2652 ; directionnelle 3,307). Les éclairages locaux
du terminal, du panneau et de la boîte aux lettres sont conservés pour la lisibilité.

## M4 — Livraison technique autorisée

- Tests GPU réels Chrome et Firefox : allocations, framebuffers, erreurs, cibles
  d'ombres desktop/mobile, contrôle négatif prouvant la détection d'une allocation nulle.
- Accessibilité axe, clavier avec onglets masqués exclus de la boucle, parcours
  des trois contenus, formats 320 à 2560 px, repli sur erreur/module absent/perte du GPU.
- Frontière d'erreur limitée à la scène ; qualité mobile DPR 1 / ombres 1024,
  préférences partagées dans `useMediaQuery`, aucun changement de caméra ou lumière.
- Validation des liens configurés, tests de session prolongée (2000 opérations).
- Budgets de bundle, build sous `/RdBallon/`, workflow qualité étendu,
  workflow Pages manuel et procédure dans `docs/DELIVERY.md`.
- Publication reportée explicitement : dépôt à créer/choisir plus tard. L'URL
  existante `https://rondballon.github.io/RdBallon/` ne constitue pas une cible
  d'écrasement autorisée. Contenus réels, test mobile physique et CI distante restent à faire.
