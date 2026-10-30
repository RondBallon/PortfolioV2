import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { parseTerminalCommand, COMMAND_LIMIT, HISTORY_LIMIT, TERMINAL_COMMANDS } from '../src/components/terminal/terminalCommands'
import { useTerminal } from '../src/composables/useTerminal'
import TerminalScreen from '../src/components/terminal/TerminalScreen.vue'

describe('local command whitelist', () => {
  it.each(['project 01', ' PROJECT  01 ', 'project\t01'])('opens a known project with %j', (raw) => {
    expect(parseTerminalCommand(raw)).toEqual({ kind: 'project', projectId: '01' })
  })
  it.each(['project 99', 'project __proto__', 'project ../01'])('rejects an unknown project with %j', (raw) => {
    expect(parseTerminalCommand(raw)).toMatchObject({ kind: 'error', message: expect.stringContaining('introuvable') })
  })
  it.each(TERMINAL_COMMANDS.map((command) => command.name))('accepts %s with case and surrounding whitespace', (name) => {
    expect(parseTerminalCommand(` \t${name.toUpperCase()}\n `)).toEqual({ kind: name })
  })
  it.each(['', ' ', '\t\n', ' '.repeat(500)])('ignores blank input %j', (raw) => {
    expect(parseTerminalCommand(raw).kind).toBe('empty')
  })
  it.each(['unknown', 'projects extra', 'help;exit', 'HELP && exit', '__proto__', 'constructor', 'alert(1)', '<img src=x onerror=alert(1)>', '$(whoami)', 'pro jects', 'éxit'])('rejects %j as plain text', (raw) => {
    expect(parseTerminalCommand(raw).kind).toBe('error')
  })
  it('rejects overlong input and accepts a command at the length boundary', () => {
    expect(parseTerminalCommand('x'.repeat(COMMAND_LIMIT + 1))).toMatchObject({ kind: 'error', message: expect.stringContaining('trop longue') })
    expect(parseTerminalCommand('help'.padEnd(COMMAND_LIMIT))).toEqual({ kind: 'help' })
  })
})

describe('terminal session state', () => {
  it('keeps invariants through 2000 mixed commands and tab operations', () => {
    const close = vi.fn()
    const state = useTerminal(close)
    const commands = ['help', 'project 01', 'skills', 'project 02', 'contact', 'clear', 'project 99', '<script>alert(1)</script>', 'session', 'projects']
    let previousId = 0
    for (let i = 0; i < 2000; i++) {
      state.execute(commands[i % commands.length])
      if (i % 7 === 0) state.closeTab('01')
      if (i % 11 === 0) state.selectTab('02')
      expect(state.entries.value.length).toBeLessThanOrEqual(HISTORY_LIMIT)
      expect(new Set(state.entries.value.map(entry => entry.id)).size).toBe(state.entries.value.length)
      expect(new Set(state.projectTabs.value).size).toBe(state.projectTabs.value.length)
      expect(state.projectTabs.value.length).toBeLessThanOrEqual(2)
      expect(state.activeTab.value === 'console' || state.projectTabs.value.includes(state.activeTab.value)).toBe(true)
      const latest = state.entries.value.at(-1)?.id
      if (latest !== undefined) { expect(latest).toBeGreaterThanOrEqual(previousId); previousId = latest }
    }
    expect(close).not.toHaveBeenCalled()
  })
  it('opens distinct tabs, reuses an existing tab and validates selection', () => {
    const state = useTerminal(vi.fn())
    state.execute('project 01')
    state.execute('project 02')
    state.execute('project 01')
    expect(state.projectTabs.value).toEqual(['01', '02'])
    expect(state.activeProject.value?.id).toBe('01')
    state.selectTab('99')
    expect(state.activeTab.value).toBe('01')
    state.selectTab('02')
    expect(state.activeTab.value).toBe('02')
    state.closeTab('01')
    expect(state.activeTab.value).toBe('02')
    state.closeTab('99')
    state.closeTab('02')
    expect(state.activeTab.value).toBe('console')
    expect(state.activeProject.value).toBeUndefined()
  })
  it('preserves tabs through clear, selects the console for output and starts fresh sessions', () => {
    const state = useTerminal(vi.fn())
    state.execute('project 01')
    state.selectTab('console')
    state.selectTab('01')
    state.execute('clear')
    expect(state.activeTab.value).toBe('console')
    expect(state.projectTabs.value).toEqual(['01'])
    state.execute('project 99')
    expect(state.entries.value.at(-1)?.kind).toBe('error')
    expect(useTerminal(vi.fn()).projectTabs.value).toEqual([])
  })
  it('starts with projects and an empty draft', () => {
    const state = useTerminal(vi.fn())
    expect(state.entries.value).toMatchObject([{ command: 'projects', kind: 'projects' }])
    expect(state.currentView.value).toBe('projects')
    expect(state.draft.value).toBe('')
  })
  it('executes the draft, preserves previous outputs and resets input', () => {
    const state = useTerminal(vi.fn())
    state.draft.value = ' SeSSion '
    state.execute()
    expect(state.entries.value).toHaveLength(2)
    expect(state.entries.value[1]).toMatchObject({ command: 'SeSSion', kind: 'session' })
    expect(state.draft.value).toBe('')
    expect(state.announcement.value).toContain('session')
  })
  it('ignores empty submissions without erasing history', () => {
    const state = useTerminal(vi.fn())
    state.draft.value = '   '
    state.execute()
    expect(state.entries.value).toHaveLength(1)
    expect(state.draft.value).toBe('')
  })
  it('clears all outputs and allows commands afterwards with unique IDs', () => {
    const state = useTerminal(vi.fn())
    state.execute('session')
    const oldId = state.entries.value.at(-1)!.id
    state.execute('clear')
    expect(state.entries.value).toEqual([])
    expect(state.currentView.value).toBeUndefined()
    expect(state.announcement.value).toContain('effacée')
    state.execute('help')
    expect(state.entries.value[0].id).toBeGreaterThan(oldId)
  })
  it('closes once per exit without adding output', () => {
    const close = vi.fn()
    const state = useTerminal(close)
    state.execute('EXIT')
    expect(close).toHaveBeenCalledTimes(1)
    expect(state.entries.value).toHaveLength(1)
  })
  it('records errors and caps echoed input and output history', () => {
    const state = useTerminal(vi.fn())
    state.execute('x'.repeat(500))
    expect(state.entries.value.at(-1)!.command).toHaveLength(COMMAND_LIMIT)
    expect(state.announcement.value).toContain('trop longue')
    for (let index = 0; index < HISTORY_LIMIT + 4; index++) state.execute('session')
    expect(state.entries.value).toHaveLength(HISTORY_LIMIT)
    expect(new Set(state.entries.value.map((entry) => entry.id)).size).toBe(HISTORY_LIMIT)
  })
  it('does not share draft or history between sessions', () => {
    const first = useTerminal(vi.fn())
    first.execute('clear')
    first.draft.value = 'help'
    const second = useTerminal(vi.fn())
    expect(second.entries.value).toHaveLength(1)
    expect(second.draft.value).toBe('')
  })
})

