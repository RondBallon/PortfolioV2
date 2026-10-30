import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, type Ref } from 'vue'
import { PerspectiveCamera, Vector3, type Group, type Mesh } from 'three'
import { TresCanvas, useTresContext } from '@tresjs/core'
import { gsap } from 'gsap'
import CameraRig from '../src/components/scene/CameraRig.vue'
import CharacterSilhouette from '../src/components/scene/CharacterSilhouette.vue'
import TerminalObject from '../src/components/scene/TerminalObject.vue'
import SkillsPanel from '../src/components/scene/SkillsPanel.vue'
import SkillsMap from '../src/components/scene/SkillsMap.vue'
import UplinkMailbox from '../src/components/scene/UplinkMailbox.vue'
import TerminalDetails from '../src/components/scene/TerminalDetails.vue'
import StructureBlock from '../src/components/scene/StructureBlock.vue'
import WorkshopScene from '../src/components/scene/WorkshopScene.vue'
import WallSpeaker from '../src/components/scene/WallSpeaker.vue'
import SceneDiscoveries from '../src/components/scene/SceneDiscoveries.vue'
import { overviewView, projectsView, terminalViews, mobileOverviewView, mobileTerminalViews } from '../src/components/scene/sceneViews'
import * as characterModels from '../src/components/scene/characterModel'

vi.mock('@tresjs/core', async () => {
  const { shallowRef, ref, defineComponent, h } = await import('vue')
  const { PerspectiveCamera } = await import('three')
  const context = {
    renderer: { invalidate: vi.fn(), onRender: (callback: () => void) => { context.renderCallbacks.add(callback); return { off: () => context.renderCallbacks.delete(callback) } } },
    camera: { activeCamera: shallowRef(new PerspectiveCamera()) },
    sizes: { aspectRatio: ref(1.6) },
    renderCallbacks: new Set<() => void>(),
  }
  return {
    useTresContext: () => context,
    TresCanvas: defineComponent({ setup(_, { slots }) { return () => h('div', slots.default?.()) } }),
  }
})
vi.mock('gsap', () => ({ gsap: { to: vi.fn((pose, options) => {
  for (const key of ['x', 'y', 'z', 'tx', 'ty', 'tz']) pose[key] = options[key]
  options.onUpdate()
  return { kill: vi.fn() }
}) } }))

const context = useTresContext() as unknown as {
  renderer: { invalidate: ReturnType<typeof vi.fn> }
  camera: { activeCamera: Ref<PerspectiveCamera> }
  sizes: { aspectRatio: Ref<number> }
  renderCallbacks: Set<() => void>
}
beforeEach(() => {
  context.camera.activeCamera.value = new PerspectiveCamera()
  context.sizes.aspectRatio.value = 1.6
  context.renderCallbacks.clear()
  // jsdom ne dessine pas les canvas. Ces appels créent uniquement la texture du terminal ;
  // les pixels réels et les raycasts du pointeur sont vérifiés dans Chrome.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    fillStyle: '', font: '', fillRect: vi.fn(), fillText: vi.fn(),
  } as unknown as CanvasRenderingContext2D)
})

