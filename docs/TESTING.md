# Tests et maintenance

## Lisibilité du terminal

Les tests couvrent l'absence de barres redondantes, l'aide clavier accessible,
l'historique focalisable, les cinq raccourcis, l'état vide après `clear`, le
masquage des raccourcis dans les projets et le focus après fermeture du dernier
onglet. Chrome mesure la place des sorties (au moins 55 %), la police (au moins
15 px), la largeur de saisie, les hauteurs des commandes et le maintien du
panneau dans l'écran, sur desktop et petits formats. Les contrôles axe et les
parcours de saisie/onglets restent actifs dans `test:m2`.

## Répartition validée le 3 novembre 2026

- **Quality** : audit des dépendances et `npm run check` sur push/PR, lancement manuel et contrôle hebdomadaire. Tests unitaires, couverture, TypeScript, build, implantation et budgets de taille restent bloquants.
- **Publish GitHub Pages** : lancement manuel, audit et `check`, puis build sous le chemin réel du dépôt et publication. Aucun navigateur ni cycle d'endurance ne bloque cette publication.
- **Browser validation** : lancement manuel uniquement, audit et `check:all`, incluant Chrome développement, Chrome/Firefox production, GPU natif, accessibilité et 300 cycles d'endurance. Captures et rapports sont conservés même en cas d'échec.

Les commandes npm, les scénarios, les budgets et les seuils de couverture sont
conservés. Une modification des interactions ou du rendu nécessite toujours les
vérifications navigateur appropriées. La suite longue distante a été interrompue
le 30 octobre ; sa validation complète sur le runner reste à établir. La séparation
des workflows ne résout pas à elle seule sa lenteur. Ne pas la lancer implicitement
pour un changement de documentation ou lors d'une publication Pages.

## Diagnostic de lecture GPU sur le runner

Les diagnostics CDP sont conservés dans `gpu-log.json`. Seul le message exact
du pilote `GPU stall due to ReadPixels` de source `rendering`, niveau `warning`
et catégorie `Performance` est classé comme avertissement de synchronisation.
Il reste visible dans le rapport, y compris sa variante de fin de répétition.
Toute autre entrée GPU collectée reste bloquante. Les erreurs natives WebGL,
framebuffers incomplets et pertes de contexte inattendues restent contrôlés
indépendamment par la sonde et ses contrôles négatifs. Les tests de classification
refusent notamment les erreurs, les messages inconnus et les suffixes d'erreur.

## Démarrage Chrome en CI

En CI, les commandes CDP disposent de 60 secondes au lieu des 10 secondes locales :
le redimensionnement de la cible WebGL peut bloquer le renderer logiciel au-delà
du délai local. Cela ne modifie pas les assertions de rendu, les budgets mémoire
ni les tests d'arrêt des dessins. Les grandes étapes de format sont journalisées.

Les clics 3D sur les découvertes attendent la disparition du survol précédent,
puis le survol de la cible avant l'appui. Les événements CDP sont horodatés pour
représenter un clic de 50 ms indépendamment de la latence du runner : la bibliothèque
rejette les appuis de plus de 300 ms. Le contrôle navigateur exige qu'un appui de
400 ms soit refusé, puis qu'un clic de 50 ms allume la lampe malgré un délai réel
de 400 ms entre les commandes. Les durées reçues par le canvas sont contrôlées
et enregistrées dans `discovery-input.json`. Le test vérifie aussi que la cible
n'est pas couverte par du HTML.
L'état attendu reste obligatoire après un seul clic réel. La progression est
journalisée et une capture `failure.png` accompagne le rapport en cas d'échec.

Browser validation installe explicitement Chrome for Testing stable et transmet
son chemin via `CHROME_PATH`. Les tests locaux conservent leur navigateur habituel.
Le démarrage DevTools dispose de 60 secondes, avec chaque requête HTTP limitée
à une seconde. Un arrêt ou une erreur du processus interrompt immédiatement
l'attente ; `failure.json` conserve le chemin, le code de sortie et les dernières
sorties du navigateur (100 000 caractères maximum). Les contrôles GPU et leurs
seuils restent inchangés. Un contrôle négatif local lance un exécutable qui refuse
les options Chrome pour vérifier l'arrêt rapide, les diagnostics et le nettoyage.

## Affinage de la silhouette

