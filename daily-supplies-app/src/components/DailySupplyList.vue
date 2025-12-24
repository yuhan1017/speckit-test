<template>
  <div class="px-5 py-4">
    <div v-if="loading" class="text-center py-10 text-gray-500">載入中...</div>
    
    <div v-else-if="supplies.length === 0" class="text-center py-8 text-gray-500">
      <slot name="empty">
        <p>目前無物品，請點擊「新增物品」開始使用</p>
      </slot>
    </div>
    
    <div v-else>
      <!-- Alert Banner for Depleted/Need Restock Items -->
      <div v-if="alertCount > 0" class="mb-4 px-4 py-3 rounded-lg border" :class="alertBannerClass">
        <div class="flex items-center gap-2">
          <span class="text-xl">⚠️</span>
          <span class="font-medium">
            有 {{ depletedCount }} 項物品已超出預期使用天數，{{ needRestockCount }} 項需要補充
          </span>
        </div>
      </div>

      <!-- Supplies Table -->
      <div class="overflow-x-auto">
        <table class="min-w-full table-auto border-collapse border border-gray-300">
          <thead class="bg-gray-100">
            <tr>
              <th class="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-900">名稱</th>
              <th class="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-900">類別</th>
              <th class="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-900">剩餘天數</th>
              <th class="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-900">剩餘%</th>
              <th class="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-900">最後購買日期</th>
              <th class="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-900">狀態</th>
              <th class="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-900">操作</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr 
              v-for="supply in supplies" 
              :key="supply.id" 
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="border border-gray-300 px-4 py-2 max-w-xs truncate" :title="supply.name">
                {{ supply.name }}
              </td>
              <td class="border border-gray-300 px-4 py-2">
                {{ getCategoryName(supply) }}
              </td>
              <td class="border border-gray-300 px-4 py-2">
                <div v-if="hasMetrics(supply)" class="flex flex-col">
                  <span :class="supply.metrics.remainingDays < 0 ? 'font-bold text-red-600' : ''">
                    {{ supply.metrics.remainingDays < 0 ? '已用完 ⚠️' : `${supply.metrics.remainingDays} 天` }}
                  </span>
                  <span v-if="supply.metrics.remainingDays < 0" class="text-xs text-gray-500 mt-1">
                    (超出 {{ Math.abs(supply.metrics.remainingDays) }} 天)
                  </span>
                </div>
                <span v-else class="text-gray-400">-</span>
              </td>
              <td class="border border-gray-300 px-4 py-2">
                <template v-if="hasMetrics(supply)">{{ supply.metrics.remainingPercentage }}%</template>
                <span v-else class="text-gray-400">-</span>
              </td>
              <td class="border border-gray-300 px-4 py-2">
                <template v-if="hasMetrics(supply)">{{ supply.metrics.lastPurchaseDate || '-' }}</template>
                <span v-else class="text-gray-400">-</span>
              </td>
              <td class="border border-gray-300 px-4 py-2">
                <StatusBadge v-if="hasMetrics(supply)" :status="supply.metrics.status" />
                <span v-else class="text-gray-400">-</span>
              </td>
              <td class="border border-gray-300 px-4 py-2">
                <div class="flex gap-2 flex-wrap">
                  <button 
                    @click="$emit('purchase', supply)" 
                    class="bg-blue-500 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
                  >
                    購買
                  </button>
                  <button 
                    @click="$emit('edit', supply)" 
                    class="bg-gray-400 hover:bg-gray-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
                  >
                    編輯
                  </button>
                  <button 
                    v-if="supply.id !== undefined"
                    @click="$emit('delete', supply.id)" 
                    class="bg-red-500 hover:bg-red-700 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
                  >
                    刪除
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import StatusBadge from './StatusBadge.vue';
import type { DailySupply, DailySupplyWithMetrics } from '@/types';

// Props
interface Props {
  supplies: (DailySupply | DailySupplyWithMetrics)[];
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
});

// Emits
interface Emits {
  (event: 'edit', supply: DailySupply | DailySupplyWithMetrics): void;
  (event: 'delete', supplyId: number): void;
  (event: 'purchase', supply: DailySupply | DailySupplyWithMetrics): void;
}

const emit = defineEmits<Emits>();

// Type guard
function hasMetrics(supply: DailySupply | DailySupplyWithMetrics): supply is DailySupplyWithMetrics {
  return 'metrics' in supply;
}

// Computed: Alert counts
const depletedCount = computed(() => 
  props.supplies.filter(s => hasMetrics(s) && s.metrics.status === 'depleted').length
);

const needRestockCount = computed(() => 
  props.supplies.filter(s => hasMetrics(s) && s.metrics.status === 'need-restock').length
);

const runningLowCount = computed(() => 
  props.supplies.filter(s => hasMetrics(s) && s.metrics.status === 'running-low').length
);

const alertCount = computed(() => depletedCount.value + needRestockCount.value + runningLowCount.value);

const alertBannerClass = computed(() => {
  if (depletedCount.value > 0) {
    return 'bg-red-50 border-red-300 text-red-800';
  } else if (needRestockCount.value > 0) {
    return 'bg-orange-50 border-orange-300 text-orange-800';
  } else {
    return 'bg-yellow-50 border-yellow-300 text-yellow-800';
  }
});

// Methods
function getCategoryName(supply: DailySupply | DailySupplyWithMetrics): string {
  if (hasMetrics(supply)) {
    return supply.category?.name || '未分類';
  }
  return '未分類';
}
</script>

