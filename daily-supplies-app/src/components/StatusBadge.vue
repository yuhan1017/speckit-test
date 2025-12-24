<template>
  <div class="status-badge" :class="`status-${status}`">
    <span class="status-icon">{{ statusIcon }}</span>
    <span class="status-text">{{ statusText }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { StockStatus } from '@/types/stockMetrics';

interface Props {
  status: StockStatus;
}

const props = defineProps<Props>();

const statusConfig = {
  depleted: {
    text: '已用完 ⚠️',
    icon: '🔴',
    class: 'bg-red-100 text-red-800 border-red-300'
  },
  'need-restock': {
    text: '需要補充',
    icon: '🔴',
    class: 'bg-red-100 text-red-800 border-red-300'
  },
  'running-low': {
    text: '即將用完',
    icon: '🟡',
    class: 'bg-yellow-100 text-yellow-800 border-yellow-300'
  },
  normal: {
    text: '正常',
    icon: '🟢',
    class: 'bg-green-100 text-green-800 border-green-300'
  }
};

const statusIcon = computed(() => statusConfig[props.status].icon);
const statusText = computed(() => statusConfig[props.status].text);
</script>

<style scoped>
.status-badge {
  @apply inline-flex items-center gap-1 px-2 py-1 rounded text-sm font-medium border;
}

.status-depleted {
  @apply bg-red-100 text-red-800 border-red-300 font-bold;
}

.status-need-restock {
  @apply bg-red-100 text-red-800 border-red-300;
}

.status-running-low {
  @apply bg-yellow-100 text-yellow-800 border-yellow-300;
}

.status-normal {
  @apply bg-green-100 text-green-800 border-green-300;
}
</style>
