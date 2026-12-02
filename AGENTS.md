# Instructions Codex — NODE_07

Lire `docs/BRIEF.md` et `docs/ROADMAP.md` avant toute implémentation. Utiliser `public/reference/node07-art-direction.png` comme référence de composition et de lumière.
Lire aussi `PLAN.md` et `docs/TESTING.md` pour l'état courant et les contrôles requis.

## État courant et décisions validées
- Interface terminal allégée : historique lisible (15 px), sans grande bannière, barre NODE_07 / LOCAL ni indications clavier répétées. Saisie sur une ligne, raccourcis compacts Aide/Projets/Session/Effacer/Fermer sous l'historique ; aucun bouton SKILLS/UPLINK. Onglets visibles uniquement avec un projet ouvert, focus sur la saisie à la fermeture du dernier onglet. Panneau desktop plafonné à 640 px / 44vw (minimum 480 px, borné à l'écran) pour dégager le personnage. Workflows GitHub à préserver.
- CI simplifiée le 3 novembre 2026 : Quality lance l'audit et `check` sur push/PR, manuellement et chaque lundi. Pages reste manuel et exige ces contrôles rapides avant publication. La suite complète `check:all` (Chrome, Firefox, GPU, accessibilité et 300 cycles) reste inchangée dans le workflow manuel `Browser validation` ; ne pas la réintroduire dans Quality/Pages ni la déclencher sans demande explicite. Les seuils de couverture et budgets restent inchangés.
- Silhouette affinée puis allégée après retour visuel : buste étroit, épaules/manches/pantalon affinés, aucun col montant, cou court, tête façonnée et appuis décalés. Garder les quatre poses statiques, les mains/lettre près des objets et un contour plus fin sur le bas du corps. Ne pas réintroduire le col haut ni l'effet de veste épaisse rejetés visuellement.
- Câble cliquable : chute initiale conservée, balancement amorti élargi et arrêt lissé sur 6,4 s au total. Paramètres dans `CABLE_MOTION` (`src/data/sceneDiscoveries.ts`) partagés entre modèle, contrôleur et test navigateur. Garder la continuité de vitesse, le déclenchement unique et le mouvement réduit immédiat.
- `.gitignore` préparé pour dépendances/builds/caches, rapports/profils de test, logs, fichiers d'environnement/authentification et clés privées courantes. Garder sources, docs, assets, `package-lock.json`, workflows et les deux fichiers VS Code partagés versionnables. Ne pas initialiser/publier le dépôt sans demande.
- Priorité actuelle au desktop ; le parcours téléphone est jugé bon par l'utilisateur. Lumières générales réduites de 7 % après l'audit : hémisphère 1,38291, ambiante 0,246636, directionnelle 3,07551 ; lumières locales et remplissage mobile conservés.
- Sécurité : `.env` et `.env.*` ignorés par Git. `npm run audit:deps` contrôle toutes les dépendances au seuil low, sans correction automatique. Le workflow Quality l'exécute sur push/PR, manuellement et chaque lundi ; Pages le vérifie avant publication. Le dépôt distant est `RondBallon/PortfolioV2`.
- Endurance desktop : Chrome production exécute 300 cycles supplémentaires avec mesures après GC, comparaison à une référence chauffée et contrôle des ressources WebGL vivantes. Rapport `.tmp/production-check/endurance.json`, inclus aux artifacts CI ; ne pas confondre ces compteurs avec une mesure exacte de VRAM.
- Trois découvertes facultatives autorisées : luminaire industriel à tube/cage/capot sur la face intérieure droite, câble sur le pilier derrière PROJECTS et balise au-dessus de la couronne d'une tour lointaine gauche (lueur fixe visible et halo). Ne pas replacer la lampe sur l'échelle, utiliser d'abat-jour domestique ni dissimuler complètement la balise. Lampe et balise sont des interrupteurs réutilisables ; seule la chute du câble est unique par chargement. La balise est allumée à l'arrivée. Pas de boucle/persistance. Mouvement réduit : état final immédiat, aucun flash. `useDiscoveryMotion.ts` termine les effets à l'ouverture d'un contenu/lecteur et tue les animations au démontage ; le modèle libère ses ressources. Emplacements dans `src/data/sceneDiscoveries.ts`. Accès clavier discret au focus, sans bulles supplémentaires.
- Mur gauche habillé sur ses faces visibles, coursive haute et haut-parleur industriel au-dessus de la rambarde (centre y = 13,5). PROJECTS est décalé à x = -7,5 ; ses câbles propres, sa pose et ses vues suivent. Préserver la séparation gauche/centre/droite.
- AUDIO : accès desktop par haut-parleur 3D et bulle HTML ; lecteur monochrome séparé, natif, sans autoplay, pause à la fermeture/démontage et focus restitué. La piste reste à fournir : `src/data/audio.ts`, `file: null` par défaut ; futur fichier relatif à `public/`, base Pages respectée. Ne pas inventer de piste.
- Bulles AUDIO et PROJECTS : coordonnées projetées par `useSceneAnchor` depuis `CameraRig`, 34 px au-dessus des objets ; mise à jour après rendu effectif, déduplication et nettoyage. Garder les rotations du haut-parleur stables pour éviter une boucle de dessins GPU.
- Prototype mobile autorisé après M4 : à 700 px et moins, arrivée panoramique montrant le pont et les trois lieux. `MobileExplorer.vue` remplace les bulles flottantes ; un premier appui sélectionne/cadre un objet sans ouvrir le contenu, puis « Consulter » ouvre le panneau existant. Retour à la vue d'ensemble disponible. La fermeture conserve le lieu sélectionné et restitue le focus à Consulter. Le menu direct et les bulles classiques restent disponibles si la 3D échoue. Le parcours desktop est conservé. Attendre le retour visuel avant toute refonte supplémentaire des panneaux mobiles.
- Distinguer `sceneSection` (cadrage, incluant la sélection mobile) et `activeSection` (contenu/personnage). La prévisualisation conserve le personnage sur le pont ; sa pose change à la consultation. Les vues mobiles sont dans `sceneViews.ts`, les styles du sélecteur dans `src/styles/mobile-explorer.css`.
- Sélecteur mobile compact : deux rangées, fond transparent et aucun grand cadre noir ; numéros/titres sur une même ligne, Vue d'ensemble et Consulter sur la deuxième rangée. Préserver les cibles tactiles de 44 px et la vue dégagée sur la scène.
- Affinage mobile : panorama légèrement rapproché (caméra z = 62, recentrée pour le terminal déplacé) et lumière blanche de remplissage sur la façade/plateforme droite, uniquement en mode compact, sans ombres supplémentaires. L'éclairage général est conservé.
- Audit WebGL du 19 octobre 2026 : le correctif de résolution utilise largeur/hauteur scalaires, conservant le vecteur Three.js. Les tests GPU permanents sont maintenant présents ; voir `docs/WEBGL_AUDIT.md` et `docs/TESTING.md`. Le comportement artistique du redimensionnement reste à traiter plus tard.
- M1/M2, Terminal Code T1/T2 et M3 sont en place. M4 et le renforcement des tests ont été explicitement autorisés. Le dépôt GitHub est configuré ; la publication Pages reste manuelle et n'a pas encore été effectuée. Voir `docs/DELIVERY.md`.
- M4 : `SceneViewport.vue` isole les erreurs de scène et les pertes de contexte, sans capturer les erreurs du panneau. `useMediaQuery.ts` partage les préférences. À 700 px et moins : DPR 1 et ombres 1024 ; au-delà : DPR plafonné à 1,5 et ombres 2048. Préserver éclairage et cadrages validés.
- `test:m2` contrôle désormais le GPU réel et l'accessibilité axe ; `test:production` vérifie le sous-chemin Pages dans Chrome et Firefox. `check:all` les inclut. Ne pas remplacer ces contrôles par jsdom ni ignorer des erreurs inattendues. Le contrôle négatif GPU et l'absence volontaire de WebGL sont des phases explicites séparées.
- M3 ajoute SKILLS (compétences) et UPLINK (contact), leurs vues caméra et leur accès HTML. Données modifiables dans `src/data/portfolio.ts` ; ne pas inventer de coordonnées ni d'expérience.
- Décision artistique après M3 : seul PROJECTS est un terminal physique. SKILLS est un panneau métallique avec une carte imprimée ; UPLINK est une boîte aux lettres industrielle étrange, décalée vers la droite. Ne pas réintroduire trois consoles identiques. Le panneau HTML conserve son interface existante.
- Le site reste plein écran, sans sections ni footer sous la scène.
- Ne pas réintroduire le bouton « Explorer les projets » ni « Étude architecturale / M3 ». La légende en bas à droite affiche uniquement « Terminal 01 ».
- Trois bulles HTML compactes PROJECTS / SKILLS / CONTACT donnent accès aux objets. Les masquer ensemble dès qu'une section est ouverte ; les réafficher à la fermeture en restaurant le focus. Styles dans `src/styles/scene-callouts.css`.
- Les bulles n'ont pas de trait de liaison sous les boutons. PROJECTS est légèrement décalée vers le centre et CONTACT vers la gauche.
- Les bulles affichent uniquement numéro et titre, sans sous-titre ; PROJECTS et SKILLS sont rapprochées verticalement des objets. Préserver l'écran PROJECTS atténué et son contour clair au survol/focus.
- Séparer écran actif et surbrillance : l'écran PROJECTS reste éclairé pendant sa vue rapprochée, le survol est désactivé pendant les contenus et réinitialisé à la fermeture. Restituer le focus HTML sans réactiver automatiquement la surbrillance 3D.
- Vite et VS Code doivent ignorer `.tmp/` pour leurs watchers : le profil Chrome de test contient des fichiers verrouillés. `cspell.json` configure le français/anglais ; le dictionnaire français Code Spell Checker est recommandé dans `.vscode/extensions.json`.
- Les contenus s'ouvrent dans le panneau latéral HTML façon terminal. Ne pas les projeter sur le mesh 3D et ne pas modifier la scène pour un chantier de console.
- Le répertoire projets reste compact : clic ou `project <id>` ouvre une page dans un onglet interne, réutilisable et fermable. Ne pas réintroduire les fiches stack/rôle/liens indisponibles dans la liste.
- Les projets actuels sont des emplacements de démonstration dans `src/data/projects.ts`. Attendre du contenu fourni avant de présenter des réalisations réelles.
- `clear` efface les sorties sans fermer les onglets ; fermer le terminal réinitialise toute la session. Saisie bornée à 160 caractères, historique borné à 30 sorties, aucune exécution de code ni stockage persistant.
- Préserver la silhouette noire au contour blanc discret et ses quatre poses statiques : arrivée sur le pont reliant les plateformes, saisie PROJECTS, lecture de dos devant SKILLS, dépôt d'une lettre de trois quarts dos devant UPLINK. Une seule pose visible, aucun déplacement animé, aucun obstacle aux clics.

