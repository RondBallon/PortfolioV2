import {
  BackSide, BufferGeometry, Group, LatheGeometry, Matrix4, Mesh,
  MeshBasicMaterial, Quaternion, SphereGeometry, Vector2, Vector3,
  BoxGeometry,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

type Point = [number, number, number]

export type CharacterPose = 'overview' | 'projects' | 'skills' | 'contact'

// Poses statiques définies à la main : aucun squelette, animation ou boucle de rendu.
export function createCharacterModel(pose: CharacterPose) {
  const working = pose === 'projects'
  const parts: BufferGeometry[] = []
  function ellipsoid(center: Point, scale: Point) {
    const geometry = new SphereGeometry(1, 16, 12)
    geometry.scale(...scale).translate(...center)
    parts.push(geometry)
  }
  function limb(start: Point, end: Point, upper: number, lower: number) {
    const a = new Vector3(...start)
    const b = new Vector3(...end)
    const direction = b.clone().sub(a)
    // Les profils arrondis des vêtements se chevauchent aux plis, sans articulations sphériques visibles.
    const length = direction.length()
    const geometry = new LatheGeometry([
      new Vector2(0, -0.025), new Vector2(upper * 0.85, -0.015),
      new Vector2(upper, length * 0.16), new Vector2(upper * 0.96, length * 0.4),
      new Vector2(lower * 1.1, length * 0.78), new Vector2(lower, length),
      new Vector2(0, length + 0.02),
    ], 14)
    geometry.translate(0, -length / 2, 0)
    const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize())
    geometry.applyMatrix4(new Matrix4().compose(a.add(b).multiplyScalar(0.5), rotation, new Vector3(1, 1, 1)))
    parts.push(geometry)
  }

  // Le poids repose sur une jambe ; le pied relâché est légèrement avancé et tourné.
  for (const side of [-1, 1]) {
    const relaxed = side === -1
    const footZ = relaxed ? -0.12 : 0.07
    const hip: Point = [side * 0.135 + 0.025, 1.22, 0]
    const knee: Point = [side * 0.155, 0.66, working ? -0.09 : footZ - 0.025]
    const ankle: Point = [side * 0.19, 0.22, footZ]
    limb(hip, knee, 0.125, 0.103)
    limb(knee, ankle, 0.106, 0.078)
    ellipsoid([side * 0.19, 0.16, footZ - 0.065], [0.11, 0.085, 0.2])
  }
  // Un ourlet continu masque le bassin et les raccords des manches.
  const torso = new LatheGeometry([
    new Vector2(0, 0), new Vector2(0.205, 0.015), new Vector2(0.22, 0.08),
    new Vector2(0.205, 0.27), new Vector2(0.225, 0.5), new Vector2(0.26, 0.68),
    new Vector2(0.24, 0.75), new Vector2(0.17, 0.8), new Vector2(0.1, 0.82),
    new Vector2(0, 0.82),
  ], 24)
  torso.scale(1, 1, 0.68)
  torso.rotateZ(-0.035)
  if (working) torso.rotateX(-0.14)
  torso.translate(0.015, 1.04, 0.015)
  parts.push(torso)
  // Cou court et presque masqué : aucun col montant au-dessus des épaules.
  ellipsoid([0.04, 1.88, working ? -0.14 : -0.015], [0.075, 0.05, 0.075])
  const head = new LatheGeometry([
    new Vector2(0, 0), new Vector2(0.085, 0.015), new Vector2(0.115, 0.07),
    new Vector2(0.14, 0.19), new Vector2(0.135, 0.29),
    new Vector2(0.1, 0.345), new Vector2(0.035, 0.37), new Vector2(0, 0.375),
  ], 20)
  head.scale(1, 1, 0.9)
  head.rotateX(working || pose === 'skills' ? -0.12 : 0.045)
  head.rotateZ(-0.06)
  head.translate(0.035, 1.88, working ? -0.17 : -0.025)
  parts.push(head)

  for (const side of [-1, 1]) {
    const shoulder: Point = [side * 0.225 + 0.035, 1.77 - side * 0.018, working ? -0.08 : 0.015]
    const elbow: Point = pose === 'contact' && side === 1 ? [0.35, 1.99, -0.28] : pose === 'skills' ? [side * 0.3, 1.4, 0.07] : working ? [side * 0.34, 1.47, -0.32] : side === -1 ? [-0.3, 1.44, -0.09] : [0.36, 1.4, 0.06]
    const wrist: Point = pose === 'contact' && side === 1 ? [0.25, 2.24, -0.66] : pose === 'skills' ? [side * 0.19, 1.18, 0.12] : working ? [side * 0.23, 1.62, -0.66] : side === -1 ? [-0.22, 1.16, -0.15] : [0.31, 1.09, -0.015]
    limb(shoulder, elbow, 0.103, 0.087)
    limb(elbow, wrist, 0.09, 0.055)
    ellipsoid([wrist[0], wrist[1], wrist[2] - 0.025], [0.052, 0.065, 0.08])
  }

  // Une fine enveloppe inversée suit les normales de la surface, sans effet en espace écran.
  const expanded = parts.map((part) => part.toNonIndexed())
  const geometry = mergeGeometries(expanded)!
  expanded.forEach((part) => part.dispose())
  parts.forEach((part) => part.dispose())
  const outline = geometry.clone()
  const positions = outline.getAttribute('position')
  const normals = outline.getAttribute('normal')
  for (let index = 0; index < positions.count; index++) {
    // Garder le sommet de la tête et les épaules lisibles ; atténuer le contour sur les bottes et les plis.
    const height = positions.getY(index)
    const thickness = height > 1.72 ? 0.007 : 0.0035
    positions.setXYZ(index,
      positions.getX(index) + normals.getX(index) * thickness,
      positions.getY(index) + normals.getY(index) * thickness,
      positions.getZ(index) + normals.getZ(index) * thickness)
  }
  outline.computeBoundingSphere()
  const material = new MeshBasicMaterial({ color: '#080808' })
  const rimMaterial = new MeshBasicMaterial({ color: '#ffffff', side: BackSide, transparent: true, opacity: 0.18, depthWrite: false })
  const silhouette = new Mesh(geometry, material)
  silhouette.castShadow = true
  const rim = new Mesh(outline, rimMaterial)
  // Le personnage décoratif ne doit jamais intercepter un clic sur un terminal.
  silhouette.raycast = () => {}
  rim.raycast = () => {}
  const group = new Group()
  group.name = 'character-' + pose
  group.add(silhouette, rim)
  const letter = pose === 'contact' ? new Mesh(new BoxGeometry(0.28, 0.018, 0.22), new MeshBasicMaterial({ color: '#cccccc' })) : undefined
  if (letter) {
    letter.name = 'posted-letter'
    letter.position.set(0.25, 2.24, -0.82)
    letter.rotation.set(-0.08, 0.5, 0)
    letter.raycast = () => {}
    group.add(letter)
  }
  return {
    group,
    dispose() { geometry.dispose(); outline.dispose(); material.dispose(); rimMaterial.dispose(); letter?.geometry.dispose(); letter?.material.dispose() },
  }
}
