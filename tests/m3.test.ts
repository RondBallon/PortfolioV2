import { describe, expect, it } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent } from 'vue'
import App from '../src/App.vue'
import ContentPanel from '../src/components/ui/ContentPanel.vue'
import TerminalResponse from '../src/components/terminal/TerminalResponse.vue'
import { portfolio } from '../src/data/portfolio'

describe('M3 terminal sections', () => {
  it.each(['skills', 'contact'] as const)('opens %s from HTML without WebGL and restores focus', async (section) => {
    const wrapper = mount(App, { attachTo: document.body, global: { stubs: { WorkshopScene: defineComponent({ template: '<div />' }) } } })
    await flushPromises()
    const button = wrapper.get('#nav-' + section)
    await button.trigger('focus')
    await button.trigger('blur')
    await button.trigger('click')
    expect(wrapper.get('dialog').element.open).toBe(true)
    expect(wrapper.get('#terminal-output-title').text()).toContain(section === 'skills' ? 'Compétences' : 'Contact')
    await wrapper.get('#terminal-command').setValue('projects')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.get('#terminal-output-title').text()).toBe('Répertoire des projets')
    await wrapper.get('.panel-close').trigger('click')
    expect(document.activeElement).toBe(button.element)
  })
  it.each(['skills', 'contact'] as const)('starts a fresh %s session with matching identity', async (section) => {
    const wrapper = mount(ContentPanel, { props: { open: true, section }, attachTo: document.body })
    expect(wrapper.findAll('.terminal-response')).toHaveLength(1)
    await wrapper.get('#terminal-command').setValue('session')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.findAll('.session-details').at(-1)!.text()).toContain(section === 'skills' ? '02 / SKILLS' : '03 / UPLINK')
    await wrapper.setProps({ open: false })
    await wrapper.setProps({ open: true })
    expect(wrapper.findAll('.terminal-response')).toHaveLength(1)
  })
  it('shows incomplete contact without broken links and renders provided values', () => {
    const props = { entry: { id: 0, command: 'contact', kind: 'contact' as const }, headingId: 'contact-heading' }
    const empty = mount(TerminalResponse, { props })
    expect(empty.findAll('a')).toHaveLength(0)
    expect(empty.text()).toContain('À renseigner')
    try {
      portfolio.email = 'demo@example.test'
      portfolio.github = 'https://github.com/example'
      portfolio.availability = 'À confirmer'
      const populated = mount(TerminalResponse, { props })
      expect(populated.findAll('a')[0].attributes('href')).toBe('mailto:demo@example.test')
      expect(populated.findAll('a')[1].attributes('rel')).toBe('noopener noreferrer')
      expect(populated.text()).toContain('À confirmer')
    } finally {
      portfolio.email = portfolio.github = portfolio.availability = null
    }
  })
})