Les quatre poses vérifient leur gabarit et leurs pieds au sol, la libération
des ressources et l'absence d'interception des raycasts. Le test de silhouette
contrôle aussi l'opacité du corps noir, la finesse du contour (accentuée sur le
haut du corps) et le décalage des pieds. Le contrôle Vue conserve une seule pose
visible et vérifie la proximité de la lettre avec la fente UPLINK. Les captures
Chrome permettent la revue des vêtements et des postures ; elles ne prouvent
pas à elles seules la qualité artistique.

Validation de cet affinage : 179 tests réussis avec couverture (instructions
99,82 %, branches 98,77 %, fonctions/lignes 100 %), TypeScript, build, implantation
et budgets. Les 14 tests de modèles sont rejoués après l'ajustement final de
corpulence ; les quatre vues sont revues dans les captures Chrome.

## Endurance desktop et dépendances

Deux exceptions de versions limitées à `js-beautify` sont déclarées dans les
`overrides` npm : `glob` 14.0.2 et `editorconfig` → `minimatch` 11.0.1. Elles
corrigent [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4)
et [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) dans les outils de test,
sans rétrograder `@vue/test-utils`. Ces versions majeures dépassent les plages
déclarées par les parents ; vérifier l'installation depuis le lockfile, le
formatage HTML Vue et la résolution EditorConfig après une évolution. Retirer
les exceptions lorsque les dépendances parentes acceptent les versions corrigées.

Le rendu logiciel des runners dispose de 60 secondes par cycle d'échauffement
et de 300 secondes par lot mesuré de 50 cycles. Les délais restent bornés et
ne modifient ni les 300 cycles ni les budgets mémoire/DOM/WebGL. Browser validation
réserve 35 minutes à la suite complète, Pages 15 minutes au build vérifié. Le journal et
`endurance.json` indiquent la phase atteinte ; une évaluation échouée inclut sa
source dans le diagnostic.

`npm run audit:deps` exécute `npm audit --audit-level=low` sur toutes les
dépendances, y compris les outils de développement. Une vulnérabilité à partir
du niveau low ou une erreur réseau fait échouer ce contrôle ; aucune correction
automatique n'est lancée. Quality possède un job dédié sur push/PR, lancement
manuel et chaque lundi à 05:15 UTC. La publication Pages vérifie aussi l'audit.
Ces contrôles distants sont configurés dans `RondBallon/PortfolioV2`.

`test:production` ajoute une phase d'endurance à Chrome : 12 cycles avec les
animations habituelles (et leurs interruptions), 24 cycles d'échauffement puis
300 cycles mesurés, en six lots de 50 : 150 avec animations normales et
interruptions rapides, 150 en mouvement réduit. Les animations du dernier cycle
se terminent avant chaque mesure pour comparer le même état de vue d'ensemble.
Chaque cycle ouvre un contenu, saisit une commande projet, ouvre/referme son
onglet et le contenu, ouvre/ferme le lecteur et bascule les deux lumières.
Ces événements DOM fonctionnent dans le vrai navigateur, avec le vrai WebGL ;
aucune méthode interne de Vue n'est appelée pour piloter l'application.

Après échauffement et chaque lot, Chrome effectue un GC puis relève le heap JS
retenu et les compteurs DOM/écouteurs/documents. Une sonde native compte les
créations/suppressions de buffers, textures, programmes, shaders, framebuffers,
renderbuffers et VAO WebGL. Ses métadonnées sont faibles et ne retiennent pas
les objets mesurés. Un buffer volontairement non libéré et une allocation JS
volontairement retenue vérifient les deux détections ; ils sont libérés avant
les lots mesurés. Le script de cycle est compilé une seule fois pour éviter
de confondre les métadonnées CDP des évaluations avec une rétention applicative.

Budgets fixes par rapport à la référence échauffée : croissance JS au plus
`max(3 MiB, 10 %)`, au plus 8 nœuds et 8 écouteurs DOM supplémentaires, aucun
document ni objet WebGL vivant supplémentaire. Le rendu doit ensuite s'arrêter.
Les compteurs WebGL suivent les créations/suppressions explicites, pas les octets
physiques du pilote graphique.
Rapport : `.tmp/production-check/endurance.json`, conservé par la CI. Ces seuils
signalent une régression sur le scénario testé ; ils ne prouvent pas l'absence
de toute fuite et ne mesurent ni les FPS matériels ni le nombre exact d'octets VRAM.

