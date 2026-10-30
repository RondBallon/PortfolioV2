import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, nextTick, ref } from 'vue'
import { Mesh, MeshBasicMaterial, PerspectiveCamera, PointLight, Raycaster, Vector3 } from 'three'
import { gsap } from 'gsap'
import { createDiscoveryModel } from '../src/components/scene/discoveryModel'
import { createIndustrialModel } from '../src/components/scene/industrialModel'
import { createDistantCity } from '../src/components/scene/distantCity'
import { overviewView } from '../src/components/scene/sceneViews'
import { CABLE_MOTION, DISCOVERIES, type DiscoveryId } from '../src/data/sceneDiscoveries'
import { useDiscoveryMotion } from '../src/composables/useDiscoveryMotion'
import App from '../src/App.vue'

vi.mock('gsap', () => ({ gsap: { to: vi.fn(() => ({ kill: vi.fn() })) } }))

function controller(initial: DiscoveryId[] = [], reduced = false, interactive = true) {
  const activated = ref(initial), motion = ref(reduced), enabled = ref(interactive)
  const update = vi.fn(), invalidate = vi.fn()
  const wrapper = mount(defineComponent({ setup() {
    useDiscoveryMotion(() => activated.value, () => motion.value, () => enabled.value, update, invalidate)
    return () => null
  } }))
  return { wrapper, activated, motion, enabled, update, invalidate }
}

describe('finite discovery animations', () => {
  it('stays idle until requested, ignores duplicate activation and completes once', async () => {
    const c = controller()
    expect(gsap.to).not.toHaveBeenCalled()
    expect(c.invalidate).not.toHaveBeenCalled()
    c.activated.value = ['lamp', 'cable', 'beacon']
    await nextTick()
    expect(gsap.to).toHaveBeenCalledTimes(3)
    for (const [index, id] of ['lamp', 'cable', 'beacon'].entries()) {
      const [state, options] = vi.mocked(gsap.to).mock.calls[index] as unknown as [{ progress: number }, { duration: number; onUpdate: () => void; onComplete: () => void }]
      state.progress = 0.5
      options.onUpdate()
      expect(c.update).toHaveBeenLastCalledWith(id, 0.5)
      options.onComplete()
      expect(c.update).toHaveBeenLastCalledWith(id, 1)
      if (id === 'cable') {
        expect(options.duration).toBeGreaterThan(6)
        expect(options.duration).toBeLessThan(8)
      } else expect(options.duration).toBeLessThan(2)
    }
    c.activated.value = ['lamp', 'cable', 'beacon']
    await nextTick()
    expect(gsap.to).toHaveBeenCalledTimes(3)
    c.wrapper.unmount()
    for (const result of vi.mocked(gsap.to).mock.results) expect(result.value.kill).not.toHaveBeenCalled()
  })
  it.each([[true, true], [false, false]])('applies final states without animation (reduced %s, enabled %s)', (reduced, enabled) => {
    const c = controller(['lamp', 'cable', 'beacon'], reduced, enabled)
    expect(gsap.to).not.toHaveBeenCalled()
    expect(c.update.mock.calls).toEqual([['lamp', 1], ['cable', 1], ['beacon', 1]])
  })
  it.each(['motion', 'enabled'] as const)('settles running effects when %s changes', async property => {
    const c = controller(['cable'])
    c[property].value = property === 'motion'
    await nextTick()
    expect(vi.mocked(gsap.to).mock.results[0].value.kill).toHaveBeenCalledOnce()
    expect(c.update).toHaveBeenLastCalledWith('cable', 1)
    c.wrapper.unmount()
    expect(vi.mocked(gsap.to).mock.results[0].value.kill).toHaveBeenCalledOnce()
  })
  it('does not settle when motion is re-enabled, and kills remaining work on unmount', async () => {
    const c = controller([], true)
    c.motion.value = false
    await nextTick()
    expect(c.invalidate).not.toHaveBeenCalled()
    c.activated.value = ['beacon']
    await nextTick()
    c.wrapper.unmount()
    expect(vi.mocked(gsap.to).mock.results[0].value.kill).toHaveBeenCalledOnce()
  })
  it('switches lights off, interrupts pulses, replays on switch-on and never drops the cable twice', async () => {
    const c = controller(['beacon'])
    expect(c.update).toHaveBeenLastCalledWith('beacon', 1)
    expect(gsap.to).not.toHaveBeenCalled()
    c.activated.value = ['lamp', 'cable']
    await nextTick()
    expect(c.update).toHaveBeenLastCalledWith('beacon', 0, false)
    c.activated.value = ['beacon', 'cable']
    await nextTick()
    expect(vi.mocked(gsap.to).mock.results[0].value.kill).toHaveBeenCalledOnce()
    expect(c.update).toHaveBeenCalledWith('lamp', 0, false)
    const beaconTween = vi.mocked(gsap.to).mock.results[2].value
    c.activated.value = []
    await nextTick()
    expect(beaconTween.kill).toHaveBeenCalledOnce()
    expect(c.update).toHaveBeenLastCalledWith('beacon', 0, false)
    c.activated.value = ['lamp', 'cable', 'beacon']
    await nextTick()
    expect(gsap.to).toHaveBeenCalledTimes(5)
    expect(c.update.mock.calls.filter(([id, , enabled]) => id === 'cable' && enabled === false)).toHaveLength(0)
  })
})

