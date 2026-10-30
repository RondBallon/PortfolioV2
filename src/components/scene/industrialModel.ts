import {
  BoxGeometry, BufferGeometry, CylinderGeometry, DataTexture, Group, InstancedMesh,
  LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, Object3D, RepeatWrapping, RGBAFormat, SRGBColorSpace,
} from 'three'

type Vec3 = [number, number, number]
type Surface = 'concrete' | 'steel' | 'edge' | 'floor'
interface Part { position: Vec3; size: Vec3; rotation?: Vec3 }

// Petite surface procédurale déterministe ; aucune texture externe ni image de référence.
function concreteTexture() {
  const size = 256
  const pixels = new Uint8Array(size * size * 4)
  let seed = 7
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; return (seed >>> 0) / 4294967296 }
  const streaks = Array.from({ length: size }, () => random() * 20)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const pore = random() > 0.985 ? 45 : 0
      const joint = y % 64 === 0 ? 25 : 0
      const value = Math.round(192 + random() * 35 - streaks[x] - pore - joint)
      pixels.set([value, value, value, 255], (y * size + x) * 4)
    }
  }
  const texture = new DataTexture(pixels, size, size, RGBAFormat)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

export function createIndustrialModel() {
  const group = new Group()
  const texture = concreteTexture()
  const materials: Record<Surface, MeshStandardMaterial> = {
    concrete: new MeshStandardMaterial({ color: '#626262', map: texture, bumpMap: texture, bumpScale: 0.06, roughness: 0.95 }),
    steel: new MeshStandardMaterial({ color: '#414141', roughness: 0.63, metalness: 0.35 }),
    edge: new MeshStandardMaterial({ color: '#626262', roughness: 0.75, metalness: 0.3 }),
    floor: new MeshStandardMaterial({ color: '#626262', map: texture, bumpMap: texture, bumpScale: 0.035, roughness: 0.7, metalness: 0.15 }),
  }
  const boxes: Record<Surface, Part[]> = { concrete: [], steel: [], edge: [], floor: [] }
  const pipes: Part[] = []
  const box = (surface: Surface, position: Vec3, size: Vec3, rotation?: Vec3) => boxes[surface].push({ position, size, rotation })
  function beam(start: Vec3, end: Vec3, width = 0.1) {
    const dx = end[0] - start[0]
    const dy = end[1] - start[1]
    box('steel', [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2, start[2]],
      [Math.hypot(dx, dy), width, width], [0, 0, Math.atan2(dy, dx)])
  }
  function railing(x: number, z: number, length: number, y = 0) {
    box('steel', [x, y + 1.25, z], [length, 0.075, 0.075])
    box('steel', [x, y + 0.55, z], [length, 0.05, 0.05])
    for (let offset = -length / 2; offset <= length / 2; offset += 1.6) {
      box('steel', [x + offset, y + 0.6, z], [0.075, 1.3, 0.075])
    }
  }
  function bridge(x: number, y: number, z: number, length: number, width: number) {
    for (const side of [-1, 1]) {
      box('steel', [x, y - 0.2, z + side * width / 2], [length, 0.38, 0.16])
      box('steel', [x, y - 1.05, z + side * width / 2], [length, 0.14, 0.14])
      railing(x, z + side * width / 2, length, y)
      for (let offset = -length / 2; offset < length / 2; offset += 2) {
        beam([x + offset, y - 1, z + side * width / 2], [x + offset + 1, y - 0.25, z + side * width / 2], 0.09)
        beam([x + offset + 1, y - 0.25, z + side * width / 2], [x + offset + 2, y - 1, z + side * width / 2], 0.09)
      }
    }
    for (let offset = -length / 2; offset <= length / 2; offset += 0.25) {
      box('edge', [x + offset, y, z], [0.09, 0.08, width])
    }
  }

  // La plateforme proche s'arrête sur un vrai vide, franchi par un pont vers une pile distincte.
  box('concrete', [-6, -1.2, 6], [22, 2.4, 18])
  // Prolonger le palier droit avec le bâtiment au-delà des cadrages larges.
  box('concrete', [60, -1.8, -1], [92, 3.6, 14])
  for (let x = -16; x < 5; x += 2.6) {
    for (let z = -2; z < 15; z += 2.8) box('floor', [x, 0.035, z], [2.56, 0.07, 2.76])
  }
  box('steel', [-6, -0.15, -3], [22, 0.3, 0.2])
  box('steel', [5, -0.7, 6], [0.2, 0.45, 18])
  railing(-6, -3, 22)
  bridge(9.5, 0.02, 1, 9, 2.4)
  railing(60, -4, 92)
  for (const x of [-14, -6, 3, 18]) {
    box('steel', [x, -17, 4], [0.7, 32, 0.7])
    box('edge', [x + 0.35, -12, 5], [0.13, 24, 0.13])
  }
  for (const z of [3.5, 4, 4.4]) box('steel', [-6, -1.5, z], [22, 0.16, 0.16])

  const pillars = [
    { x: -15, z: 8, width: 6, depth: 7 }, { x: -10, z: -12, width: 5, depth: 6 },
    { x: 22, z: -6, width: 8, depth: 8 }, { x: -19, z: -30, width: 8, depth: 7 },
    { x: 18, z: -37, width: 6, depth: 8 }, { x: -6, z: -51, width: 4, depth: 5 },
    { x: 28, z: -66, width: 7, depth: 8 }, { x: -23, z: -76, width: 6, depth: 6 },
    { x: 9, z: -91, width: 5, depth: 7 }, { x: -7, z: -116, width: 4, depth: 5 },
  ]
  // Le pilier droit le plus proche forme l'angle d'un bâtiment, plutôt qu'une dalle isolée.
  // Les travées de façade voisines partent de sa face extérieure (x = 26) et continuent hors champ.
  for (let bay = 0; bay < 8; bay++) {
    const x = 31 + bay * 10
    box('concrete', [x, 18, -6], [10, 170, 8])
    box('edge', [x - 4.8, 18, -1.85], [0.22, 170, 0.3])
    box('steel', [x + 1.8, 18, -1.88], [0.12, 170, 0.24])
    for (let y = -45; y < 85; y += 7) {
      box('steel', [x, y, -1.94], [10, 0.055, 0.1])
    }
  }
  // Un mur technique en retrait ferme le côté du canyon tout en laissant l'axe lumineux dégagé.
  // La face intérieure du pilier gauche proche est distincte et très visible (x = -12).
  // Habiller cette face ainsi que le mur de maintenance en retrait derrière elle.
  for (const z of [8.1, 8.9]) box('edge', [-11.82, 9, z], [0.08, 18, 0.08])
  for (let y = 0.5; y < 18; y += 0.45) box('steel', [-11.8, y, 8.5], [0.1, 0.055, 0.88])
  for (let y = 1; y < 22; y += 3.2) {
    box('steel', [-11.9, y, 8.5], [0.24, 0.1, 1.05])
    box('edge', [-11.94, y + 0.65, 6.6], [0.1, 1.0, 1.4])
  }
  for (const z of [6.05, 6.45]) pipes.push({ position: [-11.75, 14, z], size: [0.1, 36, 0.1] })
  box('steel', [-11.72, 3.15, 6.4], [0.45, 1.15, 1.0])
  for (let y = 2.8; y < 3.6; y += 0.15) box('edge', [-11.47, y, 6.4], [0.05, 0.035, 0.8])
  // Petit palier de maintenance coupé par le bord du cadrage.
  box('steel', [-11.1, 11, 6.8], [1.8, 0.15, 4.4])
  for (const y of [11.55, 12.2]) box('edge', [-10.2, y, 6.8], [0.07, 0.07, 4.4])
  for (const z of [4.8, 6.2, 7.6, 8.8]) {
    box('steel', [-10.2, 11.6, z], [0.075, 1.3, 0.075])
    beam([-12, 9.5, z], [-10.2, 10.9, z], 0.12)
  }
  // Habiller aussi toute la face avant : un écran large révèle bien plus que son angle intérieur.
  for (const x of [-17.2, -15.5, -13.8]) {
    box('steel', [x, 17, 11.6], [0.09, 42, 0.12])
    for (const y of [4.5, 16, 27]) {
      box('steel', [x + 0.4, y, 11.65], [1.1, 2.1, 0.17])
      for (const dx of [-0.43, 0.43]) for (const dy of [-0.86, 0.86]) {
        box('edge', [x + 0.4 + dx, y + dy, 11.76], [0.08, 0.08, 0.06])
      }
    }
  }
  for (const x of [-16.8, -16.05]) box('edge', [x, 9, 11.8], [0.08, 22, 0.08])
  for (let y = -1; y < 20; y += 0.5) box('steel', [-16.425, y, 11.8], [0.85, 0.055, 0.08])
  for (const z of [7.3, 9.8, 10.7]) {
    for (const y of [3.5, 15.5, 25]) box('steel', [-11.91, y, z], [0.17, 2.0, 0.9])
    pipes.push({ position: [-11.7, 19, z], size: [0.08, 40, 0.08] })
  }
  box('concrete', [-28, 18, -8], [12, 170, 9])
  for (let y = -25; y < 60; y += 5) box('steel', [-28, y, -3.45], [12, 0.06, 0.08])
  // Coursives de maintenance sur la face visible du mur tout à gauche (x = -22).
  for (const y of [10, -6]) {
    box('steel', [-21, y, -8], [2, 0.18, 9])
    box('steel', [-20, y + 1.2, -8], [0.08, 0.08, 9])
    box('steel', [-20, y + 0.55, -8], [0.06, 0.06, 9])
    for (let z = -12; z <= -4; z += 1.3) {
      box('edge', [-20, y + 0.6, z], [0.08, 1.3, 0.08])
      beam([-22, y - 1.8, z], [-20, y - 0.1, z], 0.13)
    }
  }
  // Une échelle relie les deux coursives ; ses montants dépassent le palier supérieur.
  for (const z of [-5.9, -5.2]) box('edge', [-21.65, 2.7, z], [0.08, 19.5, 0.08])
  for (let y = -6; y < 11; y += 0.42) box('edge', [-21.65, y, -5.55], [0.09, 0.06, 0.8])
  box('steel', [-21.6, 4.5, -9.5], [0.8, 1.9, 1.5])
  for (let y = 3.8; y < 5.3; y += 0.18) box('edge', [-21.17, y, -9.5], [0.06, 0.035, 1.1])
  for (const z of [-11.1, -7.8, -6.7]) {
    pipes.push({ position: [-21.7, 16, z], size: [0.11, 55, 0.11] })
    for (let y = -8; y < 40; y += 4) box('steel', [-21.8, y, z], [0.4, 0.12, 0.4])
  }
  for (const [index, pillar] of pillars.entries()) {
    const { x, z, width, depth } = pillar
    box('concrete', [x, 18, z], [width, 170, depth])
    for (const side of [-1, 1]) {
      box('steel', [x + side * (width / 2 - 0.2), 18, z + depth / 2 + 0.06], [0.22, 170, 0.22])
      box('edge', [x + side * (width / 2 + 0.12), 18, z], [0.24, 170, depth + 0.3])
    }
    for (let y = -45; y < 85; y += 7) {
      box('steel', [x, y, z + depth / 2 + 0.025], [width, 0.055, 0.04])
      if (y % 3 === 0) box('edge', [x, y, z], [width + 0.65, 0.5, depth + 0.65])
    }
    for (let pipe = 0; pipe < 3; pipe++) {
      const px = x + width / 2 - 0.7 - pipe * 0.38
      pipes.push({ position: [px, 18, z + depth / 2 + 0.4], size: [0.09 + pipe * 0.025, 150, 0.09 + pipe * 0.025] })
      for (let y = -20; y < 60; y += 8) box('edge', [px, y, z + depth / 2 + 0.4], [0.25, 0.12, 0.28])
    }
    const ladderX = x - width / 2 + 0.7
    for (const side of [-1, 1]) box('steel', [ladderX + side * 0.25, 12, z + depth / 2 + 0.3], [0.045, 32, 0.045])
    for (let y = -4; y < 28; y += 0.6) box('steel', [ladderX, y, z + depth / 2 + 0.3], [0.55, 0.04, 0.04])
    box('steel', [x, 6 + index * 1.4, z + depth / 2 + 0.4], [width * 0.65, 2.3, 0.8])
    // Des grilles de ventilation décalées et des plaques techniques rompent la répétition des modules.
    const serviceY = 3 + index % 4 * 6.5
    box('steel', [x + width * 0.2, serviceY, z + depth / 2 + 0.2], [width * 0.3, 1.4, 0.35])
    for (let vent = 0; vent < 6; vent++) {
      box('edge', [x + width * 0.2, serviceY - 0.5 + vent * 0.2, z + depth / 2 + 0.39], [width * 0.24, 0.04, 0.04])
    }
  }
  bridge(0, 13, -28, 33, 1.6)
  bridge(3, 30, -57, 42, 1.8)
  box('concrete', [0, 48, -84], [60, 2, 3])

  const geometry = new BoxGeometry(1, 1, 1)
  const pipeGeometry = new CylinderGeometry(1, 1, 1, 8)
  const meshes: InstancedMesh[] = []
  function batch(parts: Part[], surface: Surface, shape: BufferGeometry = geometry) {
    const mesh = new InstancedMesh(shape, materials[surface], parts.length)
    const transform = new Object3D()
    parts.forEach((part, index) => {
      transform.position.set(...part.position)
      transform.scale.set(...part.size)
      transform.rotation.set(...(part.rotation ?? [0, 0, 0]))
      transform.updateMatrix()
      mesh.setMatrixAt(index, transform.matrix)
    })
    mesh.castShadow = surface === 'concrete'
    mesh.receiveShadow = true
    mesh.computeBoundingSphere()
    group.add(mesh)
    meshes.push(mesh)
  }
  for (const surface of Object.keys(boxes) as Surface[]) batch(boxes[surface], surface)
  batch(pipes, 'steel', pipeGeometry)

  return {
    group,
    dispose() {
      meshes.forEach((mesh) => mesh.dispose())
      geometry.dispose()
      pipeGeometry.dispose()
      texture.dispose()
      Object.values(materials).forEach((material) => material.dispose())
    },
  }
}
