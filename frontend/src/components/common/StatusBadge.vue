<script setup>
import { computed } from 'vue'
import { getStatusMeta } from '@/constants/tccChoices'

const props = defineProps({
  status: { type: [String, Number], required: true }
})

const meta = computed(() => getStatusMeta(props.status))
</script>

<template>
  <span :class="['pill', `pill--${meta.variant}`]">
    <span class="badge-dot" :style="{ backgroundColor: meta.color }" />
    {{ meta.label }}
  </span>
</template>

<style scoped>
.badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
</style>
