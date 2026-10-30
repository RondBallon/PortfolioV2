# NODE_07 — portfolio 3D

Portfolio immersif monochrome Vue 3 / TresJS / Three.js. **La référence visuelle se trouve dans `public/reference/node07-art-direction.png`.**

Priorité actuelle au desktop ; le parcours téléphone est approuvé par l'utilisateur.
L'éclairage général est abaissé de 7 %, avec les éclairages locaux conservés.
La pipeline inclut l'audit npm automatique et un test d'endurance Chrome en
production sur 300 cycles, avec suivi de mémoire JS/DOM et ressources WebGL.
Les fichiers `.env` et `.env.*` sont exclus du futur dépôt. Voir
[docs/TESTING.md](docs/TESTING.md) pour les mesures et leurs limites.

Le personnage utilise une silhouette fine aux vêtements plus souples, sans
col montant, avec un cou court et des appuis asymétriques. Ses quatre poses restent statiques,
avec un contour blanc discret et aucune interception des clics 3D.

## Habillage du mur et canal audio

Le mur gauche reçoit des câbles irréguliers, deux échelles, des panneaux et une
coursive en hauteur. Le haut-parleur industriel se trouve entièrement au-dessus
de sa rambarde. PROJECTS est décalé de 2,5 unités vers la gauche pour séparer
terminal, carte et boîte aux lettres ; ses câbles, sa caméra et la pose de saisie
suivent le déplacement. Le panorama mobile garde les trois lieux visibles.

Sur desktop, cliquer sur le haut-parleur ou sa bulle **AUDIO** ouvre un petit
lecteur HTML monochrome, accessible au clavier et fermé par Échap. AUDIO et
PROJECTS suivent leurs objets par projection de leurs coordonnées 3D ; leurs
bulles restent 34 px au-dessus du sommet de l'objet. La projection est mise à
jour après un rendu effectif, sans entretenir de boucle GPU au repos.

La piste reste **à renseigner**, sans téléchargement ni lecture automatique.
Pour l'ajouter, déposer un fichier dans `public/audio/`, puis renseigner `title`
et `file` dans `src/data/audio.ts` (exemple : `audio/ambience.ogg`). Le chemin
respecte la base GitHub Pages. Les contrôles natifs proposent lecture et volume ;
fermer le lecteur met la lecture en pause. Une piste inaccessible est signalée.

Trois détails se découvrent au clic : le luminaire industriel à tube et cage sur la face intérieure
droite, le câble accroché au pilier derrière PROJECTS et une balise sur une tour
lointaine, au-dessus de sa couronne, avec une lueur fixe visible. La lampe
clignote deux fois à l'allumage puis reste tamisée ; le câble lâche une attache,
tombe et se stabilise. Lampe et balise sont des interrupteurs réutilisables :
un clic éteint, un autre rallume ; la balise répond par trois pulsations à
l'allumage. Elle est allumée au chargement pour rester repérable. Seul le câble
fonctionne une fois par chargement. Aucune boucle ni stockage persistant.
Le mouvement réduit applique directement l'état final, sans flash.
Une navigation clavier discrète apparaît au focus pour ces mêmes actions.
Les géométries sont dans `discoveryModel.ts`, les séquences dans
`useDiscoveryMotion.ts`, les emplacements dans `src/data/sceneDiscoveries.ts`.
Le câble conserve sa chute initiale puis balance plus largement, avec amortissement
et arrêt progressif sur 6,4 secondes ; réglages partagés dans `CABLE_MOTION`.

Le `.gitignore` couvre aussi dépendances, builds, caches, rapports/profils de test,
logs, fichiers d'authentification et extensions courantes de clés privées.
Sources, assets, docs, `package-lock.json`, workflows et réglages VS Code partagés
restent versionnables. Aucun fichier sensible n'est supprimé par ces exclusions.

## M3 — Trois points d'accès

Le prototype mobile propose maintenant un parcours distinct : panorama d'arrivée,
trois destinations en bas, cadrage au premier appui puis **Consulter** pour ouvrir
le contenu. La fermeture revient au lieu sélectionné ; **Vue d'ensemble** rétablit
le panorama. Les anciennes bulles restent propres au desktop et au repli sans 3D.
Les panneaux existants sont conservés, en attente d'un retour visuel sur ce prototype.

