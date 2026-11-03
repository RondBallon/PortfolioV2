# M4 — Livraison technique

## État courant — 3 novembre 2026

Le dépôt `RondBallon/PortfolioV2` est configuré. Quality conserve les contrôles
rapides automatiques. La suite Chrome/Firefox et ses 300 cycles restent disponibles
dans Browser validation, manuel uniquement. La longue exécution distante a été
annulée le 30 octobre et ne vaut pas une validation complète du runner.
Pages reste manuel : audit, tests unitaires avec couverture, TypeScript, build,
implantation et budgets, puis publication sous le chemin du dépôt. Aucun site
n'a encore été publié. Les suivis ci-dessous conservent l'historique des étapes.

## Suivi — préparation Git et câble

`.gitignore` complété pour les dépendances, sorties/caches, rapports/profils,
fichiers sensibles usuels et métadonnées locales. Vérification avec Git sur
20 chemins exclus et 10 chemins conservés, dans un dépôt de test isolé sous
`.tmp/` ; le dépôt principal n'est pas initialisé.
Le câble garde sa chute puis balance plus largement et s'arrête progressivement
sur 6,4 secondes. `check:all` passe avec 178 tests et les contrôles navigateur,
y compris les 300 cycles d'endurance. Voir `TESTING.md`.

## Suivi — ambiance et endurance desktop

L'utilisateur valide le parcours téléphone et donne la priorité au desktop.
Les trois lumières générales sont réduites de 7 %, avec éclairages locaux et
remplissage mobile conservés. Aucun nouveau cadrage mobile dans cet ajustement.

Le contrôle Chrome production inclut désormais 300 cycles d'endurance et un
rapport mémoire/DOM/ressources WebGL. Les limites de mesure et seuils figurent
dans `TESTING.md` ; ils ne constituent pas une mesure exacte de la VRAM.
L'audit npm est ajouté aux workflows Quality/Pages, avec surveillance hebdomadaire.
Les fichiers `.env` et `.env.*` sont exclus avant le futur push. Les jobs distants
ne sont pas encore exécutés : le dépôt et la publication restent différés.

Validation locale : 177 tests et build réussis, audit npm sans vulnérabilité
connue, Chrome développement/production et Firefox production réussis. Sur
300 cycles d'endurance (150 animés / 150 réduits), compteurs DOM/WebGL constants
et heap JS de 13,42 à 14,02 MiB (+0,61 MiB, sous le budget de 3 MiB).
Ce relevé ne vaut pas une absence prouvée de fuite ni une mesure des FPS matériels.

## Suivi — composition du mur et audio

Le terminal PROJECTS est déplacé vers la gauche avec ses câbles et cadrages.
Le mur reçoit un habillage plus large et un haut-parleur cliquable au-dessus de
la coursive. Le lecteur desktop est préparé sans piste ni autoplay ; configuration
dans `src/data/audio.ts`. AUDIO et PROJECTS utilisent des bulles projetées depuis
leurs objets, sans rafraîchissement GPU au repos. Voir `../PLAN.md` et `TESTING.md`.
Ces ajustements ne constituent pas une publication sur GitHub Pages.

Trois détails interactifs complètent ce décor : luminaire industriel à tube et
cage sur le mur intérieur droit, câble décroché sur le pilier gauche et balise
sur la couronne d'une tour lointaine. Lampe et balise s'allument/s'éteignent à
volonté ; seul le câble est à usage unique par chargement. Aucun effet ne tourne
en boucle et le mouvement réduit évite les flashes et la chute animée.
Voir `TESTING.md` pour les contrôles de clic, de clavier et de rendu au repos.

## Suivi — prototype mobile après retour visuel

Le parcours mobile M4 initial, techniquement testé, a été jugé insuffisant
artistiquement. Le prototype autorisé le remplace par un panorama puis une
sélection de destination, suivie de Consulter. La boîte aux lettres possède
son cadrage portrait et reste visible au-dessus des commandes. Les panneaux
existants sont conservés ; pas de refonte de leur interface dans ce prototype.
Les détails et tests du nouveau parcours figurent dans `../PLAN.md` et
`TESTING.md`. Les résultats M4 ci-dessous restent l'historique de livraison.

M4 et le renforcement des tests ont été autorisés dans la conversation.
La publication sur GitHub Pages est explicitement reportée : aucun dépôt n'est
encore configuré dans ce dossier. L'URL communiquée,
`https://rondballon.github.io/RdBallon/`, sert à connaître le type d'hébergement ;
aucun contenu distant n'a été remplacé.

## Changements

- Scène isolée dans `SceneViewport.vue` : erreur d'import/rendu ou perte de
  contexte => message visible et accès HTML aux trois contenus préservés.
  Le message occupe une zone distincte des bulles, y compris à 320 px.
- Qualité compacte à 700 px et moins : DPR 1, ombres 1024 × 1024. Desktop :
  plafond DPR 1,5, ombres 2048 × 2048. Rendu toujours à la demande.
