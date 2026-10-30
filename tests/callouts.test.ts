import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SceneCallouts from '../src/components/ui/SceneCallouts.vue'

describe('scene callouts', () => {
  it('shows only the three numbered titles without subtitles', () => {
    const wrapper = mount(SceneCallouts)
    expect(wrapper.findAll('button')).toHaveLength(3)
    expect(wrapper.get('#terminal-projects').text()).toBe('01 // PROJECTS')
    expect(wrapper.get('#terminal-skills').text()).toBe('02 // SKILLS')
    expect(wrapper.get('#terminal-contact').text()).toBe('03 // CONTACT')
    expect(wrapper.findAll('span')).toHaveLength(0)
  })
  it.each(['projects', 'skills', 'contact'])('forwards %s activation and keyboard highlight', async (section) => {
    const wrapper = mount(SceneCallouts)
    const button = wrapper.get('#terminal-' + section)
    expect(button.attributes('aria-haspopup')).toBe('dialog')
    await button.trigger('focus')
    await button.trigger('click')
    await button.trigger('blur')
    expect(wrapper.emitted('highlight')).toEqual([[section], [null]])
    expect(wrapper.emitted('activate')?.[0][0]).toBe(section)
    expect(wrapper.emitted('activate')?.[0][1]).toBeInstanceOf(MouseEvent)
  })
})
