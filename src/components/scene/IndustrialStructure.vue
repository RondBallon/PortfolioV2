<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import { createIndustrialModel } from './industrialModel'
import { createCableNetwork } from './cableNetwork'
import { createDistantCity } from './distantCity'

const model = createIndustrialModel()
const cables = createCableNetwork()
const city = createDistantCity()
model.group.add(cables.group, city.group)
onBeforeUnmount(() => {
  cables.dispose()
  city.dispose()
  model.dispose()
})
</script>

<template><primitive :object="model.group" /></template>