- `useMediaQuery.ts` partage les préférences de mouvement et de format, avec
  retrait des écouteurs. Éclairage et comportement de caméra conservés.
- Boucle de focus corrigée : les contrôles de console masqués derrière un
  onglet projet sont exclus, comme les éléments cachés/inertes/non tabulables.
- Liens configurables validés : email sans injection d'en-tête, GitHub HTTPS
  sans identifiants ni hôtes trompeurs. Les valeurs absentes restent à renseigner.
- Description HTML actualisée. Aucun projet, client ou contact réel inventé.
- Tests GPU, clavier, accessibilité axe, session prolongée, production Pages,
  budgets JS/CSS et workflows. Voir [TESTING.md](TESTING.md).

## Vérification locale — 19 octobre 2026

- `npm run check` : 149 tests, typecheck, build, implantation et budgets réussis.
- `npm run check:all` : pipeline finale complète réussie après l'ajustement du
  message de repli, avec Chrome en développement et Chrome/Firefox en production.
- Couverture : instructions 99,87 %, branches 98,51 %, fonctions et lignes 100 %.
  Seuils par fichier inchangés ; seul `src/main.ts` est exclu.
- Chrome : vrais clics 3D, survol, focus, commandes, onglets, six formats,
  mouvement réduit, absence de dessins au repos et replis HTML.
- Chrome/Firefox : GPU sans erreur inattendue sur les parcours testés, ombres
  desktop/compactes valides. Production testée sous `/RdBallon/`.
- axe : aucune violation automatique détectée ; certains contrastes restent
  incomplets à cause des superpositions et nécessitent une revue humaine.
- Interface initiale JS + CSS : environ 35,6 KiB gzip ; total : 290,9 KiB.
  Le module 3D reste environ 947 kB minifié / 263,5 kB gzip. L'avertissement
  Vite au-dessus de 500 kB n'est pas masqué. Son chargement est séparé du HTML.

Captures examinées : `.tmp/m2-check/overview.png`, `mobile-projects.png` ; les
captures `no-webgl.png` vérifient également le repli lisible à 320 px. Les
parcours production sont dans `.tmp/production-check/`, Firefox dans
`.tmp/firefox-check/`. Ces preuves sont locales et ignorées par Git.

## Pipeline et GitHub Pages

Le workflow `quality.yml` exécute les contrôles à chaque push/PR : unitaires,
couverture, typecheck, build, implantation et budgets sous Linux, ainsi qu'un
audit npm dans un job séparé. Il ne publie rien. La suite longue est conservée
dans `browser.yml`, déclenché uniquement manuellement ; ses rapports PNG/JSON
incluent l'endurance et restent disponibles même si un contrôle échoue.

Le workflow `pages.yml` est déclenché uniquement manuellement. Il exige
un audit et `check` avant le build de publication et utilise `configure-pages` pour
déterminer le chemin réel du dépôt. Ce choix évite de figer `/RdBallon/` dans
l'application. Permissions d'écriture Pages/OIDC limitées au job de publication.

Pour publier le dépôt configuré :

1. Envoyer les sources et vérifier le workflow **Quality**.
2. Dans Settings → Pages, choisir la source **GitHub Actions**.
3. Compléter les contenus réels ou accepter les emplacements de démonstration visibles.
4. Déclencher **Publish GitHub Pages** sur la branche approuvée.
5. Vérifier l'URL produite, les trois panneaux et les assets depuis cette URL.

Simulation locale sans publier :

```sh
npm ci
npm run audit:deps
npm run check
```

Pour une validation navigateur complète explicite, utiliser `npm run check:all`
localement ou déclencher **Browser validation**. Cette suite reste coûteuse sur
le runner et son exécution distante complète reste à établir.

`test:production` construit dans `.tmp/production-dist/` sous `/RdBallon/`
et démarre ses propres previews. Il ne modifie pas `dist/`. Pour préparer
manuellement un build avec un autre chemin sous PowerShell :

```powershell
$env:VITE_BASE_PATH = '/nom-du-depot/'
npm.cmd run build
npm.cmd run preview
Remove-Item Env:VITE_BASE_PATH
```

La procédure suit la [documentation officielle GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Limites et travaux ouverts

- Dépôt configuré ; suite longue distante non validée intégralement et publication Pages encore à effectuer manuellement.
- Vrais projets, présentation, email et disponibilité : à fournir avant diffusion.
- Parcours téléphone approuvé par l'utilisateur ; Safari, lecteur d'écran,
  mémoire/FPS sur appareil physique restent distincts et non mesurés localement.
- Contrastes sur la scène : captures revues, mais les vérifications axe incomplètes
  ne sont pas une certification d'accessibilité.
- L'effet artistique de recul au redimensionnement reste au backlog, conformément
  à la demande. Aucun nouveau jalon ou effet visuel supplémentaire engagé.
