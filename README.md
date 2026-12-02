# NODE_07

Portfolio 3D monochrome dans une mégastructure industrielle : passerelles suspendues, architecture monumentale et atmosphère de science-fiction.

Trois lieux donnent accès aux projets, aux compétences et au contact. Une interface HTML permet aussi de consulter les contenus sans la 3D. Navigation clavier, mouvement réduit et parcours mobile sont pris en charge.

Les projets présentés sont actuellement des emplacements de démonstration.

Le terminal privilégie une grande zone de lecture, une saisie compacte et cinq
raccourcis discrets. Les onglets apparaissent lorsqu'un projet est ouvert.
Le panneau desktop laisse voir le personnage ; les indications répétées et
la grande bannière sont supprimées.

## Technologies

Vue 3 · TypeScript · Vite · TresJS / Three.js · GSAP

Application statique, sans backend.

## Démarrage

Node.js 24.15+ (branche 24) ou 26+.

```sh
npm ci
npm run dev
```

## Vérifications

```sh
npm run check          # Tests, couverture, TypeScript et build
npm run check:all      # Ajoute les parcours Chrome et Firefox
npm run audit:deps     # Audit de toutes les dépendances
```

## Personnalisation

- Projets : `src/data/projects.ts`
- Profil, compétences et contact : `src/data/portfolio.ts`
- Audio facultatif : `src/data/audio.ts`

Le déploiement GitHub Pages est disponible via le workflow manuel **Publish GitHub Pages**.

**Quality** exécute l'audit et les contrôles rapides à chaque push. Les parcours Chrome/Firefox et les 300 cycles d'endurance restent disponibles sur demande dans **Browser validation**.