Protocole : [heap JS](https://chromedevtools.github.io/devtools-protocol/tot/Runtime/#method-getHeapUsage),
[compteurs DOM](https://chromedevtools.github.io/devtools-protocol/tot/Memory/#method-getDOMCounters),
[GC](https://chromedevtools.github.io/devtools-protocol/tot/HeapProfiler/#method-collectGarbage).

Résultat local du 19 octobre 2026 : 300 cycles réussis (150 animés / 150 réduits).
Heap JS retenu : 13,42 → 14,02 MiB, soit environ +0,61 MiB, sous le budget de
3 MiB applicable à cette référence. Les 221 nœuds DOM et 49 écouteurs restent
constants, comme les 299 buffers, 10 textures, 15 programmes, 4 framebuffers
et 187 VAO WebGL. Les deux contrôles négatifs et l'arrêt du rendu passent.
Cette légère hausse JS reste à surveiller sur des sessions plus longues ; elle
n'est pas présentée comme une preuve d'absence de fuite. Le rapport JSON contient
les sept relevés, les compteurs et la validation des budgets. `check`, Chrome
développement/production et Firefox production passent ; l'audit npm retourne
zéro vulnérabilité connue. Aucun seuil de couverture n'a été diminué.

## Régressions des découvertes facultatives

`tests/discoveries.test.ts` vérifie les séquences finies, la chute unique du câble,
les interrupteurs lampe/balise (extinction, rallumage, interruption des séquences),
le mouvement réduit, les changements de contexte, le nettoyage et les états visuels.
Le câble couvre aussi la continuité de vitesse à la sortie de chute, plusieurs
changements de direction, l'amortissement et la vitesse quasi nulle avant l'arrêt.
Chrome attend la durée partagée de 6,4 s avant de vérifier l'arrêt du rendu.
Préparation Git : vérification native de `.gitignore` dans un dépôt de test isolé
sous `.tmp/` : 20 chemins privés/générés sont exclus, 10 chemins de sources,
lockfile, workflows et réglages partagés restent inclus. Le dépôt principal
n'est pas initialisé. Aucun fichier `.env`, `.npmrc` ou extension courante de
clé privée n'a été repéré dans les sources lors de ce contrôle.
Validation de cet affinage : `npm run check:all` réussi, 178 tests, TypeScript,
build, Chrome développement/production avec 300 cycles d'endurance et Firefox.
Un raycast sur le décor réel vérifie que les trois objets sont dans le champ et
accessibles sans traverser les bâtiments. Les contrôles HTML partagent l'état des
clics 3D, conservent les découvertes après fermeture des contenus et se retirent
si la scène devient indisponible. La navigation clavier les révèle au focus.

Chrome clique réellement sur chaque objet, attend sa stabilisation et vérifie
que le câble ne retombe pas. Les lumières sont ensuite éteintes/rallumées au
clavier et le rendu doit s'arrêter au repos après chaque séquence. Le parcours existant
des contenus et les contrôles WebGL restent actifs après ces découvertes.
Les gestionnaires de clic/survol du `v-for` conservent leur identité : TresJS
ne doit pas accumuler de listeners à chaque changement de propriétés. Le clic
sur un luminaire après plusieurs consultations de contenu vérifie cette régression.

Validation finale : `npm run check`, `npm run test:m2` et `npm run test:production`
réussis. 177 tests unitaires ; couverture 99,82 % des instructions, 98,76 % des
branches, 100 % des fonctions/lignes. Chrome développement/production et Firefox
production passent, y compris les contrôles GPU et les parcours existants.

## Régressions mur, projections et audio

`tests/audio.test.ts` couvre l'absence de piste, la base Pages, les contrôles
natifs sans autoplay, les erreurs, la pause à la fermeture/démontage, le clavier,
le retour du focus et le passage entre deux modales sans déverrouiller le scroll.
`tests/scene.test.ts` couvre le clic/survol du haut-parleur, les accès désactivés,
la projection des ancres, sa déduplication, les coordonnées invalides et le
nettoyage des abonnements. La projection est attachée au rendu réel de TresJS.

Chrome vérifie le clic 3D sur le haut-parleur surélevé, l'ouverture clavier AUDIO,
la fermeture par Échap, axe et la position de la bulle à 1440 et 2560 px. Le test
GPU au repos reste obligatoire : une rotation recalculée dans le template avait
provoqué une dépendance de rendu dans TresJS ; les rotations statiques sont
maintenant stables. Sans fichier audio fourni, aucune lecture sonore réelle
n'est revendiquée ; la configuration de la source est vérifiée en tests unitaires.

Validation de cet ajustement : `npm run check:all` réussi, 165 tests unitaires,
couverture 99,79 % des instructions et 98,36 % des branches, TypeScript/build,
implantation/budgets, Chrome développement/production et Firefox production.

M4 ajoute les tests GPU permanents après le correctif décrit dans
[WEBGL_AUDIT.md](WEBGL_AUDIT.md). Chrome et Firefox vérifient maintenant de vrais
appels WebGL : allocations de dimensions positives, framebuffers complets avant
dessin/effacement et `gl.getError()`. Les logs GPU natifs complètent cette sonde.
Les résultats jsdom seuls ne valent jamais une absence d'erreurs WebGL.

M3 : les tests couvrent également SKILLS et UPLINK, les sessions dédiées,
les contacts manquants ou renseignés, les cadrages et la restitution du focus.
Le script historique `test:m2` vérifie les trois points d'accès : clics
3D réels, survol et navigation HTML au clavier sur mobile sans scène chargée.
La carte imprimée et sa libération sont testées ; le panneau SKILLS et la boîte
UPLINK couvrent clic, survol, sortie du pointeur et maintien du focus clavier.
Les bulles couvrent les trois destinations, leurs libellés, le focus, le
masquage à l'ouverture et le retour à la fermeture. Chrome vérifie aussi leur
taille compacte et les cibles tactiles mobiles.
Régression de fermeture : Chrome compare le terminal au repos avant/après
ouverture, indépendamment du contour de focus du bouton HTML. Les tests unitaires
couvrent le survol périmé, sa désactivation pendant les contenus, l'écran actif
et le retour du focus sans nouvelle surbrillance. Les logs Vite des parcours
Chrome ne doivent contenir aucune erreur de watcher ni EBUSY.

## Commandes et pipeline

Utiliser Node.js 24.15+ (branche 24) ou 26+, puis `npm ci`.
Sous PowerShell, remplacer `npm` par `npm.cmd` si les scripts PowerShell sont bloqués.

| Commande | Contrôle |
| --- | --- |
| `npm run audit:deps` | Vulnérabilités connues npm, seuil low, sans modification des paquets |
| `npm test` | Vitest : tests unitaires et intégration des composants Vue |
| `npm run test:watch` | Même suite en mode surveillance |
| `npm run test:coverage` | Tests + seuils de couverture par fichier |
| `npm run test:layout` | Implantation des tours et marge avec la mégastructure |
| `npm run test:m2` | Chrome réel en développement : interactions, GPU, axe et replis |
| `npm run test:firefox` | Firefox réel : GPU, desktop/mobile, trois panneaux et perte de contexte |
| `npm run test:production` | Build isolé sous `/RdBallon/`, budgets, Chrome avec endurance mémoire et Firefox |
| `npm run test:bundle` | Budgets gzip du build `dist/` |
| `npm run check` | Couverture, TypeScript, build, implantation et budgets |
| `npm run check:all` | Contrôles précédents + Chrome dev et Chrome/Firefox production |

`check` s'arrête dès qu'un contrôle échoue. La configuration Vitest réutilise la
configuration Vue/Vite du projet. Les rapports HTML et LCOV sont générés dans
`coverage/` (ignoré par Git). Seul `src/main.ts` est exclu de la couverture ; les
composants de scène et les générateurs de géométrie sont inclus.

Seuils bloquants **pour chaque fichier** : lignes 90 %, instructions 90 %,
branches 85 %, fonctions 85 %. Ne pas les diminuer pour masquer une régression.
Un seuil n'est pas une preuve d'absence de bugs : vérifier aussi les effets
observables et les cas limites pertinents à chaque changement.

## Scénarios couverts

Prototype mobile après M4 : sélection des trois destinations sans ouvrir le
dialogue, caméra distincte de l'état de contenu/personnage, action Consulter,
restitution du focus à la fermeture, retour au panorama, sélection par clic
3D, retour aux liens directs après panne et redimensionnement pendant une
consultation. Chrome capture le panorama et chaque lieu, dont la boîte aux
lettres, et vérifie l'absence d'ouverture au premier appui. Les tests de caméra
couvrent les trois cadrages compacts, le mouvement réduit et le retour desktop.
Ces contrôles techniques accompagnent une revue visuelle et ne valident pas à
eux seuls la direction artistique mobile.

| Domaine | Cas vérifiés |
| --- | --- |
| Navigation | État initial, ouvertures répétées, déclencheur explicite ou de secours, déclencheur supprimé, fermetures répétées, réouverture avant fin d'une fermeture |
| Mouvement réduit | Préférence initiale, changement pendant la session, retrait de l'écouteur au démontage |
| Dialogue | Montage ouvert/fermé, ouverture par props, bouton Fermer, événement natif cancel/close, verrouillage et restitution du scroll, démontage ouvert/fermé |
| Focus | Focus initial, boucle Tab/Shift+Tab, Tab au milieu des contrôles, contenu sans contrôle, restitution au déclencheur |
| Console | Démonstrations explicites, absence de faux liens, navigation par boutons, saisie locale et remise à zéro à la réouverture |
| Commandes T2 | Liste blanche, casse, espaces, saisie vide/inconnue/trop longue, chaînes de code affichées sans interprétation, historique borné, clear/exit, boutons équivalents, annonces accessibles et retour du focus |
| Application | Les quatre accès HTML, activation de la scène, survol/focus, échec de chargement de la scène avec contenu toujours disponible |
| Caméra | Vue initiale, entrée/sortie PROJECTS, interruption et destruction des tweens, mouvement réduit activé en cours, cadrage mobile, remplacement de caméra |
| Terminal | Survol, sortie du pointeur, maintien de la surbrillance par focus, clic, changement de teinte sur l'écran réellement visible |
| Personnage | Une seule des quatre poses visible, passage par toutes les sections et retour au pont, position initiale sur la passerelle, lettre près de la fente, pieds au sol, absence d'interception des raycasts, libération des ressources |
| Géométrie | Valeurs finies, architecture déterministe, texture petite et monochrome, libération des géométries/matériaux/textures, onze tours sans chevauchement et marge avec la mégastructure |
| Chrome | Vrai raycast, différence visuelle au survol, clic, clavier, focus, vues desktop/mobile/large, défilement du terminal, chargement 3D défaillant, erreurs runtime |

Les tests unitaires utilisent jsdom, qui ne fournit ni WebGL ni les dialogues
modaux natifs. Les appels canvas 2D, le dialogue, TresJS et GSAP sont simulés
uniquement là où nécessaire dans `tests/`. Les générateurs utilisent réellement
Three.js, sans GPU. Les tests Chrome ne chargent aucune de ces simulations.
Les captures facilitent la revue visuelle ; elles ne sont pas comparées à une
image de référence pixel par pixel. Les performances d'un appareil moyen restent
à vérifier sur appareil réel. Aucune suite ne garantit tous les scénarios futurs.

Les onglets projets sont aussi vérifiés : ouverture par clic/commande, identifiant
inconnu, absence de doublons, sélection, fermeture active/inactive, focus après
fermeture, conservation après clear et remise à zéro à la fermeture du terminal.

Dernière validation unitaire du prototype mobile : 155 tests réussis.
La pipeline `npm run check:all` est passée intégralement, incluant compilation,
Chrome en développement et Chrome/Firefox sous le chemin de production Pages.
Couverture : instructions 99,87 %, branches 98,43 %, fonctions 100 %,
lignes 100 % (hors point d'entrée `src/main.ts`). Ces chiffres décrivent la
dernière exécution ; les rapports générés restent la source pour les futures mesures.

## CI

`.github/workflows/quality.yml` se déclenche sur push, pull request ou manuellement.
Il se déclenche aussi chaque lundi à 05:15 UTC. Deux jobs Linux indépendants
vérifient l'audit de sécurité et `check`, avec Node 24 et installation depuis le
lockfile. Le rapport de couverture est conservé comme artifact.

`.github/workflows/browser.yml` est manuel uniquement. Il installe Chrome for
Testing sur Windows Server 2025 et exécute l'audit puis `check:all` avec Node 24.
Les captures et rapports JSON sont conservés comme artifacts, y compris en cas
d'échec. Aucun de ces deux workflows ne publie le site.

`.github/workflows/pages.yml` reste manuel. Son build Linux exige l'audit et
`check`, puis construit avec la base fournie par `configure-pages`. Seul son job
de déploiement possède les permissions d'écriture Pages/OIDC.
Le workflow doit être exécuté dans le dépôt GitHub pour confirmer son résultat
distant ; sa présence locale ne vaut pas une exécution CI réussie.

Pour Chrome local, `CHROME_PATH` permet de choisir l'exécutable. Le script
d'intégration démarre son propre Vite sur 5178 et Chrome sur 9238, puis les ferme.
Ces ports doivent être libres ; les profils et captures sont dans `.tmp/`.
Firefox utilise `FIREFOX_PATH`, Vite 5180 et BiDi 9240. Les profils sont uniques
par lancement ; aucun nettoyage récursif des profils n'est effectué. Les tests
ferment les processus headless qu'ils démarrent.

## Contrôles M4 et preuves locales

- `scripts/browser-gpu-probe.mjs` est injecté avant l'application, sans dépendre
  des outils de développement Vue. Les erreurs restent accumulées dans le
  rapport après lecture de `getError()`. Les diagnostics enregistrés sont bornés.
- Ombres réelles 2048 × 2048 en desktop, 1024 × 1024 en mode compact ; DPR
  compact plafonné à 1. Chrome vérifie aussi l'arrêt des dessins au repos.
- Un contrôle négatif crée volontairement une allocation 0 × 0 sur un canvas
  isolé et exige que la sonde échoue. Le test recharge ensuite une page saine.
  Cette erreur attendue ne remplace jamais le contrôle des erreurs applicatives.
- Chrome teste trois scénarios distincts : import 3D bloqué, perte native
  du contexte, API WebGL absente au chargement. Dans le dernier scénario,
  seul le message de constructeur Three.js attendu est accepté ; toute autre
  erreur reste bloquante. Les trois contenus HTML doivent rester utilisables.
- Six formats : 320 × 568, 390 × 844, 768 × 1024, 900 × 420, 1440 × 900,
  2560 × 1080. Ce sont des formats émulés, pas des téléphones physiques.
- axe-core teste WCAG A/AA, 2.1 AA et 2.2 AA sur l'accueil, les trois panneaux,
  un onglet projet, les petits formats et le repli. Aucune violation détectée
  sur les parcours locaux ; des vérifications `color-contrast` restent
  `incomplete` (superposition sur la 3D). Revue humaine toujours requise.
- Unitaires : liens email/GitHub valides et malformés, schémas dangereux,
  hôtes trompeurs, préférences indépendantes, arrêt des écouteurs, frontière
  d'erreur de scène, contrôles invisibles exclus du focus, 2000 opérations
  de console avec invariants d'historique/identifiants/onglets.
- Budgets bloquants : interface initiale JS + CSS < 60 KiB gzip, chaque module
  < 320 KiB, total JS + CSS < 400 KiB. Ils ne prétendent pas mesurer les FPS.

Rapports : `.tmp/m2-check/`, `.tmp/production-check/`, `.tmp/firefox-check/`
pour captures et GPU, `accessibility.json` pour axe, `.tmp/bundle.json` pour
les tailles. Les profils restent locaux ; la CI ne téléverse que PNG/JSON.
Le build Pages de test est dans `.tmp/production-dist/` et ne modifie pas `dist/`.
Safari, lecteur d'écran réel et GPU de téléphone ne sont pas couverts localement.

## Architecture KISS / DRY

- Les composants Vue gardent le template et une petite coordination typée.
- La navigation appartient à `usePortfolioNavigation`, le cycle de vie du
  dialogue à `useModalDialog`. Ne pas dupliquer leurs états dans les composants.
- Les styles du panneau et du terminal sont dans `src/styles/`. Le style global
  gère le shell plein écran ; les sélecteurs du terminal ciblent sa structure et
  les sélecteurs génériques sont préfixés par `.terminal-screen`.
- L'état de console et des onglets appartient à `useTerminal`, l'interprétation
  à `terminalCommands.ts`, les entrées projets à `src/data/projects.ts`.
- Les modèles procéduraux restent séparés du DOM et de la navigation. La caméra
  et le terminal partagent les coordonnées définies dans `sceneViews.ts`.
- Une logique de quelques lignes ne justifie pas systématiquement un nouveau
  module. Extraire selon la responsabilité et la réutilisation, pas par quota.
- Toute modification de comportement ajoute un scénario utile ou adapte un
  scénario existant. Préférer les effets observables aux snapshots et aux tests
  qui recopient l'implémentation. Garder les tests isolés et déterministes.
- M4 est autorisé et préparé ; publication différée par l'utilisateur. Toute
  évolution supplémentaire reste soumise à son accord.

Références : [Vitest Coverage](https://vitest.dev/guide/coverage),
[Vue Test Utils](https://test-utils.vuejs.org/),
[image CI Windows 2025](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-Readme.md).