describe('camera lifecycle', () => {
  it('projects HTML anchors after rendering, deduplicates positions and unsubscribes', () => {
    const wrapper = mount(CameraRig, { props: { section: 'overview', reducedMotion: true } })
    const render = () => context.renderCallbacks.forEach(callback => callback())
    context.camera.activeCamera.value.updateMatrixWorld()
    render()
    render()
    for (const event of ['projectAnchor', 'audioAnchor']) expect(wrapper.emitted(event)).toHaveLength(1)
    context.camera.activeCamera.value.position.x = 10
    context.camera.activeCamera.value.updateMatrixWorld()
    render()
    for (const event of ['projectAnchor', 'audioAnchor']) expect(wrapper.emitted(event)).toHaveLength(2)
    context.camera.activeCamera.value.projectionMatrix.elements.fill(NaN)
    render()
    for (const event of ['projectAnchor', 'audioAnchor']) expect(wrapper.emitted(event)).toHaveLength(2)
    wrapper.unmount()
    expect(context.renderCallbacks.size).toBe(0)
  })

  it.each(['skills', 'contact'] as const)('frames %s in reduced motion', (section) => {
    mount(CameraRig, { props: { section, reducedMotion: true } })
    expect(context.camera.activeCamera.value.position.toArray()).toEqual(terminalViews[section].position)
  })
  it.each([true, false])('starts immediately in overview (reduced motion %s)', (reducedMotion) => {
    mount(CameraRig, { props: { section: 'overview', reducedMotion } })
    expect(context.camera.activeCamera.value.position.toArray()).toEqual(overviewView.position)
    expect(gsap.to).not.toHaveBeenCalled()
  })
  it('starts immediately at the project view when already open', () => {
    mount(CameraRig, { props: { section: 'projects', reducedMotion: false } })
    expect(context.camera.activeCamera.value.position.toArray()).toEqual(projectsView.position)
  })
  it('transitions both ways, invalidates rendering and kills interrupted tweens', async () => {
    const wrapper = mount(CameraRig, { props: { section: 'overview', reducedMotion: false } })
    await wrapper.setProps({ section: 'projects' })
    expect(gsap.to).toHaveBeenCalledTimes(1)
    expect(context.camera.activeCamera.value.position.toArray()).toEqual(projectsView.position)
    const tween = vi.mocked(gsap.to).mock.results[0].value
    await wrapper.setProps({ section: 'overview' })
    expect(tween.kill).toHaveBeenCalled()
    expect(context.camera.activeCamera.value.position.toArray()).toEqual(overviewView.position)
    expect(context.renderer.invalidate).toHaveBeenCalled()
    const lastTween = vi.mocked(gsap.to).mock.results[1].value
    wrapper.unmount()
    expect(lastTween.kill).toHaveBeenCalled()
  })
  it('cancels a running tween when reduced motion becomes enabled', async () => {
    const wrapper = mount(CameraRig, { props: { section: 'overview', reducedMotion: false } })
    await wrapper.setProps({ section: 'projects' })
    const tween = vi.mocked(gsap.to).mock.results[0].value
    await wrapper.setProps({ reducedMotion: true, section: 'overview' })
    expect(tween.kill).toHaveBeenCalled()
    expect(gsap.to).toHaveBeenCalledTimes(1)
    expect(context.camera.activeCamera.value.position.toArray()).toEqual(overviewView.position)
  })
  it('reframes mobile overview and updates a replaced active camera', async () => {
    const wrapper = mount(CameraRig, { props: { section: 'overview', reducedMotion: true, compact: true } })
    expect(context.camera.activeCamera.value.position.toArray()).toEqual(mobileOverviewView.position)
    await wrapper.setProps({ compact: false })
    expect(context.camera.activeCamera.value.position.toArray()).toEqual(overviewView.position)
    context.camera.activeCamera.value = new PerspectiveCamera()
    await nextTick()
    expect(context.camera.activeCamera.value.position.toArray()).toEqual(overviewView.position)
  })
  it.each(['projects', 'skills', 'contact'] as const)('centers the mobile %s view', section => {
    mount(CameraRig, { props: { section, reducedMotion: true, compact: true } })
    expect(context.camera.activeCamera.value.position.toArray()).toEqual(mobileTerminalViews[section].position)
  })
})

