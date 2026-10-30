import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import SceneViewport from '../src/components/scene/SceneViewport.vue'
import { emailHref, githubHref } from '../src/data/portfolioLinks'
import { useModalDialog } from '../src/composables/useModalDialog'

vi.mock('../src/components/scene/WorkshopScene.vue', async () => {
  const { defineComponent, h } = await import('vue')
  return { __esModule: true, default: defineComponent({ render: () => h('canvas') }) }
})

describe('configured contact links', () => {
  it.each([null, '', ' ', 'a@b', 'a b@example.test', 'a@example.test?subject=x', 'a%0d@example.test', '<a>@example.test', 'a@example.test#x'])('rejects invalid email %s', value => {
    expect(emailHref(value)).toBeNull()
  })
  it('accepts a trimmed email without allowing header injection', () => {
    expect(emailHref(' demo+portfolio@example.test ')).toBe('mailto:demo+portfolio@example.test')
  })
  it.each([null, '', 'github.com/demo', 'javascript:alert(1)', 'http://github.com/demo', 'https://github.com.evil.test/demo', 'https://evil.test/github.com', 'https://user:pass@github.com/demo'])('rejects unsafe GitHub URL %s', value => {
    expect(githubHref(value)).toBeNull()
  })
  it.each(['https://github.com/demo', 'https://www.github.com/demo'])('accepts HTTPS GitHub links %s', value => {
    expect(githubHref(value)).toBe(value)
  })
})

const sceneStub = defineComponent({
  props: ['section', 'reducedMotion', 'terminalFocused', 'focusedSection', 'compact'],
  emits: ['activate', 'hover', 'unavailable', 'audio', 'audioHover', 'audioAnchor', 'projectAnchor', 'discover'], render: () => h('canvas'),
})
const sceneProps = { section: 'overview' as const, reducedMotion: false, terminalFocused: false, focusedSection: null }
describe('scene isolation and fallback', () => {
  it('loads the 3D module asynchronously', async () => {
    const wrapper = mount(SceneViewport, { props: sceneProps })
    await flushPromises()
    await vi.waitFor(() => expect(wrapper.find('canvas').exists()).toBe(true))
  })
  it('forwards scene interactions and reacts to compact mode independently of motion', async () => {
    const media = window.matchMedia('(max-width: 700px)')
    const remove = vi.spyOn(media, 'removeEventListener')
    const wrapper = mount(SceneViewport, { props: sceneProps, global: { stubs: { WorkshopScene: sceneStub } } })
    const scene = wrapper.getComponent(sceneStub)
    expect(scene.props('compact')).toBe(false)
    scene.vm.$emit('activate', 'skills')
    scene.vm.$emit('hover', true)
    scene.vm.$emit('audio')
    scene.vm.$emit('discover', 'cable')
    expect(wrapper.emitted('discover')).toEqual([['cable']])
    scene.vm.$emit('audioHover', true)
    scene.vm.$emit('audioAnchor', [0.1, 0.3])
    scene.vm.$emit('projectAnchor', [0.2, 0.5])
    expect(wrapper.emitted('projectAnchor')).toEqual([[[0.2, 0.5]]])
    expect(wrapper.emitted('audioAnchor')).toEqual([[[0.1, 0.3]]])
    expect(wrapper.emitted('audio')).toHaveLength(1)
    expect(wrapper.emitted('audioHover')).toEqual([[true]])
    expect(wrapper.emitted('activate')).toEqual([['skills']])
    expect(wrapper.emitted('hover')).toEqual([[true]])
    Object.assign(media, { matches: true })
    media.dispatchEvent(new Event('change'))
    await nextTick()
    expect(scene.props('compact')).toBe(true)
    expect(scene.props('reducedMotion')).toBe(false)
    wrapper.unmount()
    expect(remove).toHaveBeenCalledOnce()
  })
  it('handles context loss once, clears feedback and removes the scene', async () => {
    const wrapper = mount(SceneViewport, { props: sceneProps, global: { stubs: { WorkshopScene: sceneStub } } })
    const event = new Event('webglcontextlost', { cancelable: true })
    wrapper.get('canvas').element.dispatchEvent(event)
    wrapper.element.dispatchEvent(new Event('webglcontextlost'))
    await nextTick()
    expect(event.defaultPrevented).toBe(true)
    expect(wrapper.find('canvas').exists()).toBe(false)
    expect(wrapper.emitted('unavailable')).toHaveLength(1)
    expect(wrapper.emitted('hover')).toEqual([[false]])
  })
  it('handles renderer initialization failure', async () => {
    const wrapper = mount(SceneViewport, { props: sceneProps, global: { stubs: { WorkshopScene: sceneStub } } })
    wrapper.getComponent(sceneStub).vm.$emit('unavailable')
    await nextTick()
    expect(wrapper.find('canvas').exists()).toBe(false)
    expect(wrapper.emitted('unavailable')).toHaveLength(1)
  })
  it('isolates exceptions thrown by a scene child', async () => {
    const BrokenScene = defineComponent({ setup() { throw new Error('GPU unavailable') }, render: () => null })
    const wrapper = mount(SceneViewport, { props: sceneProps, global: { stubs: { WorkshopScene: BrokenScene } } })
    await nextTick()
    expect(wrapper.emitted('unavailable')).toHaveLength(1)
  })
})

describe('focus trap excludes invisible console controls', () => {
  it('wraps around visible controls, skipping hidden, inert and negative tabindex', async () => {
    const wrapper = mount(defineComponent({ setup() { return useModalDialog(() => true) }, template: `<dialog ref="dialog" @keydown.tab="containFocus">
      <button id="first">First</button><div style="display:none"><button>Hidden console</button></div>
      <button tabindex="-1">Skipped</button><button hidden>Hidden</button><div inert><button>Inert</button></div>
      <input type="hidden"><button style="visibility:hidden">Invisible</button><button id="last">Last</button>
    </dialog>` }), { attachTo: document.body })
    await nextTick()
    wrapper.get<HTMLButtonElement>('#first').element.focus()
    await wrapper.get('#first').trigger('keydown', { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(wrapper.get('#last').element)
    await wrapper.get('#last').trigger('keydown', { key: 'Tab' })
    expect(document.activeElement).toBe(wrapper.get('#first').element)
  })
})