describe('terminal interface', () => {
  it('opens a compact directory item in an internal tab and restores focus when closed', async () => {
    const wrapper = mount(TerminalScreen, { attachTo: document.body })
    expect(wrapper.findAll('article, .terminal-project dl')).toHaveLength(0)
    expect(wrapper.text()).not.toContain('Projet à renseigner')
    await wrapper.get('.project-directory button').trigger('click')
    await flushPromises()
    expect(wrapper.get('#project-page-title').text()).toBe('Emplacement 01')
    expect(document.activeElement).toBe(wrapper.get('.project-tab button').element)
    expect(wrapper.get('.terminal-output').isVisible()).toBe(false)
    await wrapper.get('.terminal-project-page button').trigger('click')
    expect(wrapper.get('.terminal-output').isVisible()).toBe(true)
    await wrapper.get('.project-tab button').trigger('click')
    expect(wrapper.find('.terminal-project-page').exists()).toBe(true)
    await wrapper.get('.terminal-tabs > button').trigger('click')
    expect(wrapper.get('.terminal-output').isVisible()).toBe(true)
    await wrapper.get('.project-directory button').trigger('click')
    expect(wrapper.findAll('.project-tab')).toHaveLength(1)
    await wrapper.get('.project-tab button[aria-label]').trigger('click')
    await flushPromises()
    expect(wrapper.find('.terminal-project-page').exists()).toBe(false)
    expect(document.activeElement).toBe(wrapper.get('.terminal-tabs > button').element)
  })
  it('shows demo entries and a labeled command input with a size limit', () => {
    const wrapper = mount(TerminalScreen)
    expect(wrapper.findAll('.project-directory li')).toHaveLength(2)
    expect(wrapper.text()).toContain('Mode démonstration')
    expect(wrapper.findAll('a')).toHaveLength(0)
    expect(wrapper.get('input').attributes('maxlength')).toBe(String(COMMAND_LIMIT))
    expect(wrapper.get('label').attributes('for')).toBe(wrapper.get('input').attributes('id'))
  })
  it('submits help via the form, preserves outputs and refocuses the input', async () => {
    const wrapper = mount(TerminalScreen, { attachTo: document.body })
    await wrapper.get('input').setValue('help')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.get('#terminal-output-title').text()).toBe('Commandes disponibles')
    expect(wrapper.findAll('.project-directory li')).toHaveLength(2)
    expect(wrapper.get('input').element.value).toBe('')
    expect(document.activeElement).toBe(wrapper.get('input').element)
  })
  it('buttons execute the same commands, retaining history and updating pressed state', async () => {
    const wrapper = mount(TerminalScreen)
    const buttons = wrapper.findAll('.terminal-shortcuts button')
    await buttons[2].trigger('click')
    expect(wrapper.get('#terminal-output-title').text()).toBe('Informations de session')
    expect(buttons[2].attributes('aria-pressed')).toBe('true')
    await buttons[1].trigger('click')
    expect(wrapper.findAll('.project-directory li')).toHaveLength(4)
    const ids = wrapper.findAll('h3').map((heading) => heading.attributes('id'))
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('renders malicious-looking unknown commands as text, then recovers', async () => {
    const wrapper = mount(TerminalScreen)
    await wrapper.get('input').setValue('<img src=x onerror=alert(1)>')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.find('img, script').exists()).toBe(false)
    expect(wrapper.get('.terminal-error').text()).toContain('Commande inconnue')
    expect(wrapper.text()).toContain('<img src=x onerror=alert(1)>')
    expect(wrapper.get('[role="status"]').text()).toContain('Commande inconnue')
    await wrapper.findAll('.terminal-shortcuts button')[1].trigger('click')
    expect(wrapper.get('#terminal-output-title').text()).toBe('Répertoire des projets')
  })
  it('clear keeps controls available and exit emits close', async () => {
    const wrapper = mount(TerminalScreen)
    await wrapper.findAll('.terminal-shortcuts button')[3].trigger('click')
    expect(wrapper.findAll('.terminal-response')).toHaveLength(0)
    expect(wrapper.find('input').exists()).toBe(true)
    await wrapper.findAll('.terminal-shortcuts button')[4].trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})
