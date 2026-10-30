<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import TerminalResponse from './TerminalResponse.vue'
import { COMMAND_LIMIT, TERMINAL_COMMANDS } from './terminalCommands'
import { useTerminal } from '../../composables/useTerminal'

import { TERMINALS, type TerminalSection } from '../../data/portfolio'
const props = withDefaults(defineProps<{ section?: TerminalSection }>(), { section: 'projects' })
const terminal = TERMINALS.find((item) => item.id === props.section)!
const emit = defineEmits<{ close: [] }>()
const { draft, entries, announcement, currentView, execute, projectTabs, activeTab, activeProject, selectTab, closeTab } = useTerminal(() => emit('close'), props.section)
const output = ref<HTMLElement>()
const input = ref<HTMLInputElement>()
const tabs = ref<HTMLElement>()
function focusActiveTab() {
  tabs.value?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: true })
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
    <nav ref="tabs" class="terminal-tabs" aria-label="Onglets du terminal">
      <button type="button" :aria-pressed="activeTab === 'console'" @click="selectTab('console')">Console</button>
      <span v-for="id in projectTabs" :key="id" class="project-tab">
        <button type="button" :aria-pressed="activeTab === id" @click="selectTab(id)">Projet {{ id }}</button>
        <button type="button" :aria-label="'Fermer l’onglet projet ' + id" @click="closeProjectTab(id)">×</button>
      </span>
    </nav>
    <div v-show="activeTab === 'console'" ref="output" class="terminal-output">
      <div class="terminal-banner" aria-hidden="true"><span>NODE_07</span><span>PORTFOLIO CONSOLE<br />TERMINAL / {{ terminal.number }}</span></div>
      <p class="boot-line"><span>[ local ]</span> Session portfolio ouverte.</p>
      <p id="projects-description" class="terminal-notice">Mode démonstration / {{ terminal.name }}. Contenus professionnels à renseigner.</p>
      <nav class="terminal-shortcuts" aria-label="Navigation de la console">
        <button v-for="command in TERMINAL_COMMANDS" :key="command.name" type="button" :aria-pressed="command.name === 'clear' || command.name === 'exit' ? undefined : currentView === command.name" @click="execute(command.name)">{{ command.label }}</button>
      </nav>
      <TerminalResponse v-for="(entry, index) in entries" :key="entry.id" :entry="entry" :section="section" :heading-id="index === entries.length - 1 ? 'terminal-output-title' : 'terminal-output-' + entry.id" @project="execute('project ' + $event)" />
      <p v-if="!entries.length" class="terminal-notice">Console effacée. Tapez help ou utilisez les boutons.</p>
    </div>
    <section v-if="activeProject" class="terminal-project-page" aria-labelledby="project-page-title">
      <p class="file-path">/projects/{{ activeProject.id }}</p>
      <h3 id="project-page-title">{{ activeProject.title }}</h3>
      <p class="terminal-notice">Page de démonstration. Le contenu du projet sera ajouté ici lorsqu’il sera fourni.</p>
      <button type="button" @click="selectTab('console')">← Revenir à la console</button>
    </section>
    <form class="terminal-input-row" @submit.prevent="submit">
      <label for="terminal-command"><span aria-hidden="true">node07:~$</span><span class="sr-only">Commande du terminal</span></label>
      <input id="terminal-command" ref="input" v-model="draft" type="text" :maxlength="COMMAND_LIMIT" placeholder="help" autocomplete="off" autocapitalize="off" :spellcheck="false" aria-describedby="command-hint" />
      <button type="submit" aria-label="Exécuter la commande">↵</button>
    </form>
    <p id="command-hint" class="terminal-input-hint">Entrée · Exécuter / Échap · Fermer</p>
    <p class="sr-only" role="status" aria-live="polite" aria-atomic="true">{{ announcement }}</p>
    <div class="terminal-status"><span>NODE_07 / LOCAL</span><span>Échap · Fermer</span></div>
  </div>
</template>

<style src="../../styles/terminal.css"></style>
