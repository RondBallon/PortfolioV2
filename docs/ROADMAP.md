# Roadmap — 4 jalons (~4 semaines à 10–15 h/semaine)

## M1 — Scène de base (semaine 1)
- Initialiser Vite + Vue 3 + TypeScript ; installer TresJS et Three.js compatibles.
- Créer canvas, caméra, lumière, brouillard, plateforme, piliers, passerelle en primitives.
- Créer UI HTML fixe avec nom NODE_07 et navigation de secours.
**Acceptation :** `npm run dev` montre une mégastructure monochrome ; `npm run build` passe ; contenu accessible via menu.

## M2 — Un terminal complet (semaine 2)
- Créer terminal 01 (mesh cliquable), hover/focus et animation de caméra GSAP.
- Afficher panneau PROJECTS HTML, fermer et revenir à overview.
- Gérer clic, touche Escape, état central de navigation.
**Acceptation :** le parcours terminal 01 -> panneau -> retour fonctionne sans erreur et au clavier.

## Ajout après M2 — Silhouette statique

- Quatre poses immédiates selon la section : sur le pont à l'arrivée, au terminal PROJECTS, lecture de SKILLS et dépôt d'une lettre UPLINK, sans animation corporelle.
- Corps noir et contour blanc discret ; aucun obstacle aux interactions du terminal.
- Validation visuelle avant de poursuivre M3.

## Évolution après M2 — Terminal Code

Une évolution intermédiaire **Terminal Code** est prioritaire avant M3 : conserver
le panneau latéral, remplacer sa présentation classique par un écran façon
terminal, sans modifier la scène Three.js. Voir `../PLAN.md` pour les étapes T1/T2
et leur validation. T1 est validé ; T2 ajoute une saisie locale, les cinq commandes
prévues et un historique de sorties borné. T2 et ses onglets sont approuvés ;
M3 a ensuite été autorisé et implémenté.
La scène Three.js n'a pas été modifiée par T1/T2.
Extension T2 : répertoire compact et pages projets dans des onglets internes,
ouverts par clic ou `project <id>`, avec réutilisation et fermeture des onglets.
Validation historique avant M4 : 120 tests et `npm run check:all` réussis.

## M3 — Trois terminaux (semaine 3)

Avant T2 ou M3, le socle qualité demandé est en place : Vitest, couverture avec
seuils par fichier, tests Chrome et workflow CI. Les évolutions suivantes doivent
respecter `docs/TESTING.md` et passer `npm run check` (plus Chrome pour les
interactions et le rendu). Ce chantier n'ajoute pas de fonctionnalité T2/M3.

- Ajouter le panneau cartographique SKILLS et la boîte aux lettres UPLINK.
- Brancher les données `portfolio.ts`, liens et contenus modifiables.
- Ajouter transitions discrètes, focus et navigation HTML directe.
**Acceptation :** les trois sections fonctionnent depuis la 3D et le menu HTML.

Implémenté : trois objets identifiés, cadrages caméra dédiés, console partagée,
commandes `skills` / `contact`, données de profil centralisées. Les informations
professionnelles absentes restent explicitement à renseigner. M4 a ensuite été
explicitement autorisé par l'utilisateur.

Correction artistique validée : conserver PROJECTS seul comme terminal physique,
renommer SYSTEM en SKILLS, distinguer les compétences par une carte sur un
panneau et le contact par une boîte postale industrielle décalée vers la droite.

## M4 — Livraison (semaine 4)
- Responsive, fallback sans WebGL, mouvement réduit, optimisations.
- Vérifier contraste, clavier, liens, taille du bundle, comportement mobile.
- README technique, captures, build de production et déploiement.
**Acceptation :** portfolio utilisable sur mobile/desktop, y compris sans interaction 3D ; aucun lien factice non signalé.

Implémentation M4 : isolation de la scène et repli sur erreur/perte de contexte,
qualité mobile plafonnée, focus corrigé pour les onglets projets, liens validés,
tests GPU permanents Chrome/Firefox, axe et budgets de bundle, build de production
sous un chemin Pages et workflow de publication manuel. Voir `DELIVERY.md`.
Le dépôt `RondBallon/PortfolioV2` est configuré. Quality vérifie les contrôles
rapides ; la suite navigateur complète et l'endurance ont leur workflow manuel
Browser validation. Pages reste manuel ; aucune mise en ligne n'a encore été
effectuée. Le contenu professionnel et les mesures sur appareil physique restent ouverts.

## Backlog optionnel après MVP

Prototype mobile autorisé après la livraison technique M4 : remplacer le cadrage
portrait jugé insuffisant par une arrivée panoramique et une exploration guidée
en deux étapes (sélection du lieu, puis Consulter). Le desktop et les panneaux
existants sont conservés. Voir `../PLAN.md` ; attendre le retour visuel avant
une refonte supplémentaire de l'interface des panneaux mobiles.

- Modèles Blender GLB optimisés ; baked lighting ; détails architecturaux.
- Ambiance sonore opt-in ; variations lumineuses légères.
- Expérimentation TSL / WebGPU dans une branche séparée.
