import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick, defineComponent, h } from 'vue'
import App from '../src/App.vue'

const mock = { fail: false }
const sceneStub = defineComponent({
  name: 'MockWorkshopScene',
  props: ['section', 'view', 'compact', 'reducedMotion', 'terminalFocused', 'focusedSection'],
  emits: ['activate', 'hover'],
  setup() {
    if (mock.fail) throw new Error('Simulated WebGL failure')
    return () => h('div', { 'data-test': 'scene' })
  },
})
function mountApp() {
  return mount(App, { attachTo: document.body, global: { stubs: { WorkshopScene: sceneStub } } })
}
beforeEach(() => { mock.fail = false })

describe('portfolio integration without WebGL', () => {
  it('explores all mobile locations before explicitly consulting and restores the consult control', async () => {
    Object.assign(window.matchMedia('(max-width: 700px)'), { matches: true })
    const wrapper = mountApp()
    await flushPromises()
    const scene = wrapper.getComponent({ name: 'MockWorkshopScene' })
    expect(scene.props('view')).toBe('overview')
    expect(wrapper.get('.scene-callouts').isVisible()).toBe(false)
    expect(wrapper.find('#mobile-consult').exists()).toBe(false)
    for (const section of ['projects', 'skills', 'contact']) {
      await wrapper.get('#mobile-' + section).trigger('click')
      expect(wrapper.get('dialog').element.open).toBe(false)
      expect(scene.props('view')).toBe(section)
      expect(scene.props('section')).toBe('overview')
      expect(wrapper.get('#mobile-' + section).attributes('aria-pressed')).toBe('true')
    }
    await wrapper.get('#mobile-consult').trigger('click')
    expect(wrapper.get('dialog').element.open).toBe(true)
    expect(wrapper.get('#projects-title').text()).toContain('UPLINK')
    expect(wrapper.get('.mobile-explorer').isVisible()).toBe(false)
    await wrapper.get('.panel-close').trigger('click')
    await nextTick()
    expect(document.activeElement?.id).toBe('mobile-consult')
    expect(scene.props('view')).toBe('contact')
    await wrapper.get('.mobile-explorer__heading button').trigger('click')
    expect(scene.props('view')).toBe('overview')
    expect(wrapper.find('#mobile-consult').exists()).toBe(false)
    scene.vm.$emit('activate', 'projects')
    await nextTick()
    expect(scene.props('view')).toBe('projects')
    expect(wrapper.get('dialog').element.open).toBe(false)
  })
  it('discards the mobile preview and restores a visible menu trigger when resized with content open', async () => {
    const media = window.matchMedia('(max-width: 700px)')
    Object.assign(media, { matches: true })
    const wrapper = mountApp()
    await flushPromises()
    await wrapper.get('#mobile-projects').trigger('click')
    await wrapper.get('#mobile-consult').trigger('click')
    Object.assign(media, { matches: false })
    media.dispatchEvent(new Event('change'))
    await nextTick()
    expect(wrapper.find('.mobile-explorer').exists()).toBe(false)
    await wrapper.get('.panel-close').trigger('click')
    await nextTick()
    expect(document.activeElement?.id).toBe('nav-projects')
    expect(wrapper.getComponent({ name: 'MockWorkshopScene' }).props('view')).toBe('overview')
  })
  it('retains direct mobile content access when the scene is unavailable', async () => {
    Object.assign(window.matchMedia('(max-width: 700px)'), { matches: true })
    mock.fail = true
    const wrapper = mountApp()
    await flushPromises()
    expect(wrapper.find('.mobile-explorer').exists()).toBe(false)
    expect(wrapper.get('.scene-callouts').isVisible()).toBe(true)
    // Une activation déjà en attente lors de la perte du contexte doit toujours ouvrir le contenu.
    wrapper.getComponent({ name: 'SceneViewport' }).vm.$emit('activate', 'skills')
    await nextTick()
    expect(wrapper.get('dialog').element.open).toBe(true)
    await wrapper.get('.panel-close').trigger('click')
    await wrapper.get('#terminal-contact').trigger('click')
    expect(wrapper.get('dialog').element.open).toBe(true)
  })
  it.each(['skills', 'contact'])('opens %s from a scene event and returns focus to its menu', async (section) => {
    const wrapper = mountApp()
    await flushPromises()
    wrapper.getComponent({ name: 'MockWorkshopScene' }).vm.$emit('activate', section)
    await nextTick()
    expect(wrapper.get('dialog').element.open).toBe(true)
    await wrapper.get('.panel-close').trigger('click')
    await nextTick()
    expect(document.activeElement?.id).toBe('nav-' + section)
  })
  it.each(['.skip-link', '#nav-projects', '#terminal-projects', '#terminal-skills', '#terminal-contact'])('opens from %s and restores its focus after close', async (selector) => {
    const wrapper = mountApp()
    await flushPromises()
    const trigger = wrapper.get(selector)
    expect(wrapper.get('.scene-callouts').isVisible()).toBe(true)
    await trigger.trigger('click')
    expect(wrapper.get('dialog').element.open).toBe(true)
    expect(wrapper.get('.scene-callouts').isVisible()).toBe(false)
    await wrapper.get('.panel-close').trigger('click')
    await nextTick()
    expect(wrapper.get('dialog').element.open).toBe(false)
    expect(wrapper.get('.scene-callouts').isVisible()).toBe(true)
    expect(document.activeElement).toBe(trigger.element)
    expect(wrapper.getComponent({ name: 'MockWorkshopScene' }).props('terminalFocused')).toBe(false)
    expect(wrapper.getComponent({ name: 'MockWorkshopScene' }).props('focusedSection')).toBe(null)
    expect(wrapper.find('footer, #content').exists()).toBe(false)
  })
  it('opens from the scene and restores the HTML fallback trigger', async () => {
    const wrapper = mountApp()
    await flushPromises()
    wrapper.getComponent({ name: 'MockWorkshopScene' }).vm.$emit('activate')
    await nextTick()
    expect(wrapper.get('dialog').element.open).toBe(true)
    await wrapper.get('.panel-close').trigger('click')
    await nextTick()
    expect(document.activeElement?.id).toBe('terminal-projects')
  })
  it('connects scene hover and HTML focus to the terminal feedback', async () => {
    const wrapper = mountApp()
    await flushPromises()
    const scene = wrapper.getComponent({ name: 'MockWorkshopScene' })
    scene.vm.$emit('hover', true)
    await nextTick()
    expect(wrapper.get('.scene').classes()).toContain('terminal-hovered')
    scene.vm.$emit('hover', false)
    await nextTick()
    expect(wrapper.get('.scene').classes()).not.toContain('terminal-hovered')
    for (const selector of ['#nav-projects', '#terminal-projects']) {
      await wrapper.get(selector).trigger('focus')
      expect(scene.props('terminalFocused')).toBe(true)
      await wrapper.get(selector).trigger('blur')
      expect(scene.props('terminalFocused')).toBe(false)
    }
    for (const section of ['skills', 'contact']) {
      await wrapper.get('#terminal-' + section).trigger('focus')
      expect(scene.props('focusedSection')).toBe(section)
      expect(scene.props('terminalFocused')).toBe(false)
      await wrapper.get('#terminal-' + section).trigger('blur')
      expect(scene.props('focusedSection')).toBe(null)
    }
  })
  it('keeps the portfolio available after a scene failure', async () => {
    mock.fail = true
    const wrapper = mountApp()
    await flushPromises()
    expect(wrapper.get('[role="status"]').text()).toContain('indisponible')
    expect(wrapper.find('[data-test="scene"]').exists()).toBe(false)
    await wrapper.get('#nav-projects').trigger('click')
    expect(wrapper.get('dialog').element.open).toBe(true)
    expect(wrapper.get('#terminal-output-title').text()).toBe('Répertoire des projets')
  })
  it('closes via typed exit and starts a fresh history on reopen', async () => {
    const wrapper = mountApp()
    await flushPromises()
    await wrapper.get('#nav-projects').trigger('click')
    await wrapper.get('#terminal-command').setValue('help')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.findAll('.terminal-response')).toHaveLength(2)
    await wrapper.get('#terminal-command').setValue('exit')
    await wrapper.get('form').trigger('submit')
    await nextTick()
    expect(wrapper.get('dialog').element.open).toBe(false)
    expect(document.activeElement?.id).toBe('nav-projects')
    await wrapper.get('#nav-projects').trigger('click')
    expect(wrapper.findAll('.terminal-response')).toHaveLength(1)
    expect(wrapper.get<HTMLInputElement>('#terminal-command').element.value).toBe('')
  })
})
