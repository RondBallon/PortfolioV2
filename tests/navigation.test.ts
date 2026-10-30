import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { usePortfolioNavigation } from '../src/composables/usePortfolioNavigation'

function navigation() {
  let state!: ReturnType<typeof usePortfolioNavigation>
  const wrapper = mount(defineComponent({ setup() { state = usePortfolioNavigation(); return () => null } }))
  return { state, wrapper }
}
function button(id = '') {
  const element = document.createElement('button')
  element.id = id
  document.body.append(element)
  return element
}

describe('portfolio navigation', () => {
  it('clears scene feedback and ignores focus events while restoring the opener', async () => {
    const opener = button('terminal-projects')
    const { state } = navigation()
    opener.addEventListener('focus', () => state.focusSection('projects'))
    state.focusSection('projects')
    expect(state.terminalFocused.value).toBe(true)
    state.openProjects(opener)
    expect(state.focusedSection.value).toBe(null)
    await state.closeProjects()
    expect(document.activeElement).toBe(opener)
    expect(state.focusedSection.value).toBe(null)
    expect(state.terminalFocused.value).toBe(false)
    state.focusSection('skills')
    expect(state.focusedSection.value).toBe('skills')
  })
  it('starts in overview with no highlight or reduced motion', () => {
    const { state } = navigation()
    expect(state.activeSection.value).toBe('overview')
    expect(state.terminalFocused.value).toBe(false)
    expect(state.reducedMotion.value).toBe(false)
  })
  it('opens projects and restores the explicit opener without scrolling', async () => {
    const opener = button()
    const focus = vi.spyOn(opener, 'focus')
    const { state } = navigation()
    state.openProjects(opener)
    expect(state.activeSection.value).toBe('projects')
    await state.closeProjects()
    expect(state.activeSection.value).toBe('overview')
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
  })
  it('does not replace the opener on duplicate open', async () => {
    const first = button()
    const second = button()
    const { state } = navigation()
    state.openProjects(first)
    state.openProjects(second)
    await state.closeProjects()
    expect(document.activeElement).toBe(first)
  })
  it('restores the HTML terminal button after a mesh activation', async () => {
    const fallback = button('terminal-projects')
    const { state } = navigation()
    state.openProjects()
    await state.closeProjects()
    expect(document.activeElement).toBe(fallback)
  })
  it('handles a missing fallback, missing opener and repeated close', async () => {
    const { state } = navigation()
    await state.closeProjects()
    state.openProjects()
    await state.closeProjects()
    await state.closeProjects()
    expect(state.activeSection.value).toBe('overview')
  })
  it('does not focus a removed trigger', async () => {
    const opener = button()
    const focus = vi.spyOn(opener, 'focus')
    const { state } = navigation()
    state.openProjects(opener)
    opener.remove()
    await state.closeProjects()
    expect(focus).not.toHaveBeenCalled()
  })
  it('uses the latest opener on a fresh session', async () => {
    const { state } = navigation()
    state.openProjects(button())
    await state.closeProjects()
    const latest = button()
    state.openProjects(latest)
    await state.closeProjects()
    expect(document.activeElement).toBe(latest)
  })
  it('does not steal focus when projects reopen before an earlier close settles', async () => {
    const opener = button()
    const { state } = navigation()
    state.openProjects(opener)
    const closing = state.closeProjects()
    state.openProjects(opener)
    const focus = vi.spyOn(opener, 'focus')
    await closing
    expect(state.activeSection.value).toBe('projects')
    expect(focus).not.toHaveBeenCalled()
    await state.closeProjects()
    expect(focus).toHaveBeenCalled()
  })
  it.each([true, false])('reads and tracks reduced motion from %s, then removes its listener', (initial) => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    Object.defineProperty(media, 'matches', { value: initial, writable: true })
    const add = vi.spyOn(media, 'addEventListener')
    const remove = vi.spyOn(media, 'removeEventListener')
    const { state, wrapper } = navigation()
    expect(state.reducedMotion.value).toBe(initial)
    Object.assign(media, { matches: !initial })
    media.dispatchEvent(new Event('change'))
    expect(state.reducedMotion.value).toBe(!initial)
    wrapper.unmount()
    expect(remove).toHaveBeenCalledWith('change', add.mock.calls[0][1])
  })
})
