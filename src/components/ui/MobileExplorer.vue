<script setup lang="ts">
import { TERMINALS, type TerminalSection } from '../../data/portfolio'

defineProps<{ selected: TerminalSection | null }>()
defineEmits<{ select: [section: TerminalSection]; overview: []; consult: [section: TerminalSection, event: MouseEvent] }>()
</script>

<template>
  <nav class="mobile-explorer" aria-label="Explorer les lieux">
    <div class="mobile-explorer__heading">
      <span>{{ selected ? 'Lieu sélectionné' : 'Choisir une destination' }}</span>
      <button type="button" :aria-pressed="!selected" @click="$emit('overview')">Vue d’ensemble</button>
    </div>
    <div class="mobile-explorer__locations">
      <button v-for="item in TERMINALS" :id="'mobile-' + item.id" :key="item.id" type="button" :aria-pressed="selected === item.id" @click="$emit('select', item.id)">
        <span>{{ item.number }}</span>{{ item.id === 'contact' ? 'CONTACT' : item.name }}
      </button>
    </div>
    <button v-if="selected" id="mobile-consult" class="mobile-explorer__consult" type="button" aria-haspopup="dialog" @click="$emit('consult', selected, $event)">Consulter {{ selected === 'contact' ? 'CONTACT' : selected.toUpperCase() }} <span aria-hidden="true">↗</span></button>
    <p v-else class="mobile-explorer__hint">Sélectionnez un lieu pour vous en approcher.</p>
  </nav>
</template>

<style src="../../styles/mobile-explorer.css"></style>
