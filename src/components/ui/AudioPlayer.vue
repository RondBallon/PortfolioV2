<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { audioTrack, type AudioTrack } from '../../data/audio'
import { useModalDialog } from '../../composables/useModalDialog'

const props = withDefaults(defineProps<{ open: boolean; track?: AudioTrack }>(), { track: () => audioTrack })
const emit = defineEmits<{ close: [] }>()
const { dialog, containFocus } = useModalDialog(() => props.open)
const audio = ref<HTMLAudioElement>()
const failed = ref(false)
const source = computed(() => props.track.file ? import.meta.env.BASE_URL + props.track.file.replace(/^\/+/, '') : undefined)
function pause() { audio.value?.pause() }
watch(() => props.open, open => { if (!open) pause() })
onBeforeUnmount(pause)
</script>

<template>
  <dialog ref="dialog" class="audio-player" aria-labelledby="audio-title" aria-describedby="audio-description" @keydown.tab="!source && containFocus($event)" @cancel.prevent="emit('close')" @close="open && emit('close')">
    <div class="audio-player__header">
      <h2 id="audio-title">DIFFUSION <span>// SECTEUR 07</span></h2>
      <button class="audio-player__close" type="button" autofocus aria-label="Fermer le lecteur audio" @click="emit('close')">×</button>
    </div>
    <p id="audio-description">{{ track.title }}</p>
    <audio v-if="source" ref="audio" :src="source" controls preload="none" aria-label="Lecture du canal audio" @error="failed = true" @loadeddata="failed = false"></audio>
    <p v-else class="audio-player__notice">Aucune piste n’est encore disponible.</p>
    <p v-if="failed" role="status">Ce canal est indisponible pour le moment.</p>
    <p class="audio-player__notice">Lecture à votre initiative. Fermer le lecteur met le son en pause.</p>
  </dialog>
</template>

<style src="../../styles/audio-player.css"></style>
