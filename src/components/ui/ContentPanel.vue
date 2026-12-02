<script setup lang="ts">
import TerminalScreen from '../terminal/TerminalScreen.vue'
import { useModalDialog } from '../../composables/useModalDialog'

import { TERMINALS, type TerminalSection } from '../../data/portfolio'
import { computed } from 'vue'
const props = withDefaults(defineProps<{ open: boolean; section?: TerminalSection }>(), { section: 'projects' })
const terminal = computed(() => TERMINALS.find((item) => item.id === props.section)!)
const emit = defineEmits<{ close: [] }>()
const { dialog, containFocus } = useModalDialog(() => props.open)
</script>

<template>
  <dialog ref="dialog" class="content-panel" aria-labelledby="projects-title" aria-describedby="projects-description" @keydown.tab="containFocus" @cancel.prevent="emit('close')" @close="props.open && emit('close')">
    <div class="terminal-chrome">
      <h2 id="projects-title">{{ terminal.name }} <span>// TTY_{{ terminal.number }}</span></h2>
      <button class="panel-close" autofocus type="button" @click="emit('close')">Fermer <span aria-hidden="true">×</span></button>
    </div>
    <p id="projects-description" class="sr-only">Mode démonstration. Explorez le contenu par clic ou avec des commandes locales. Échap ferme le terminal.</p>
    <TerminalScreen v-if="open" :key="section" :section="section" @close="emit('close')" />
  </dialog>
</template>
