<script setup lang="ts">
import { TERMINALS, type TerminalSection } from '../../data/portfolio'
import type { CSSProperties } from 'vue'

defineProps<{ projectsStyle?: CSSProperties }>()

defineEmits<{
  activate: [section: TerminalSection, event: MouseEvent]
  highlight: [section: TerminalSection | null]
}>()
</script>

<template>
  <div class="scene-callouts" role="group" aria-label="Accès aux contenus de la scène">
    <button v-for="item in TERMINALS" :id="'terminal-' + item.id" :key="item.id" class="terminal-access" :class="'terminal-access--' + item.id" :style="item.id === 'projects' ? projectsStyle : undefined" type="button" aria-haspopup="dialog" @click="$emit('activate', item.id, $event)" @focus="$emit('highlight', item.id)" @blur="$emit('highlight', null)">
      {{ item.number }} // {{ item.id === 'contact' ? 'CONTACT' : item.name }}
    </button>
  </div>
</template>

<style src="../../styles/scene-callouts.css"></style>