describe('terminal feedback', () => {
  it('guards discoveries during content, clears feedback and releases their resources', async () => {
    const wrapper = mount(SceneDiscoveries, { props: { activated: [], reducedMotion: true, interactive: true } })
    const object = wrapper.findAll('primitive')[0]
    await object.trigger('pointerenter')
    expect(wrapper.emitted('hover')?.at(-1)).toEqual([true])
    await object.trigger('pointerleave')
    expect(wrapper.emitted('hover')?.at(-1)).toEqual([false])
    await object.trigger('click')
    expect(wrapper.emitted('discover')).toEqual([['lamp']])
    await wrapper.setProps({ activated: ['lamp'] })
    await object.trigger('click')
    await object.trigger('pointerenter')
    expect(wrapper.emitted('discover')).toHaveLength(2)
    expect(wrapper.emitted('hover')?.at(-1)).toEqual([true])
    await wrapper.setProps({ activated: ['lamp', 'cable'] })
    await wrapper.findAll('primitive')[1].trigger('click')
    await wrapper.findAll('primitive')[1].trigger('pointerenter')
    expect(wrapper.emitted('discover')).toHaveLength(2)
    expect(wrapper.emitted('hover')?.at(-1)).toEqual([false])
    await wrapper.setProps({ interactive: false })
    await wrapper.findAll('primitive')[1].trigger('click')
    await wrapper.findAll('primitive')[1].trigger('pointerenter')
    expect(wrapper.emitted('discover')).toHaveLength(2)
    expect(wrapper.emitted('hover')?.at(-1)).toEqual([false])
    wrapper.unmount()
  })
  it('highlights the speaker, emits only interactive clicks and clears hover when disabled', async () => {
    const wrapper = mount(WallSpeaker, { props: { active: false, interactive: true } })
    const group = wrapper.get('tresgroup')
    await group.trigger('pointerenter')
    expect(wrapper.emitted('hover')?.at(-1)).toEqual([true])
    await group.trigger('click')
    expect(wrapper.emitted('activate')).toHaveLength(1)
    await group.trigger('pointerleave')
    expect(wrapper.emitted('hover')?.at(-1)).toEqual([false])
    await wrapper.setProps({ interactive: false })
    await group.trigger('click')
    await group.trigger('pointerenter')
    expect(wrapper.emitted('activate')).toHaveLength(1)
    expect(wrapper.emitted('hover')?.at(-1)).toEqual([false])
    await wrapper.setProps({ active: true, interactive: true })
    expect(wrapper.findAllComponents(StructureBlock).some(block => block.props('color') === '#999999')).toBe(true)
    wrapper.unmount()
    expect(context.renderCallbacks.size).toBe(0)
  })
  it('clears stale hover during close-up, keeps the screen lit and returns to an unhighlighted overview', async () => {
    const wrapper = mount(TerminalObject, { props: { focused: false, active: false, interactive: true } })
    const group = wrapper.get('tresgroup')
    await group.trigger('pointerenter')
    expect(wrapper.getComponent(TerminalDetails).props('highlighted')).toBe(true)
    await wrapper.setProps({ active: true, interactive: false })
    expect(wrapper.getComponent(TerminalDetails).props('highlighted')).toBe(false)
    expect(wrapper.getComponent(TerminalDetails).props('lit')).toBe(true)
    expect(wrapper.get('trespointlight').attributes('intensity')).toBe('14')
    await group.trigger('pointerenter')
    expect(wrapper.emitted('hover')?.at(-1)).toEqual([false])
    await wrapper.setProps({ active: false, interactive: true })
    expect(wrapper.getComponent(TerminalDetails).props('highlighted')).toBe(false)
    expect(wrapper.getComponent(TerminalDetails).props('lit')).toBe(false)
    expect(wrapper.get('trespointlight').attributes('intensity')).toBe('8')
    await group.trigger('pointerenter')
    expect(wrapper.getComponent(TerminalDetails).props('highlighted')).toBe(true)
  })
  it.each([SkillsPanel, UplinkMailbox])('keeps the new scene objects clickable and highlighted by pointer or keyboard', async (component) => {
    const wrapper = mount(component, { props: { focused: false } })
    const group = wrapper.get('tresgroup')
    const initialColors = wrapper.findAllComponents(StructureBlock).map(block => block.props('color'))
    await group.trigger('pointerenter')
    expect(wrapper.findAllComponents(StructureBlock).map(block => block.props('color'))).not.toEqual(initialColors)
    await group.trigger('pointerleave')
    expect(wrapper.findAllComponents(StructureBlock).map(block => block.props('color'))).toEqual(initialColors)
    await wrapper.setProps({ focused: true })
    await group.trigger('pointerenter')
    await group.trigger('pointerleave')
    expect(wrapper.findAllComponents(StructureBlock).map(block => block.props('color'))).not.toEqual(initialColors)
    await group.trigger('click')
    expect(wrapper.emitted('activate')).toEqual([[]])
    expect(wrapper.emitted('hover')).toEqual([[true], [false], [true], [false]])
    const invalidateCount = context.renderer.invalidate.mock.calls.length
    wrapper.unmount()
    await nextTick()
    expect(context.renderer.invalidate).toHaveBeenCalledTimes(invalidateCount)
  })
  it('uses a printed map texture and releases it on unmount', async () => {
    const wrapper = mount(SkillsMap, { props: { highlighted: false } })
    const material = wrapper.get('tresmeshstandardmaterial')
    const texture = (wrapper.vm.$ as unknown as { setupState: { texture: { image: HTMLCanvasElement; dispose: () => void } } }).setupState.texture
    expect(texture.image.width).toBe(384)
    expect(texture.image.height).toBe(448)
    const dispose = vi.spyOn(texture, 'dispose')
    expect(material.attributes('color')).toBe('#cccccc')
    await wrapper.setProps({ highlighted: true })
    expect(material.attributes('color')).toBe('#ffffff')
    wrapper.unmount()
    expect(dispose).toHaveBeenCalledOnce()
  })
  it('highlights the visible screen on enter, resets on leave and emits activation', async () => {
    const wrapper = mount(TerminalObject, { props: { focused: false } })
    const group = wrapper.get('tresgroup')
    expect(wrapper.getComponent(TerminalDetails).props('highlighted')).toBe(false)
    expect(wrapper.get('trespointlight').attributes('intensity')).toBe('8')
    await group.trigger('pointerenter')
    expect(wrapper.getComponent(TerminalDetails).props('highlighted')).toBe(true)
    expect(wrapper.get('trespointlight').attributes('intensity')).toBe('14')
    expect(context.renderer.invalidate).toHaveBeenCalled()
    await group.trigger('pointerleave')
    expect(wrapper.getComponent(TerminalDetails).props('highlighted')).toBe(false)
    await group.trigger('click')
    expect(wrapper.emitted('hover')).toEqual([[true], [false]])
    expect(wrapper.emitted('activate')).toHaveLength(1)
  })
  it('retains highlight while keyboard focus is active', async () => {
    const wrapper = mount(TerminalObject, { props: { focused: true } })
    await wrapper.get('tresgroup').trigger('pointerenter')
    await wrapper.get('tresgroup').trigger('pointerleave')
    expect(wrapper.getComponent(TerminalDetails).props('highlighted')).toBe(true)
    await wrapper.setProps({ focused: false })
    expect(wrapper.getComponent(TerminalDetails).props('highlighted')).toBe(false)
  })
  it('creates the screen and cables, tinting the visible screen for both states', async () => {
    const wrapper = mount(TerminalDetails, { props: { highlighted: false } })
    expect(wrapper.get('tresmeshbasicmaterial').attributes('color')).toBe('#999999')
    expect(wrapper.get('treslinesegments').attributes('visible')).toBe('false')
    await wrapper.setProps({ highlighted: true })
    expect(wrapper.get('tresmeshbasicmaterial').attributes('color')).toBe('#cccccc')
    expect(wrapper.get('treslinesegments').attributes('visible')).toBe('true')
    await wrapper.setProps({ highlighted: false, lit: true })
    expect(wrapper.get('tresmeshbasicmaterial').attributes('color')).toBe('#cccccc')
    expect(wrapper.get('treslinesegments').attributes('visible')).toBe('false')
    const outline = (wrapper.vm.$ as unknown as { setupState: { outline: { dispose: () => void } } }).setupState.outline
    const dispose = vi.spyOn(outline, 'dispose')
    wrapper.unmount()
    expect(dispose).toHaveBeenCalledOnce()
  })
  it('uses the default block material or the explicit color', async () => {
    const wrapper = mount(StructureBlock, { props: { position: [0, 0, 0], size: [1, 1, 1] } })
    expect(wrapper.get('tresmeshstandardmaterial').attributes('color')).toBe('#444444')
    await wrapper.setProps({ color: '#888888' })
    expect(wrapper.get('tresmeshstandardmaterial').attributes('color')).toBe('#888888')
  })
})

