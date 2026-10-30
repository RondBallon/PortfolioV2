# Prompts Codex prêts à copier

## État actuel

M1/M2/M3 et Terminal Code T1/T2 sont en place. M4 est autorisé et préparé ;
la publication GitHub Pages reste reportée. Les prompts de jalon ci-dessous
sont historiques, pas des actions à relancer. Lire `PLAN.md`, `docs/TESTING.md`
et `docs/DELIVERY.md` avant une évolution, puis attendre une demande explicite.

## Premier lancement
Lis `AGENTS.md`, `docs/BRIEF.md`, `docs/ROADMAP.md` et analyse `public/reference/node07-art-direction.png`. Réalise uniquement M1 : initialise Vue 3 + TypeScript + Vite, installe TresJS/Three.js compatibles, construis une scène 3D monochrome en primitives inspirée de la composition de référence (piliers, plateforme, passerelle, brouillard, lumière). Ajoute un menu HTML fonctionnel avec contenu temporaire clairement identifié. Vérifie le build et résume les commandes. Ne commence pas M2.

## Jalon 2
Réalise uniquement M2 selon `docs/ROADMAP.md`. Implémente le premier terminal 3D, hover, clic, transition de caméra GSAP, panneau PROJECTS Vue, fermeture via bouton et Escape. Vérifie typecheck et build. Ne commence pas M3.

## Terminal Code — T1 (avant M3)

Lis `PLAN.md`, `docs/BRIEF.md` et `docs/ROADMAP.md`. Réalise uniquement T1 : remplace l'interface classique du panneau latéral PROJECTS par un écran façon terminal code monochrome. Conserve le panneau latéral à droite et ne modifie ni la scène Three.js, ni la caméra, ni le personnage. Préserve l'accès HTML, le clavier, le focus, Échap et le responsive. Ne développe pas encore de commandes saisissables. Vérifie typecheck, build et tests du parcours PROJECTS. Attends la validation avant T2 ou M3.

## Jalon 3
Réalise uniquement M3. Ajoute SKILLS et UPLINK, centralise les données de portfolio, assure la navigation clavier et HTML alternative, puis vérifie le build. Ne commence pas M4.

## Jalon 4
Réalise uniquement M4. Optimise rendu et chargement, ajoute reduced motion, fallback WebGL, responsive, vérifie accessibilité, tests disponibles et build de production. Documente les limites restantes.

## Revue critique

Pour toute implémentation, respecter `docs/TESTING.md` : ajouter les scénarios
unitaires pertinents, exécuter `npm run check` puis `npm run test:m2` si les
interactions ou le rendu changent. Conserver les seuils de couverture, une
architecture KISS/DRY et les styles séparés de la logique substantielle.
Passe en revue l'implémentation actuelle comme un lead frontend : détecte problèmes de performance Three.js, accessibilité, gestion d'état, sécurité des liens externes, dette technique et écarts avec `docs/BRIEF.md`. Classe les problèmes par priorité, sans refactor massif non demandé.