M4 est autorisé et préparé : tests GPU permanents Chrome/Firefox, accessibilité,
repli sans 3D et build pour GitHub Pages. La publication reste reportée à la
demande de l'utilisateur. Détail et limites : [docs/DELIVERY.md](docs/DELIVERY.md).

Trois bulles compactes PROJECTS / SKILLS / CONTACT accompagnent les objets
dans la vue d'ensemble. Elles disparaissent à l'ouverture d'une section et
reviennent à la fermeture, avec restitution du focus. Sur mobile, ces bulles
sont réservées au repli sans 3D et regroupées en une rangée ; chaque bouton
garde une hauteur tactile de 44 px. Le parcours normal utilise le sélecteur de lieux.
Elles affichent uniquement leur numéro et leur titre. PROJECTS et SKILLS sont
placées plus bas, près du terminal et du plan. Le terminal conserve un écran
gris atténué ; un fin contour clair et l'éclaircissement du boîtier signalent
son survol et le focus clavier.
L'écran reste éclairé pendant PROJECTS, puis retrouve son état au repos à la
fermeture. Le focus HTML est restitué sans laisser la surbrillance 3D active.

Les watchers Vite/VS Code ignorent `.tmp/`, notamment le profil Chrome des tests,
pour éviter les erreurs EBUSY. Le correcteur utilise `cspell.json` en français
et anglais ; installer les extensions recommandées, dont le dictionnaire français.

PROJECTS, SKILLS et UPLINK s'ouvrent depuis les objets 3D ou le menu HTML,
avec survol, focus, cadrage caméra et fermeture par Échap. Chaque terminal
démarre sur sa section ; les commandes `projects`, `skills` et `contact`
permettent de consulter les autres contenus dans la même console.
Modifier `src/data/portfolio.ts` pour les technologies, la présentation,
l'email, GitHub et la disponibilité. Les contacts absents restent à renseigner,
sans lien factice. Les technologies listées décrivent le prototype, sans
prétendre documenter une expérience professionnelle. Les vrais contenus restent à fournir.

Dans la scène, PROJECTS reste un terminal ; SKILLS est un panneau métallique
portant une carte imprimée du secteur ; UPLINK est une boîte aux lettres
industrielle sur pied, avec une enveloppe coincée dans sa fente et une antenne.
La boîte se situe 2,5 unités plus à droite et 1,1 unité plus en avant que
l'ancien terminal de contact, sur la plateforme droite. Le cadrage caméra suit
ce placement. Ces objets ouvrent toujours le panneau HTML existant.

## Terminal Code — T2

T1/T2 et les onglets projets sont en place : le panneau latéral conserve sa place et son interface de fiches
est remplacée par un écran façon terminal code. Ce mini-projet reste dans
NODE_07, en Vue/HTML/CSS. La scène Three.js, l'écran du mesh, la caméra et les
deux poses du personnage ne sont pas modifiés dans ce chantier.

Le panneau affiche une console monochrome : typographie monospace, en-tête de
session, sorties textuelles et saisie locale. Des contrôles HTML accessibles
permettent de consulter le contenu sans connaître de syntaxe. Il s'agit d'une
interface de portfolio locale, pas d'un shell exécutant du code système.

Le contenu reste dans le panneau latéral existant : aucun écran HTML projeté
dans la scène, aucun remplacement du canvas, aucune section sous la scène.
Conserver l'ouverture depuis PROJECTS, la fermeture par bouton/Échap, la gestion
du focus et l'accès sans chargement de la 3D. M3 réutilise cette interface.
Voir [PLAN.md](PLAN.md).

| Commande | Action |
| --- | --- |
| `help` | Afficher l'aide et les commandes disponibles |
| `projects` | Ajouter les projets de démonstration aux sorties |
| `skills` | Afficher SKILLS et les technologies du portfolio |
| `contact` | Afficher UPLINK et les informations de contact |
| `project 01` | Ouvrir la page du projet 01 dans un onglet interne |
| `session` | Afficher les informations de session |
| `clear` | Effacer les sorties, garder les contrôles disponibles |
| `exit` | Fermer et restituer le focus au déclencheur |