describe('discovery geometry and visual states', () => {
  it('drops the free cable end, damps oscillation and leaves the attachment in place', () => {
    const model = createDiscoveryModel()
    const pivot = model.objects.cable.children[0]
    const anchor = model.objects.cable.children[1].position.clone()
    expect(pivot.rotation.z).toBeGreaterThan(1)
    model.update('cable', 0.6)
    expect(Math.abs(pivot.rotation.z)).toBeLessThan(0.22)
    model.update('cable', 1)
    expect(pivot.rotation.z).toBeCloseTo(0)
    expect(model.objects.cable.children[1].position).toEqual(anchor)
    model.update('cable', -5)
    expect(pivot.rotation.z).toBeGreaterThan(1)
    model.update('cable', 5)
    expect(pivot.rotation.z).toBeCloseTo(0)
    model.dispose()
  })
  it('carries fall velocity into several damped swings and comes to rest smoothly', () => {
    const model = createDiscoveryModel()
    const pivot = model.objects.cable.children[0]
    const { duration, fallDuration } = CABLE_MOTION
    const angle = (seconds: number) => { model.update('cable', seconds / duration); return pivot.rotation.z }
    const step = 0.0001
    const before = (angle(fallDuration) - angle(fallDuration - step)) / step
    const after = (angle(fallDuration + step) - angle(fallDuration)) / step
    expect(after).toBeCloseTo(before, 2)
    expect(Math.abs(angle(fallDuration + 0.35))).toBeGreaterThan(0.25)
    let signChanges = 0, previous = angle(fallDuration + 0.04)
    for (let time = fallDuration + 0.08; time < duration - 0.5; time += 0.04) {
      const current = angle(time)
      if (current * previous < 0) signChanges++
      previous = current
    }
    expect(signChanges).toBeGreaterThanOrEqual(5)
    expect(Math.abs(angle(fallDuration + 3.35))).toBeLessThan(Math.abs(angle(fallDuration + 0.35)))
    expect(Math.abs(angle(duration - step))).toBeLessThan(1e-7)
    expect(angle(duration)).toBeCloseTo(0, 12)
    model.dispose()
  })
  it('gives the lamp two flashes then a dim stable light, and the beacon three pulses then darkness', () => {
    const model = createDiscoveryModel()
    const lamp = model.objects.lamp.children.find(child => child instanceof PointLight) as PointLight
    const beacon = model.objects.beacon.getObjectByName('beacon-lens') as Mesh<never, MeshBasicMaterial>
    expect(lamp.intensity).toBe(0)
    for (const p of [0.18, 0.48]) { model.update('lamp', p); expect(lamp.intensity).toBe(18) }
    for (const p of [0, 0.3, 0.6]) { model.update('lamp', p); expect(lamp.intensity).toBeLessThan(1) }
    model.update('lamp', 1)
    expect(lamp.intensity).toBeCloseTo(5.4)
    model.update('lamp', 0, false)
    expect(lamp.intensity).toBe(0)
    for (const p of [1 / 6, 0.5, 5 / 6]) { model.update('beacon', p); expect(beacon.material.color.r).toBeCloseTo(1) }
    model.update('beacon', 1)
    expect(beacon.material.color.r).toBeCloseTo(0.65)
    model.update('beacon', 0, false)
    expect(beacon.material.color.r).toBeCloseTo(0.06)
    model.highlight('lamp', true)
    const housing = model.objects.lamp.children[0] as Mesh<never, MeshBasicMaterial>
    const highlighted = housing.material.color.r
    model.highlight('lamp', false)
    expect(housing.material.color.r).toBeLessThan(highlighted)
    const resources = new Set<{ dispose: () => void }>()
    Object.values(model.objects).forEach(group => group.traverse(child => {
      if (child instanceof Mesh) { resources.add(child.geometry); resources.add(child.material as MeshBasicMaterial) }
    }))
    const dispose = [...resources].map(resource => vi.spyOn(resource, 'dispose'))
    model.dispose()
    dispose.forEach(spy => expect(spy).toHaveBeenCalledOnce())
  })
  it('keeps all three hit points visible in overview and in front of existing architecture', () => {
    const model = createDiscoveryModel(), structure = createIndustrialModel(), city = createDistantCity()
    const camera = new PerspectiveCamera(overviewView.fov, 1440 / 900, 0.1, 400)
    camera.position.set(...overviewView.position)
    camera.lookAt(...overviewView.target)
    camera.updateMatrixWorld()
    structure.group.add(city.group, ...Object.values(model.objects))
    structure.group.updateMatrixWorld(true)
    for (const { id } of DISCOVERIES) {
      const name = id === 'cable' ? 'cable-connector' : id === 'lamp' ? 'lamp-bulb' : 'beacon-lens'
      const target = model.objects[id].getObjectByName(name)!
      const point = target.getWorldPosition(new Vector3())
      const ndc = point.clone().project(camera)
      expect(Math.abs(ndc.x), id + ' horizontally in frame').toBeLessThan(0.95)
      expect(Math.abs(ndc.y), id + ' vertically in frame').toBeLessThan(0.9)
      const ray = new Raycaster(camera.position, point.clone().sub(camera.position).normalize())
      const hit = ray.intersectObject(structure.group, true)[0]
      let owner = hit.object
      while (owner.parent && owner !== model.objects[id]) owner = owner.parent
      expect(owner.name, id + ' must be reachable through the architecture').toBe(model.objects[id].name)
    }
    model.dispose(); structure.dispose(); city.dispose()
  })
})

