import { BoxGeometry, Group, InstancedMesh, MeshStandardMaterial, Object3D } from 'three'

type Point = [number, number, number]
interface Block { position: Point; size: Point }

export function createDistantCity() {
  const blocks: Block[] = []
  const add = (position: Point, size: Point) => blocks.push({ position, size })
  const towers = [
    // Quartier arrière distinct : même les éléments de façade restent derrière z = -135.
    // La mégastructure la plus proche s'arrête à z = -119, laissant un véritable canyon technique.
    { x: -64, z: -148, w: 9, top: 40, depth: 18 },
    { x: 24, z: -154, w: 18, top: 58, depth: 20 },
    { x: -31, z: -179, w: 8, top: 23, depth: 16 },
    { x: -83, z: -188, w: 22, top: 70, depth: 24 },
    { x: 28, z: -209, w: 17, top: 47, depth: 22 },
    { x: -20, z: -228, w: 20, top: 60, depth: 27 },
    { x: 55, z: -247, w: 26, top: 85, depth: 24 },
    { x: 4, z: -267, w: 18, top: 34, depth: 30 },
    // Les silhouettes de gauche sont cadrées entre le mur proche et le pilier suivant.
    { x: -132, z: -158, w: 18, top: 45, depth: 20 },
    { x: -164, z: -202, w: 24, top: 67, depth: 26 },
    { x: -180, z: -257, w: 22, top: 29, depth: 24 },
  ]
  for (const [index, tower] of towers.entries()) {
    const { x, z, w, top, depth } = tower
    const base = -100 - index * 8
    add([x, (base + top) / 2, z], [w, top - base, depth])
    // Les couronnements étagés, machines de toiture et antennes distinguent les bâtiments des piliers.
    add([x - w * 0.1, top + 3, z], [w * 0.76, 6, depth * 0.75])
    add([x + w * 0.12, top + 8, z], [w * 0.42, 5, depth * 0.4])
    for (const side of [-1, 1]) {
      add([x + side * w * 0.3, top + 14, z], [0.3, 16 + index % 3 * 3, 0.3])
      add([x + side * w * 0.4, (base + top) / 2, z + depth / 2 + 0.3], [0.6, top - base, 0.6])
    }
    for (let y = base + 5; y < top; y += 9) {
      add([x, y, z + depth / 2 + 0.3], [w + 0.8, 0.6, 0.9])
      add([x + w / 2 + 0.8, y + 2, z], [1.6, 3, depth * 0.7])
    }
  }
  // Une plateforme haute dépasse de la façade avant de la première tour gauche (-148).
  // Elle est surtout masquée par le premier plan ; les consoles rendent son support crédible.
  add([-132, 13, -140], [34, 1.4, 16])
  add([-132, 14.9, -132], [34, 0.12, 0.12])
  add([-132, 14, -132], [34, 0.09, 0.09])
  for (let x = -148; x <= -116; x += 2) {
    add([x, 14, -132], [0.1, 2, 0.1])
  }
  for (const x of [-138, -126]) {
    add([x, 10, -144], [1, 5, 8])
    add([x, 11.5, -136], [1, 2, 8])
  }
  const geometry = new BoxGeometry(1, 1, 1)
  const material = new MeshStandardMaterial({ color: '#777777', roughness: 0.9, metalness: 0.1 })
  const mesh = new InstancedMesh(geometry, material, blocks.length)
  const transform = new Object3D()
  blocks.forEach((block, index) => {
    transform.position.set(...block.position)
    transform.scale.set(...block.size)
    transform.updateMatrix()
    mesh.setMatrixAt(index, transform.matrix)
  })
  mesh.computeBoundingSphere()
  const group = new Group()
  group.add(mesh)
  return { group, dispose() { mesh.dispose(); geometry.dispose(); material.dispose() } }
}