Saisir une commande puis Entrée, ou utiliser les boutons. La casse et les espaces
autour sont ignorés. Les commandes inconnues sont affichées comme texte avec
un message d'aide ; aucun code n'est évalué. La saisie est limitée à 160 caractères
et l'historique à 30 sorties. La fermeture remet la console à zéro, sans stockage
persistant. Les flèches d'historique et l'autocomplétion ne font pas partie de T2.

## Onglets projets

Le répertoire présente des liens compacts vers les projets, sans blocs de stack,
rôle ou liens non disponibles. Le clic et `project <id>` ouvrent la même page
dans un onglet de la fenêtre du terminal. Un onglet existant est réutilisé ;
chaque onglet projet peut être fermé. `clear` efface uniquement la console et
conserve les onglets ouverts. Fermer le terminal réinitialise tout.
Les deux emplacements restent explicitement des démonstrations, avec une page
vide à compléter à partir des vrais projets.

## Démarrage avec Codex

1. Ouvrir ce dossier dans VS Code.
2. Ouvrir Codex et lui donner cette instruction :

   > Lis `AGENTS.md`, `docs/BRIEF.md`, `docs/ROADMAP.md`, `PLAN.md` et `docs/TESTING.md`. M4 est préparé. Travaille uniquement sur l'évolution explicitement demandée. La publication reste reportée.

3. Lancer le projet existant avec `npm run dev`.

## Lancer le prototype M3

