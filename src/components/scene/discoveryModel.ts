import {
  BoxGeometry, CatmullRomCurve3, CylinderGeometry, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PointLight, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from 'three'
import { CABLE_MOTION, DISCOVERIES, type DiscoveryId } from '../../data/sceneDiscoveries'

export function createDiscoveryModel() {
  const objects = Object.fromEntries(DISCOVERIES.map(({ id, position }) => {
    const group = new Group()
    group.name = 'discovery-' + id
    group.position.set(position[0], position[1], position[2])
    return [id, group]
  })) as Record<DiscoveryId, Group>
  const box = new BoxGeometry(1, 1, 1)
  const sphere = new SphereGeometry(0.55, 10, 8)
  const lampTube = new CylinderGeometry(0.13, 0.13, 1.25, 12)
  const cageRing = new TorusGeometry(0.27, 0.025, 5, 12)
  const metal = new MeshStandardMaterial({ color: '#333333', roughness: 0.85, metalness: 0.25 })
  const markers = Object.fromEntries(DISCOVERIES.map(({ id }) => [id, new MeshStandardMaterial({ color: '#777777', roughness: 0.7 })])) as Record<DiscoveryId, MeshStandardMaterial>
  function block(group: Group, position: [number, number, number], size: [number, number, number], material = metal) {
    const mesh = new Mesh(box, material)
    mesh.position.set(...position)
    mesh.scale.set(...size)
    group.add(mesh)
    return mesh
  }

  // Face intérieure du bâtiment droit : l'échelle de façade reste entièrement dégagée.
  objects.lamp.rotation.y = -Math.PI / 2
  block(objects.lamp, [0, 0.05, -0.2], [0.35, 0.7, 0.5], markers.lamp)
  block(objects.lamp, [0, 0.18, 0.45], [0.14, 0.14, 1.2])
  const brace = block(objects.lamp, [0, -0.05, 0.42], [0.1, 0.7, 0.1])
  brace.rotation.x = -0.9
  // Tube de maintenance protégé : capot d'acier, embouts boulonnés et arceaux de protection.
  const fixture = new Group()
  fixture.position.z = 1.1
  fixture.rotation.y = Math.PI / 2
  objects.lamp.add(fixture)
  block(fixture, [0, 0.27, 0], [1.7, 0.12, 0.65])
  for (const x of [-0.77, 0.77]) {
    block(fixture, [x, -0.03, 0], [0.15, 0.65, 0.65], markers.lamp)
    block(fixture, [x, 0.13, 0.34], [0.08, 0.08, 0.06])
  }
  const lampGlow = new MeshBasicMaterial({ color: '#555555' })
  const bulb = new Mesh(lampTube, lampGlow)
  bulb.name = 'lamp-bulb'
  bulb.rotation.z = Math.PI / 2
  bulb.position.set(0, -0.03, 0)
  fixture.add(bulb)
  for (const x of [-0.52, 0, 0.52]) {
    const hoop = new Mesh(cageRing, metal)
    hoop.rotation.y = Math.PI / 2
    hoop.position.set(x, -0.03, 0)
    fixture.add(hoop)
  }
  block(fixture, [0, -0.3, 0], [1.5, 0.035, 0.035])
  const light = new PointLight('#ffffff', 0, 10, 2)
  light.position.set(0, -0.18, 1.1)
  objects.lamp.add(light)

  // Une extrémité reste attachée. L'autre tombe dans le plan XY du mur, à distance de l'échelle.
  const swing = new Group()
  objects.cable.add(swing)
  const curve = new CatmullRomCurve3([
    new Vector3(0, 0, 0), new Vector3(-0.13, -1.2, 0.09),
    new Vector3(0.08, -2.4, 0.12), new Vector3(0, -3.8, 0),
  ])
  const tube = new TubeGeometry(curve, 32, 0.06, 6, false)
  const hitTube = new TubeGeometry(curve, 16, 0.24, 5, false)
  const invisible = new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  swing.add(new Mesh(tube, metal), new Mesh(hitTube, invisible))
  block(swing, [0, -3.55, 0], [0.22, 0.42, 0.22], markers.cable).name = 'cable-connector'
  block(objects.cable, [0, 0, -0.42], [0.25, 0.3, 1.0])
  block(objects.cable, [3.47, -1.55, -0.42], [0.3, 0.3, 1.0])

  // Surélevée au-dessus de la tour arrière gauche, avec une lueur de veille visible.
  block(objects.beacon, [0, -1.5, 0], [0.2, 3, 0.2], markers.beacon)
  block(objects.beacon, [0, -3.3, 0], [1.3, 0.7, 1.3])
  block(objects.beacon, [0, -0.7, 0], [1.7, 0.2, 1.2])
  block(objects.beacon, [0, 0.85, 0], [1.5, 0.16, 1.2])
  const beaconGlow = new MeshBasicMaterial({ color: '#777777', fog: false })
  const beacon = new Mesh(sphere, beaconGlow)
  beacon.name = 'beacon-lens'
  beacon.scale.setScalar(1.6)
  const haloMaterial = new MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true, opacity: 0.08, depthWrite: false })
  const halo = new Mesh(sphere, haloMaterial)
  halo.scale.setScalar(3)
  halo.raycast = () => {}
  objects.beacon.add(halo)
  objects.beacon.add(beacon)

  function update(id: DiscoveryId, progress: number, enabled = true) {
    const p = Math.max(0, Math.min(1, progress))
    if (!enabled) {
      if (id === 'lamp') { lampGlow.color.set('#444444'); light.intensity = 0 }
      if (id === 'beacon') { beaconGlow.color.setScalar(0.06); haloMaterial.opacity = 0 }
      return
    }
    if (id === 'cable') {
      const { duration, fallDuration, initialAngle, angularFrequency, damping, fadeDuration } = CABLE_MOTION
      const time = p * duration
      if (time <= fallDuration) {
        // Conserver la chute accélérée initiale et transmettre sa vitesse au balancement.
        swing.rotation.z = initialAngle * (1 - (time / fallDuration) ** 2)
      } else {
        const elapsed = time - fallDuration
        const velocity = -2 * initialAngle / fallDuration
        const tail = Math.min(1, (duration - time) / fadeDuration)
        const fade = tail * tail * (3 - 2 * tail)
        swing.rotation.z = velocity / angularFrequency * Math.sin(angularFrequency * elapsed) * Math.exp(-damping * elapsed) * fade
      }
    } else if (id === 'lamp') {
      const level = p >= 0.78 ? 0.3 : (p > 0.12 && p < 0.26) || (p > 0.42 && p < 0.56) ? 1 : 0.04
      lampGlow.color.setScalar(level)
      light.intensity = level * 18
    } else {
      const phase = p * 3
      const pulse = Math.sin(Math.PI * (phase % 1)) ** 6
      const level = p < 1 ? pulse : 0
      beaconGlow.color.setScalar(0.65 + level * 0.35)
      haloMaterial.opacity = 0.08 + level * 0.22
    }
  }
  update('cable', 0)
  update('beacon', 0)
  return {
    objects, update,
    highlight(id: DiscoveryId, hovered: boolean) { markers[id].color.set(hovered ? '#cccccc' : '#777777') },
    dispose() {
      for (const geometry of [box, sphere, tube, hitTube, lampTube, cageRing]) geometry.dispose()
      for (const material of [metal, invisible, lampGlow, beaconGlow, haloMaterial, ...Object.values(markers)]) material.dispose()
    },
  }
}