describe('accessible discoveries share the same page-local state', () => {
  it('offers keyboard buttons, guards repeat activation and preserves state after closing content', async () => {
    const wrapper = mount(App, { global: { stubs: { SceneViewport: true } } })
    const scene = wrapper.getComponent({ name: 'SceneViewport' })
    expect(wrapper.get('#discover-beacon').attributes('aria-pressed')).toBe('true')
    await wrapper.get('#discover-lamp').trigger('click')
    expect(wrapper.get('#discover-lamp').attributes('aria-pressed')).toBe('true')
    await wrapper.get('#discover-lamp').trigger('click')
    expect(scene.props('discoveries')).toEqual(['beacon'])
    expect(wrapper.get('#discover-lamp').attributes('aria-pressed')).toBe('false')
    await wrapper.get('#discover-lamp').trigger('click')
    scene.vm.$emit('discover', 'cable')
    await nextTick()
    expect(wrapper.get('#discover-cable').attributes('aria-disabled')).toBe('true')
    await wrapper.get('#nav-projects').trigger('click')
    await wrapper.get('#discover-beacon').trigger('click')
    expect(scene.props('discoveries')).toEqual(['beacon', 'lamp', 'cable'])
    await wrapper.get('.panel-close').trigger('click')
    await wrapper.get('#audio-access').trigger('click')
    await wrapper.get('#discover-beacon').trigger('click')
    expect(scene.props('discoveries')).toEqual(['beacon', 'lamp', 'cable'])
    await wrapper.get('.audio-player__close').trigger('click')
    await wrapper.get('#discover-beacon').trigger('click')
    expect(scene.props('discoveries')).toEqual(['lamp', 'cable'])
    await wrapper.get('#discover-cable').trigger('click')
    expect(scene.props('discoveries')).toEqual(['lamp', 'cable'])
    await wrapper.get('#discover-beacon').trigger('click')
    expect(scene.props('discoveries')).toEqual(['lamp', 'cable', 'beacon'])
    scene.vm.$emit('unavailable')
    await nextTick()
    expect(wrapper.find('.discovery-controls').exists()).toBe(false)
    scene.vm.$emit('discover', 'lamp')
    await nextTick()
    expect(scene.props('discoveries')).toHaveLength(3)
  })
})
