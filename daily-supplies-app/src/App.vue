<script setup lang="ts">
import { computed } from 'vue';
import { useDailySupplyStore } from '@/stores/dailySupplyStore';

// 全局錯誤處理
const dailySupplyStore = useDailySupplyStore();
const globalError = computed(() => dailySupplyStore.error);
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 全局錯誤橫幅 -->
    <div v-if="globalError" class="fixed top-0 left-0 right-0 bg-red-500 text-white px-5 py-3 text-center z-50 animate-slide-down">
      {{ globalError }}
    </div>
    
    <RouterView />
  </div>
</template>


