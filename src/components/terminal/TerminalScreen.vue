<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import TerminalResponse from './TerminalResponse.vue'
import { COMMAND_LIMIT, TERMINAL_COMMANDS } from './terminalCommands'
import { useTerminal } from '../../composables/useTerminal'

import type { TerminalSection } from '../../data/portfolio'
const props = withDefaults(defineProps<{ section?: TerminalSection }>(), { section: 'projects' })
const shortcuts = TERMINAL_COMMANDS.filter(command => command.name !== 'skills' && command.name !== 'contact')
const emit = defineEmits<{ close: [] }>()
const { draft, entries, announcement, currentView, execute, projectTabs, activeTab, activeProject, selectTab, closeTab } = useTerminal(() => emit('close'), props.section)
const output = ref<HTMLElement>()
const input = ref<HTMLInputElement>()
const tabs = ref<HTMLElement>()
function focusActiveTab() {
  const target = tabs.value?.querySelector<HTMLButtonElement>('[aria-pressed="true"]') ?? input.value
  target?.focus({ preventScroll: true })
}
async function closeProjectTab(id: string) {
  closeTab(id)
  await nextTick()
  focusActiveTab()
}
watch(activeTab, async (id) => {
  if (id === 'console') return
  await nextTick()
  if (activeTab.value === id) focusActiveTab()
}, { flush: 'post' })
watch(entries, async () => {
  await nextTick()
  if (output.value) output.value.scrollTop = output.value.scrollHeight
})
function submit() {
  execute()
  input.value?.focus({ preventScroll: true })
}
</script>

<template>
  <div class="terminal-screen">
    <nav v-if="projectTabs.length" ref="tabs" class="terminal-tabs" aria-label="Onglets du terminal">
      <button type="button" :aria-pressed="activeTab === 'console'" @click="selectTab('console')">Console</button>
      <span v-for="id in projectTabs" :key="id" class="project-tab">
        <button type="button" :aria-pressed="activeTab === id" @click="selectTab(id)">Projet {{ id }}</button>
        <button type="button" :aria-label="'Fermer l’onglet projet ' + id" @click="closeProjectTab(id)">×</button>
      </span>
    </nav>
    <div v-show="activeTab === 'console'" ref="output" class="terminal-output" tabindex="0" role="region" aria-label="Historique du terminal">
      <p class="terminal-intro">Mode démonstration · Explorez par clic ou par commande.</p>
      <TerminalResponse v-for="(entry, index) in entries" :key="entry.id" :entry="entry" :section="section" :heading-id="index === entries.length - 1 ? 'terminal-output-title' : 'terminal-output-' + entry.id" @project="execute('project ' + $event)" />
      <div v-if="!entries.length" class="terminal-empty">
        <h3>À vous de jouer.</h3>
        <p>Tapez <code>help</code> pour découvrir les commandes, ou choisissez un raccourci ci-dessous.</p>
      </div>
    </div>
    <section v-if="activeProject" class="terminal-project-page" aria-labelledby="project-page-title">
      <p class="file-path">/projects/{{ activeProject.id }}</p>
      <h3 id="project-page-title">{{ activeProject.title }}</h3>
      <p class="terminal-notice">Page de démonstration. Le contenu du projet sera ajouté ici lorsqu’il sera fourni.</p>
      <button type="button" @click="selectTab('console')">← Revenir à la console</button>
    </section>
    <nav v-show="activeTab === 'console'" class="terminal-shortcuts" aria-label="Commandes rapides">
      <button v-for="command in shortcuts" :key="command.name" type="button" :title="command.name + ' — ' + command.description" :aria-pressed="command.name === 'clear' || command.name === 'exit' ? undefined : currentView === command.name" @click="execute(command.name)">{{ command.label }}</button>
    </nav>
    <form class="terminal-input-row" @submit.prevent="submit">
      <label for="terminal-command"><span aria-hidden="true">&gt;_</span><span class="sr-only">Commande du terminal</span></label>
      <input id="terminal-command" ref="input" v-model="draft" type="text" :maxlength="COMMAND_LIMIT" placeholder="Essayez help ou project 01…" autocomplete="off" autocapitalize="off" :spellcheck="false" aria-describedby="command-hint" />
      <button type="submit" aria-label="Exécuter la commande">Exécuter <span aria-hidden="true">↵</span></button>
    </form>
    <p id="command-hint" class="sr-only">Entrée pour exécuter la commande. Échap pour fermer le terminal.</p>
    <p class="sr-only" role="status" aria-live="polite" aria-atomic="true">{{ announcement }}</p>
  </div>
</template>

<style src="../../styles/terminal.css"></style>