describe('static character and scene integration', () => {
  it.each([false, true])('keeps scalar shadow dimensions and bounds mobile DPR (compact %s)', async compact => {
    const wrapper = mount(WorkshopScene, { props: { section: 'overview', reducedMotion: true, terminalFocused: false, compact } })
    const light = wrapper.get('tresdirectionallight')
    expect(light.attributes('shadow-mapsize-width')).toBe(compact ? '1024' : '2048')
    expect(light.attributes('shadow-mapsize-height')).toBe(compact ? '1024' : '2048')
    expect(light.attributes('shadow-mapsize')).toBeUndefined()
    expect(wrapper.getComponent(TresCanvas).attributes('dpr')).toBe(compact ? '1,1' : '1,1.5')
    const fill = wrapper.find('trespointlight[name="mobile-uplink-fill"]')
    expect(wrapper.findComponent(WallSpeaker).exists()).toBe(!compact)
    expect(fill.exists()).toBe(compact)
    if (compact) {
      expect(fill.attributes('color')).toBe('#ffffff')
      expect(fill.attributes('cast-shadow')).toBeUndefined()
    }
    wrapper.getComponent(TresCanvas).vm.$emit('error', new Error('GPU unavailable'))
    expect(wrapper.emitted('unavailable')).toHaveLength(1)
  })
  it('shows exactly one pose, switches both ways and releases all poses', async () => {
    const build = vi.spyOn(characterModels, 'createCharacterModel')
    const wrapper = mount(CharacterSilhouette, { props: { section: 'overview' } })
    const groups = build.mock.results.map((result) => result.value.group as Group)
    expect(groups.map((group) => group.visible)).toEqual([true, false, false, false])
    expect(groups[0].position.toArray()).toEqual([9.5, -0.015, 1])
    expect(groups[2].position.z).toBeGreaterThan(0.4)
    expect(groups[3].position.z).toBeGreaterThan(3.5)
    groups[3].updateMatrixWorld(true)
    const letter = groups[3].getObjectByName('posted-letter')!
    expect(letter).toBeDefined()
    const slot = new Vector3(18.6 + Math.sin(0.35) * 0.445, 2.27, 3.5 + Math.cos(0.35) * 0.445)
    expect(letter.getWorldPosition(new Vector3()).distanceTo(slot)).toBeLessThan(0.25)
    const dispose = groups.flatMap((group) => group.children.map((child) => vi.spyOn((child as Mesh).geometry, 'dispose')))
    await wrapper.setProps({ section: 'projects' })
    expect(groups.map((group) => group.visible)).toEqual([false, true, false, false])
    await wrapper.setProps({ section: 'skills' })
    expect(groups.map(group => group.visible)).toEqual([false, false, true, false])
    await wrapper.setProps({ section: 'contact' })
    expect(groups.map(group => group.visible)).toEqual([false, false, false, true])
    await wrapper.setProps({ section: 'overview' })
    expect(groups.map((group) => group.visible)).toEqual([true, false, false, false])
    wrapper.unmount()
    dispose.forEach((spy) => expect(spy).toHaveBeenCalled())
  })
  it('forwards terminal events and releases the decorative scene on unmount', async () => {
    const wrapper = mount(WorkshopScene, { props: { section: 'overview', reducedMotion: true, terminalFocused: false } })
    const terminals = [wrapper.getComponent(TerminalObject), wrapper.getComponent(SkillsPanel), wrapper.getComponent(UplinkMailbox)]
    expect(wrapper.findAllComponents(TerminalObject)).toHaveLength(1)
    expect(terminals).toHaveLength(3)
    const speaker = wrapper.getComponent(WallSpeaker)
    wrapper.getComponent(SceneDiscoveries).vm.$emit('discover', 'cable')
    expect(wrapper.emitted('discover')).toEqual([['cable']])
    context.renderCallbacks.forEach(callback => callback())
    expect(wrapper.emitted('projectAnchor')).toBeDefined()
    speaker.vm.$emit('activate')
    speaker.vm.$emit('hover', true)
    wrapper.getComponent(CameraRig).vm.$emit('audioAnchor', [0.1, 0.3])
    expect(wrapper.emitted('audioAnchor')?.at(-1)).toEqual([[0.1, 0.3]])
    expect(wrapper.emitted('audio')).toHaveLength(1)
    expect(wrapper.emitted('audioHover')).toEqual([[true]])
    await wrapper.setProps({ view: 'projects' })
    expect(wrapper.getComponent(TerminalObject).props('active')).toBe(true)
    expect(wrapper.getComponent(CameraRig).props('section')).toBe('projects')
    expect(wrapper.getComponent(CharacterSilhouette).props('section')).toBe('overview')
    await wrapper.setProps({ view: undefined })
    await wrapper.setProps({ focusedSection: 'skills' })
    expect(terminals[1].props().focused).toBe(true)
    await wrapper.setProps({ terminalFocused: true, focusedSection: null })
    expect(terminals[0].props().focused).toBe(true)
    for (const item of terminals) await item.get('tresgroup').trigger('click')
    expect(wrapper.emitted('activate')).toEqual([['projects'], ['skills'], ['contact']])
    const terminal = terminals[0]
    await terminal.get('tresgroup').trigger('click')
    await terminal.get('tresgroup').trigger('pointerenter')
    expect(wrapper.emitted('activate')).toHaveLength(4)
    expect(wrapper.emitted('hover')?.at(-1)).toEqual([true])
    wrapper.unmount()
  })
})
