# Audit WebGL — 19 octobre 2026

## Suivi M4 — tests GPU permanents

Les scripts `test:m2` et `test:production` utilisent maintenant une sonde avant
chargement du site, indépendante de Vue devtools. Chrome et Firefox ont vérifié
des allocations valides, framebuffers complets et aucun flag GPU inattendu sur
les parcours locaux desktop/mobile et les trois sections. Les dimensions réelles
des ombres sont 2048 × 2048, ou 1024 × 1024 en mode compact M4.
Un contrôle négatif Chrome vérifie qu'une allocation nulle est bien détectée.
Les pertes de contexte et l'absence volontaire de WebGL ont leurs parcours de
repli HTML distincts. Voir `TESTING.md` et `DELIVERY.md` pour la reproduction,
les résultats et les limites. L'audit initial ci-dessous est conservé comme
historique ; ses mentions de tests manquants décrivent l'état avant M4.

## Suivi — correctif de l'étape 1 appliqué

Après cet audit, la résolution du soleil est corrigée dans `WorkshopScene.vue`
par `:shadow-mapSize-width="2048"` et `:shadow-mapSize-height="2048"`. Le vecteur
Three.js est conservé. Aucun réglage de caméra, de redimensionnement ou de
lumière n'est changé ; aucun test permanent n'est ajouté dans cette étape.

Vérification du code corrigé dans Chrome instrumenté : `repair: 0` (aucune
correction en mémoire nécessaire), cible et texture de profondeur 2048 × 2048
dès le chargement, zéro allocation invalide, zéro clear/draw sur cible incomplète,
`gl.getError() = 0` à chaque relevé et aucun avertissement GPU natif observé.
Les mêmes redimensionnements diagnostiques passent. Preuves séparées de l'audit
initial : `.tmp/webgl-fix/chrome-probe.json` et `.tmp/webgl-fix/baseline.png`.

`npm run check:all` réussit avec les 120 tests existants, TypeScript, build et
parcours Chrome. La limite P2 demeure : les tests permanents manquants et
Firefox restent pour l'étape suivante. Le constat initial et ses preuves
sont conservés ci-dessous comme historique.

## Conclusion

La cause principale est confirmée : la résolution de la carte d'ombres est
transmise comme un tableau à la place du `Vector2` attendu par Three.js.
Elle produit une cible de rendu de dimensions `NaN`, puis les erreurs WebGL
d'attachment sans dimensions. Le problème existe dès le chargement normal ;
il n'a pas besoin d'un redimensionnement pour se produire.

Audit uniquement : aucun fichier de scène, de caméra, de dépendances ou de tests
n'a été modifié. Les essais correctifs ont eu lieu dans la mémoire d'une page
Chrome isolée. Le cadrage et le comportement de redimensionnement du projet
restent inchangés. Aucun jalon M4 n'est engagé.

## P1 — Carte d'ombres invalide dès le chargement

Emplacement : `src/components/scene/WorkshopScene.vue:25`.

```vue
:shadow-mapSize="[2048, 2048]"
```

Avec TresJS 5.9.3, `patchProp` résout cette propriété imbriquée puis assigne
directement le tableau à `light.shadow.mapSize`. La conversion des tableaux en
vecteurs effectuée pour certaines propriétés directes n'est pas exécutée dans
ce chemin. Source installée : `node_modules/@tresjs/core/dist/tres.js:1301`,
notamment l'affectation dans la branche `key.includes('-')`.

Three.js 0.186.1 attend `mapSize.x` et `mapSize.y`. `WebGLShadowMap.render()`
copie ce tableau comme s'il s'agissait d'un vecteur : les composantes deviennent
indéfinies, puis `NaN` après multiplication par les dimensions de l'atlas.
La création des textures de profondeur reçoit donc des dimensions invalides.

Mesures dans Chrome 155.0.8059.84 headless, Windows, viewport 1440 × 900 :

| Mesure | Code actuel | Correction uniquement en mémoire |
| --- | --- | --- |
| Canvas réel | 1440 × 900 | 1440 × 900 |
| Type de `shadow.mapSize` | Tableau `[2048, 2048]` | `Vector2(2048, 2048)` |
| Dimensions de `shadow.map` | `NaN × NaN` | 2048 × 2048 |
| Allocations invalides observées | 2 appels `texStorage2D` | 0 nouvel appel invalide |
| Cible incomplète lors de clear/draw | 84 appels observés | 0 nouvel appel sur cible incomplète |
| État WebGL relevé | `INVALID_VALUE` au diagnostic initial | `NO_ERROR` après nettoyage des anciens flags et nouveau rendu |

