import { describe, expect, it, vi } from 'vitest'
import { Box3, Matrix4, Mesh, InstancedMesh, BufferGeometry, Material, Raycaster, DataTexture } from 'three'
import { createIndustrialModel } from '../src/components/scene/industrialModel'
import { createDistantCity } from '../src/components/scene/distantCity'
import { createCableNetwork } from '../src/components/scene/cableNetwork'
import { createCharacterModel } from '../src/components/scene/characterModel'

function bounds(model: ReturnType<typeof createDistantCity>) {
  const result: Box3[] = []
  model.group.traverse((object) => {
    if (!(object instanceof InstancedMesh)) return
    object.geometry.computeBoundingBox()
    for (let index = 0; index < object.count; index++) {
      const matrix = new Matrix4()
      object.getMatrixAt(index, matrix)
      result.push(object.geometry.boundingBox!.clone().applyMatrix4(matrix))
    }
  })
  return result
}

describe('procedural model invariants', () => {
  const factories = [createIndustrialModel, createDistantCity, createCableNetwork, ...(['overview', 'projects', 'skills', 'contact'] as const).map(pose => () => createCharacterModel(pose))]
  it.each(factories.map((factory, index) => ({ factory, index })))('model $index has finite geometry and disposes resources', ({ factory }) => {
    const model = factory()
    const geometries = new Set<BufferGeometry>()
    const materials = new Set<Material>()
    model.group.traverse((object) => {
      if (!(object instanceof Mesh)) return
      geometries.add(object.geometry)
      expect(object.geometry.getAttribute('position').array.every(Number.isFinite)).toBe(true)
      const localMaterials = Array.isArray(object.material) ? object.material : [object.material]
      localMaterials.forEach((material) => materials.add(material))
      if (object instanceof InstancedMesh) {
        expect(object.instanceMatrix.array.every(Number.isFinite)).toBe(true)
      }
    })
    expect(geometries.size).toBeGreaterThan(0)
    const disposals = [...geometries, ...materials].map((resource) => vi.spyOn(resource, 'dispose'))
    model.dispose()
    disposals.forEach((spy) => expect(spy).toHaveBeenCalled())
  })
  it('keeps all city geometry behind the structure with clearance', () => {
    const structure = createIndustrialModel()
    const city = createDistantCity()
    try {
      const sceneBounds = bounds(structure)
      const cityBounds = bounds(city)
      for (const part of cityBounds) {
        expect(part.max.z).toBeLessThan(-130)
        expect(sceneBounds.some((box) => box.intersectsBox(part.clone().expandByScalar(2)))).toBe(false)
      }
      const bodies = cityBounds.filter((box) => box.max.y - box.min.y > 100 && box.max.x - box.min.x >= 8)
      expect(bodies).toHaveLength(11)
      bodies.forEach((a, index) => bodies.slice(index + 1).forEach((b) => expect(a.intersectsBox(b)).toBe(false)))
    } finally { structure.dispose(); city.dispose() }
  })
  it('creates deterministic architecture with a small monochrome surface', () => {
    const first = createIndustrialModel()
    const second = createIndustrialModel()
    try {
      const a = first.group.children[0] as InstancedMesh
      const b = second.group.children[0] as InstancedMesh
      expect(a.instanceMatrix.array).toEqual(b.instanceMatrix.array)
      const material = a.material as import('three').MeshStandardMaterial
      const texture = material.map as DataTexture
      expect(texture.image.width).toBe(256)
      expect(texture.image.height).toBe(256)
      const data = texture.image.data as Uint8Array
      expect(data.every((value, index) => index % 4 > 0 || (value === data[index + 1] && value === data[index + 2]))).toBe(true)
      const dispose = vi.spyOn(texture, 'dispose')
      first.dispose()
      expect(dispose).toHaveBeenCalled()
    } finally { second.dispose() }
  })
  it.each(['overview', 'projects', 'skills', 'contact'] as const)('character pose %s is grounded and cannot intercept raycasts', (pose) => {
    const model = createCharacterModel(pose)
    try {
      const mesh = model.group.children[0] as Mesh
      mesh.geometry.computeBoundingBox()
      expect(mesh.geometry.boundingBox!.min.y).toBeCloseTo(0.075)
      // Les vêtements doivent respecter le gabarit humain établi et l'espace nécessaire aux interactions.
      const box = mesh.geometry.boundingBox!
      expect(box.max.y).toBeGreaterThan(2.2)
      expect(box.max.y).toBeLessThan(2.42)
      expect(box.max.x - box.min.x).toBeLessThan(1)
      const intersections: import('three').Intersection[] = []
      model.group.children.forEach((object) => object.raycast(new Raycaster(), intersections))
      expect(intersections).toHaveLength(0)
    } finally { model.dispose() }
  })
  it('keeps the black figure solid and its pale rim thin, with emphasis on the upper silhouette', () => {
    const model = createCharacterModel('overview')
    try {
      const body = model.group.children[0] as Mesh<BufferGeometry, import('three').MeshBasicMaterial>
      const rim = model.group.children[1] as typeof body
      expect(body.material.transparent).toBe(false)
      expect(body.material.color.r).toBe(body.material.color.g)
      expect(body.material.color.g).toBe(body.material.color.b)
      expect(body.material.color.r).toBeLessThan(0.01)
      expect(rim.material.opacity).toBeLessThanOrEqual(0.2)
      expect(rim.material.depthWrite).toBe(false)
      const vertices = body.geometry.getAttribute('position')
      const edge = rim.geometry.getAttribute('position')
      const lower: number[] = []
      const upper: number[] = []
      for (let index = 0; index < vertices.count; index++) {
        const distance = Math.hypot(edge.getX(index) - vertices.getX(index), edge.getY(index) - vertices.getY(index), edge.getZ(index) - vertices.getZ(index))
        expect(distance).toBeLessThan(0.008)
        if (vertices.getY(index) > 2) upper.push(distance)
        if (vertices.getY(index) < 0.4) lower.push(distance)
      }
      const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
      expect(average(upper)).toBeGreaterThan(average(lower) * 1.5)
      // Les pieds décalés évitent une posture de mannequin symétrique tout en restant au sol.
      const feet = [-1, 1].map(side => {
        const z: number[] = []
        for (let index = 0; index < vertices.count; index++) {
          if (vertices.getY(index) < 0.25 && Math.sign(vertices.getX(index)) === side) z.push(vertices.getZ(index))
        }
        return (Math.min(...z) + Math.max(...z)) / 2
      })
      expect(Math.abs(feet[0] - feet[1])).toBeGreaterThan(0.1)
    } finally { model.dispose() }
  })
})