## Objectif
Portfolio freelance 3D monochrome dans une mégastructure industrielle, inspiré par l'atmosphère de science-fiction architecturale sombre. Originalité de la scène, sans reproduire d'assets protégés.

## Stack
Vue 3, TypeScript, Vite, TresJS (intégration Three.js), Three.js, GSAP, CSS. Versions compatibles actuelles à vérifier lors de l'installation ; ne pas supposer des APIs obsolètes. Pas de backend, base de données ou moteur physique pour le MVP.

## Règles de travail
- Rédiger les commentaires du code, des tests, des scripts et des configurations en français. Ne pas traduire les identifiants/API ni modifier les dépendances et rapports générés pour cette règle.
- Avancer **un jalon à la fois**, demander validation avant le suivant.
- Avant chaque jalon : annoncer fichiers à modifier et résultat attendu.
- Après chaque jalon : exécuter les vérifications disponibles (typecheck, build, tests si présents), signaler erreurs et limites.
- Garder les composants Vue petits et typés. Séparer scène 3D, navigation, contenu HTML.
- Architecture KISS/DRY : extraire les comportements réutilisables dans des composables, centraliser leurs constantes et garder les styles dans `src/styles/`. Conserver le template dans Vue ; ne pas créer de couches ou fichiers sans responsabilité claire.
- Pour toute évolution de comportement, ajouter ou adapter les tests couvrant les cas normaux, limites, erreurs et nettoyage. Lancer `npm run check` ; lancer aussi `npm run test:m2` pour une modification des interactions, du panneau ou du rendu. Voir `docs/TESTING.md`.
- Ne pas diminuer les seuils de couverture ni masquer une erreur pour faire passer la pipeline. Les simulations unitaires de WebGL ne remplacent pas les vérifications dans Chrome.
- Éviter dépendances non nécessaires, effets coûteux, textures géantes et assets externes non crédités.
- Utiliser des primitives Three.js pour le décor initial ; ne pas bloquer le MVP sur Blender.
- Ne jamais utiliser l'image de référence comme arrière-plan à la place de la scène interactive.
- Ne pas inventer de projets professionnels ou de clients ; données de démonstration clairement identifiées.
- Prévoir un mode réduit pour mouvement, une navigation au clavier et un accès HTML direct aux contenus.
- Le rendu doit rester monochrome : noir, blanc, gris ; pas de cyan, vert ni laiton.
- En cas d'incertitude sur TresJS, consulter la documentation officielle plutôt que d'improviser une API.

## Definition of Done
Fonctionne sur desktop et mobile, trois points d'accès accessibles, liens fonctionnels, absence d'erreurs console bloquantes, build OK, contenu consultable sans 3D, performances raisonnables sur appareil moyen.
