<script setup lang="ts">
import { DISCOVERIES, type DiscoveryId } from '../../data/sceneDiscoveries'
defineProps<{ activated: readonly DiscoveryId[] }>()
const emit = defineEmits<{ discover: [id: DiscoveryId] }>()
</script>

<template>
  <div class="discovery-controls" role="group" aria-label="Détails interactifs du secteur">
    <button v-for="item in DISCOVERIES" :id="'discover-' + item.id" :key="item.id" type="button" :aria-disabled="item.id === 'cable' && activated.includes(item.id)" :aria-pressed="item.id !== 'cable' ? activated.includes(item.id) : undefined" @click="emit('discover', item.id)">
      {{ item.id === 'cable' ? item.label : (activated.includes(item.id) ? 'Éteindre ' : 'Allumer ') + item.label }}<span v-if="item.id === 'cable' && activated.includes(item.id)"> — décroché</span>
    </button>
  </div>
</template>

<style src="../../styles/discovery-controls.css"></style>
