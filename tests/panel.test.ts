import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, defineComponent } from 'vue'
import ContentPanel from '../src/components/ui/ContentPanel.vue'
import TerminalScreen from '../src/components/terminal/TerminalScreen.vue'
import PortfolioNav from '../src/components/ui/PortfolioNav.vue'
import { useModalDialog } from '../src/composables/useModalDialog'

async function panel(open = true) {
  const wrapper = mount(ContentPanel, { props: { open }, attachTo: document.body })
  await nextTick()
  return wrapper
}

describe('native terminal dialog', () => {
  it('does not open or lock scrolling while initially closed', async () => {
    const wrapper = await panel(false)
    expect(wrapper.get('dialog').element.open).toBe(false)
    expect(document.body.style.overflow).toBe('')
    expect(wrapper.findComponent(TerminalScreen).exists()).toBe(false)
  })
  it('opens when mounted open, labels the dialog and focuses close', async () => {
    const wrapper = await panel()
    expect(wrapper.get('dialog').element.open).toBe(true)
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.activeElement).toBe(wrapper.get('.panel-close').element)
    for (const attribute of ['aria-labelledby', 'aria-describedby']) {
      expect(document.getElementById(wrapper.get('dialog').attributes(attribute)!)).not.toBeNull()
    }
  })
  it('opens and closes with props, restoring previous body overflow', async () => {
    document.body.style.overflow = 'scroll'
    const wrapper = await panel(false)
    await wrapper.setProps({ open: true })
    expect(wrapper.get('dialog').element.open).toBe(true)
    await wrapper.setProps({ open: false })
    expect(wrapper.get('dialog').element.open).toBe(false)
    expect(document.body.style.overflow).toBe('scroll')
    expect(wrapper.emitted('close')).toBeUndefined()
  })
  it('releases scrolling when unmounted open', async () => {
    document.body.style.overflow = 'auto'
    const wrapper = await panel()
    wrapper.unmount()
    expect(document.body.style.overflow).toBe('auto')
  })
  it('leaves scrolling untouched when unmounted closed', async () => {
    document.body.style.overflow = 'scroll'
    const wrapper = await panel(false)
    wrapper.unmount()
    expect(document.body.style.overflow).toBe('scroll')
  })
  it('requests close from the visible button', async () => {
    const wrapper = await panel()
    await wrapper.get('.panel-close').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
  it('prevents native Escape cancellation and requests state-driven close', async () => {
    const wrapper = await panel()
    const cancel = new Event('cancel', { cancelable: true })
    wrapper.get('dialog').element.dispatchEvent(cancel)
    expect(cancel.defaultPrevented).toBe(true)
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
  it('synchronizes an external native close', async () => {
    const wrapper = await panel()
    wrapper.get('dialog').element.close()
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
  it('wraps forward Tab at the last control', async () => {
    const wrapper = await panel()
    const buttons = wrapper.findAll('button')
    buttons.at(-1)!.element.focus()
    await buttons.at(-1)!.trigger('keydown', { key: 'Tab' })
    expect(document.activeElement).toBe(buttons[0].element)
  })
  it('wraps Shift+Tab at the first control', async () => {
    const wrapper = await panel()
    const buttons = wrapper.findAll('button')
    buttons[0].element.focus()
    await buttons[0].trigger('keydown', { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(buttons.at(-1)!.element)
  })
  it('does not suppress Tab inside the control sequence', async () => {
    const wrapper = await panel()
    const middle = wrapper.findAll('button')[1].element
    middle.focus()
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    middle.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })
  it('resets the terminal view on reopen and survives quick toggles', async () => {
    const wrapper = await panel()
    await wrapper.getComponent(TerminalScreen).findAll('.terminal-shortcuts button')[2].trigger('click')
    await wrapper.setProps({ open: false })
    await wrapper.setProps({ open: true })
    expect(wrapper.get('#terminal-output-title').text()).toBe('Répertoire des projets')
    await wrapper.setProps({ open: false })
    expect(document.body.style.overflow).toBe('')
  })
  it('handles a dialog with no focusable content', async () => {
    let contain!: (event: KeyboardEvent) => void
    const wrapper = mount(defineComponent({ setup() {
      const state = useModalDialog(() => false)
      contain = state.containFocus
      return state
    }, template: '<dialog ref="dialog"></dialog>' }))
    await nextTick()
    expect(() => contain(new KeyboardEvent('keydown', { key: 'Tab' }))).not.toThrow()
    wrapper.unmount()
  })
})

describe('terminal content and navigation', () => {
  it('emits menu activation and focus/blur while marking unimplemented destinations', async () => {
    const wrapper = mount(PortfolioNav)
    await wrapper.get('button').trigger('focus')
    await wrapper.get('button').trigger('blur')
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('highlight')).toEqual([[true], [false]])
    expect(wrapper.emitted('projects')).toHaveLength(1)
    expect(wrapper.findAll('button')).toHaveLength(3)
    for (const section of ['skills', 'contact']) {
      await wrapper.get('#nav-' + section).trigger('focus')
      await wrapper.get('#nav-' + section).trigger('blur')
      await wrapper.get('#nav-' + section).trigger('click')
    }
    expect(wrapper.emitted('activate')?.map(event => event[0])).toEqual(['skills', 'contact'])
    expect(wrapper.emitted('focusTerminal')).toEqual([['skills'], [null], ['contact'], [null]])
    expect(wrapper.findAll('a')).toHaveLength(0)
  })
})
