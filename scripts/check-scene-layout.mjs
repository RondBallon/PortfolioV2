import assert from 'node:assert/strict'
import { Box3, Matrix4 } from 'three'
import { createIndustrialModel } from '../src/components/scene/industrialModel.ts'
import { createDistantCity } from '../src/components/scene/distantCity.ts'

function instanceBounds(group) {
  const bounds = []
  group.traverse((mesh) => {
    if (!mesh.isInstancedMesh) return
    mesh.geometry.computeBoundingBox()
    for (let index = 0; index < mesh.count; index++) {
      const matrix = new Matrix4()
      mesh.getMatrixAt(index, matrix)
      bounds.push(mesh.geometry.boundingBox.clone().applyMatrix4(matrix))
    }
  })
  return bounds
}

const industrial = createIndustrialModel()
const city = createDistantCity()
try {
  const structureBounds = instanceBounds(industrial.group)
  const cityBounds = instanceBounds(city.group)
  for (const [index, buildingPart] of cityBounds.entries()) {
    // Vérifier un espace réel entre quartiers, en incluant les saillies de façade et les colliers des piliers.
    const clearance = buildingPart.clone().expandByScalar(2)
    assert.ok(!structureBounds.some((part) => clearance.intersectsBox(part)), `City part ${index} intersects the megastructure or its clearance`)
  }
  const bodies = cityBounds.filter((box) => box.max.y - box.min.y > 100 && box.max.x - box.min.x >= 8)
  assert.equal(bodies.length, 11)
  for (let a = 0; a < bodies.length; a++) {
    for (let b = a + 1; b < bodies.length; b++) {
      assert.ok(!bodies[a].intersectsBox(bodies[b]), `Buildings ${a} and ${b} overlap`)
    }
  }
  assert.ok(cityBounds.every((box) => box instanceof Box3 && box.max.z < -130), 'The city and its dock must stay in their rear district')
  console.log('PASS: eleven separate buildings; all city parts clear of the industrial structure by at least two units.')
} finally {
  industrial.dispose()
  city.dispose()
}