Les compteurs décrivent cette exécution instrumentée, pas un nombre fixe
d'erreurs pour chaque visite. Les 84 appels sont une cascade issue de la cible
invalide, pas 84 anomalies indépendantes. Les piles d'appels passent par
`setupDepthTexture`, `setupRenderTarget` et `WebGLShadowMap.render`.

Les logs GPU natifs reproduisent les messages : dimensions non positives pour
`glTexStorage2D`, puis `Framebuffer is incomplete: Attachment has zero size`.
La correction temporaire du seul vecteur, suivie de la recréation de la cible
d'ombres, suffit à arrêter la cascade sans changer le canvas ni la caméra.

Correction recommandée pour une intervention ultérieure : préserver le vecteur
de Three.js en affectant ses composantes scalaires avec des propriétés imbriquées,
ou fournir un véritable `Vector2`. Vérifier le résultat dans le moteur, et pas
seulement la valeur du template. Le rendu des ombres change visiblement après
correction : il faudra revoir les captures avant de retoucher l'éclairage.

Références : [type de LightShadow.mapSize](https://threejs.org/docs/pages/LightShadow.html),
[propriétés déclaratives TresJS et exemple d'ombres](https://docs.tresjs.org/essentials/concepts/declarative-properties).

## P2 — Les vérifications actuelles ne détectent pas les avertissements GPU

Emplacement : `scripts/check-m2.mjs:99` et `scripts/check-m2.mjs:100`.

Le script écoute les exceptions JavaScript et `console.error`. Il n'active pas
le domaine CDP `Log` et ne vérifie ni `gl.getError()` ni les dimensions effectives
de la cible d'ombres. Les avertissements GPU natifs collectés par cet audit
arrivent via `Log.entryAdded`, avec `source: rendering` et `level: warning`.

Les tests de scène unitaires simulent TresJS ; ils ne reproduisent donc pas
l'affectation réelle de `shadow.mapSize`. Les tests antérieurs pouvaient passer
alors que la cible GPU était invalide. Leur réussite ne prouvait pas l'absence
d'avertissements WebGL.

Recommandation : ajouter une assertion navigateur sur le type et les dimensions
de la carte d'ombres, collecter les avertissements GPU natifs et vérifier l'état
WebGL après chargement et navigation. Ajouter une vérification Firefox pour
compléter Chrome, sans remplacer les contrôles par une simulation unitaire.

## Redimensionnement : vérification diagnostique, aucune modification

Après la correction temporaire en mémoire, les formats 1440 × 450, 900 × 900,
390 × 844, 1440 × 120 et le retour à 1440 × 900 ne génèrent aucune nouvelle
allocation invalide ni cible incomplète dans la sonde ; `gl.getError()` vaut zéro
à chaque relevé.

Un conteneur artificiellement ramené à une hauteur nulle donne un canvas HTML
de hauteur 0 et un drawing buffer Chrome de hauteur 1. Aucun nouvel incident
GPU n'a été observé dans ce cas, puis le rendu reprend au rétablissement de la
hauteur. Ce résultat ne garantit pas tous les comportements de Firefox/GPU,
mais ne confirme pas l'hypothèse initiale du canvas comme cause des logs fournis.

Le ressenti de recul lors du changement de proportions est un sujet distinct,
laissé de côté conformément à la demande. `cableNetwork.ts` n'est pas à l'origine
de la mauvaise taille de la cible : ses dessins subissent l'échec déjà présent.

## Preuves et limites

- Deux exécutions Chrome instrumentées ; le constat sur le tableau et la cible
  invalide est identique. Pas de modification de `node_modules`.
- Sonde temporaire reproductible : `.tmp/webgl-probe.mjs` ; démarrage par
  `node .tmp/webgl-probe.mjs`, serveur de test 5191 et débogueur Chrome 9241.
- Relevés complets et piles : `.tmp/webgl-audit/chrome-probe.json`.
- Captures : `.tmp/webgl-audit/baseline.png` et
  `.tmp/webgl-audit/valid-shadow-vector.png`.
- `.tmp/` est ignoré par Git : ces preuves locales peuvent être supprimées par
  un nettoyage des fichiers temporaires. Le présent rapport conserve les résultats.
- Firefox et les GPU physiques ne sont pas retestés dans cet audit. Les textes
  Firefox fournis par l'utilisateur concordent avec la cascade reproduite.
- La sonde lit et vide explicitement les flags d'erreur WebGL entre les phases
  pour distinguer les erreurs anciennes des nouvelles. Aucun benchmark de
  performances ni prétention d'inventaire exhaustif de tous les défauts graphiques.
- La pipeline générale n'est pas relancée : aucun correctif applicatif n'est
  livré. L'observation instrumentée du navigateur est la vérification de cet audit.
