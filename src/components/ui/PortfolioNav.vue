<script setup lang="ts">
import type { TerminalSection } from '../../data/portfolio'
defineEmits<{ projects: [event: MouseEvent]; highlight: [value: boolean]; activate: [section: TerminalSection, event: MouseEvent]; focusTerminal: [section: TerminalSection | null] }>()
</script>

<template>
  <nav aria-label="Navigation du portfolio">
    <button id="nav-projects" type="button" aria-haspopup="dialog" @click="$emit('projects', $event)" @focus="$emit('highlight', true)" @blur="$emit('highlight', false)">01 / Projets</button>
    <button id="nav-skills" type="button" aria-haspopup="dialog" @click="$emit('activate', 'skills', $event)" @focus="$emit('focusTerminal', 'skills')" @blur="$emit('focusTerminal', null)">02 / Compétences</button>
    <button id="nav-contact" type="button" aria-haspopup="dialog" @click="$emit('activate', 'contact', $event)" @focus="$emit('focusTerminal', 'contact')" @blur="$emit('focusTerminal', null)">03 / Contact</button>
  </nav>
</template>
