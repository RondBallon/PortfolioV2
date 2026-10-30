import { computed, ref } from 'vue'
import { COMMAND_LIMIT, HISTORY_LIMIT, parseTerminalCommand, type OutputKind } from '../components/terminal/terminalCommands'
import { PROJECTS } from '../data/projects'

export interface TerminalEntry { id: number; command: string; kind: OutputKind; message?: string }

import type { TerminalSection } from '../data/portfolio'

export function useTerminal(onExit: () => void, section: TerminalSection = 'projects') {
  const draft = ref('')
  const entries = ref<TerminalEntry[]>([{ id: 0, command: section, kind: section }])
  const announcement = ref(`Section ${section} ouverte.`)
  const currentView = computed(() => entries.value.at(-1)?.kind)
  const projectTabs = ref<string[]>([])
  const activeTab = ref('console')
  const activeProject = computed(() => PROJECTS.find((project) => project.id === activeTab.value))
  let sequence = 1

  function selectTab(id: string) {
    if (id === 'console' || projectTabs.value.includes(id)) activeTab.value = id
  }
  function closeTab(id: string) {
    projectTabs.value = projectTabs.value.filter((tab) => tab !== id)
    if (activeTab.value === id) activeTab.value = 'console'
  }

  function execute(raw = draft.value) {
    const result = parseTerminalCommand(raw)
    draft.value = ''
    if (result.kind === 'empty') return
    if (result.kind === 'exit') { onExit(); return }
    if (result.kind === 'project') {
      if (!projectTabs.value.includes(result.projectId)) projectTabs.value.push(result.projectId)
      activeTab.value = result.projectId
      announcement.value = `Page du projet ${result.projectId} ouverte.`
      return
    }
    activeTab.value = 'console'
    if (result.kind === 'clear') {
      entries.value = []
      announcement.value = 'Console effacée. Tapez help pour afficher les commandes.'
      return
    }
    const message = result.kind === 'error' ? result.message : undefined
    entries.value = [...entries.value, {
      id: sequence++, command: raw.trim().slice(0, COMMAND_LIMIT), kind: result.kind, message,
    }].slice(-HISTORY_LIMIT)
    announcement.value = message ?? `Commande ${result.kind} : sortie affichée.`
  }

  return { draft, entries, announcement, currentView, execute, projectTabs, activeTab, activeProject, selectTab, closeTab }
}