Prérequis : Node.js 24.15+ (branche 24) ou 26+. Installation vérifiée avec Node.js 24.18.

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm run preview
```

Sous PowerShell, utiliser `npm.cmd` si la politique d'exécution bloque `npm.ps1`.

M1 comprend une scène TresJS statique en primitives : plateforme, dix piliers,
passerelle avec garde-corps, traversées lointaines, brouillard et éclairage blanc.
La résolution est plafonnée à 1,5 (1 sur les formats compacts en M4) et le rendu utilise le mode à la demande.
M2 ajoute le terminal PROJECTS cliquable, son éclaircissement au survol ou au
focus du contrôle HTML, une transition caméra GSAP et un panneau modal HTML.
Le menu et le bouton « 01 // PROJECTS » ouvrent le même panneau au clavier.
Fermer ou Échap revient à la vue d'ensemble et restitue le focus. Le mouvement
réduit supprime la durée des transitions. Les deux entrées sont des emplacements
de démonstration sans liens factices ; les informations restent à renseigner.
La scène occupe tout l'écran, sans sections ni footer sous le canvas. Le contenu
HTML s'ouvre dans un panneau au-dessus de la scène, même si le module 3D échoue.
Compétences et Contact sont accessibles depuis SKILLS et UPLINK, ainsi que
depuis le menu HTML, y compris si la scène ne charge pas.

Vérification du parcours dans Chrome headless avec Node.js 24
(le script Chrome n'utilise pas de bibliothèque d'automatisation supplémentaire) :

```sh
npm run test:m2
```

Le script démarre et arrête son propre serveur Vite (port 5178) et navigateur
(port de débogage 9238). Par défaut, il utilise Chrome installé sous Windows ;
définir `CHROME_PATH` pour un autre exécutable Chromium. Les captures desktop
et mobile sont écrites dans `.tmp/m2-check/` (ignoré par Git). Il vérifie clic
sur le mesh, clavier, Échap, focus, mobile, navigation rapide et accès au panneau
en cas d'échec de chargement du module 3D.

Une passe artistique après M2 reprend le cadrage bas, les piliers monumentaux,
les passerelles en treillis et les plans de brouillard de la référence. Les
conduites, échelles, joints, caillebotis et dalles utilisent cinq lots instanciés
pour limiter les appels de dessin. La matière du béton est procédurale (256 px),
l'écran et les câbles du terminal sont générés localement. La scène reste une
interprétation en primitives ; les captures M3 permettent d'en revoir le cadrage.
Une seconde passe ajoute des câbles fixes au sol, suspendus et sous la passerelle,
avec des tracés individuels asymétriques, des boucles et des affaissements variés,
regroupés en une géométrie, ainsi que onze tours industrielles lointaines
instanciées avec couronnements, antennes et liaisons techniques. La portée du
brouillard laisse apparaître ces plans de ville ; une lumière de remplissage et
des métaux moins sombres rendent les ombres plus lisibles sans ajouter de couleur.
Le quartier lointain occupe un plan séparé derrière les derniers piliers ;
`npm run test:layout` vérifie l'absence d'intersection avec la mégastructure,
une marge de deux unités et la séparation des corps des bâtiments.
Le mur gauche porte deux coursives sur consoles, une échelle, des conduites,
des descentes de câbles et un boîtier ventilé. Le vide brumeux de gauche laisse
voir trois tours supplémentaires et une portion de quai en hauteur, soutenue
par le bâtiment lointain. Des grilles de service varient les autres piliers.
Le contrôle headless ne valide pas les performances sur appareil réel.

Ajout validé après M2 : une silhouette humaine noire avec un léger contour blanc
occupe quatre poses statiques. À l'arrivée, elle regarde le vide depuis le pont
reliant les deux plateformes. À l'ouverture de PROJECTS, elle se tient devant
le clavier ; devant SKILLS, elle lit la carte de dos ; devant UPLINK, elle poste
une lettre de trois quarts dos. La fermeture la replace immédiatement sur le pont.
Le personnage n'intercepte pas les clics. Aucun déplacement, animation corporelle,
modèle externe ou moteur physique n'est utilisé.

La référence sert uniquement à la direction artistique ; elle n'est pas chargée
dans l'application. Aucun asset externe n'est utilisé ; les petites textures
de matière et d'écran sont générées par le code.

## Principes

- La 3D est réelle : ne pas utiliser l'image de référence comme faux décor.
- D'abord une scène fonctionnelle en primitives ; modèles GLB et détails ensuite.
- Navigation HTML alternative et accès direct aux projets.
- Aucun backend pour le MVP.

## Tests et architecture

```sh
npm test                 # Tests unitaires et intégration Vue
npm run test:watch       # Relance à chaque modification
npm run test:coverage    # Rapport HTML dans coverage/index.html
npm run check            # Couverture, typecheck, build, implantation et budget JS/CSS
npm run test:production  # Build /RdBallon/ et navigateurs réels Chrome + Firefox
npm run check:all        # Pipeline complète, Chrome dev et deux navigateurs en production
```

La CI GitHub Actions exécute les contrôles sur chaque push et pull request,
puis les parcours Chrome et Firefox dans un second job. Le workflow est fourni dans
`.github/workflows/quality.yml` ; son exécution distante nécessite un dépôt GitHub.
Les seuils de couverture s'appliquent par fichier : 90 % des lignes/instructions,
85 % des branches/fonctions. Seul `src/main.ts`, point d'entrée de démarrage,
est exclu. La logique de dialogue est isolée dans `useModalDialog.ts` ; les
styles du panneau et du terminal sont dans `src/styles/`, les templates restent
dans les composants Vue. Aucun changement de direction artistique.

Dernière validation unitaire locale : **178 tests passent**, 99,82 % des instructions,
98,76 % des branches, 100 % des fonctions et lignes, seuils par fichier respectés.
La pipeline vérifie aussi Chrome développement/production et Firefox production.
Le build conserve un avertissement de taille du module 3D. La CI distante et
les performances sur appareil réel restent à confirmer.

Consulter [docs/TESTING.md](docs/TESTING.md) pour les scénarios, les limites des
simulations et les règles de maintenance KISS/DRY.

## Documents

- `AGENTS.md` : consignes persistantes pour Codex.
- `PLAN.md` : plan du mini-projet Terminal Code dans le panneau latéral.
- `docs/BRIEF.md` : produit, direction artistique, interactions, architecture.
- `docs/ROADMAP.md` : jalons et critères d'acceptation.
- `docs/CODEX_PROMPTS.md` : prompts prêts à copier.
- `docs/TESTING.md` : tests, pipeline et règles d'architecture.
- `docs/DELIVERY.md` : périmètre M4, résultats locaux et livraison GitHub Pages différée.
