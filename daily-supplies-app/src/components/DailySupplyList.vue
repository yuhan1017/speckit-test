<template>
  <div class="px-5 py-4">
    <div v-if="loading" class="text-center py-10 text-gray-500">載入中...</div>
    
    <div v-else-if="supplies.length === 0" class="text-center py-8 text-gray-500">
      <slot name="empty">
        <p>目前無物品，請點擊「新增物品」開始使用</p>
      </slot>
    </div>
    
    <div v-else class="overflow-x-auto">
      <table class="min-w-full table-auto border-collapse border border-gray-300">
        <thead class="bg-gray-100">
          <tr>
            <th class="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-900">名稱</th>
            <th class="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-900">類別</th>
            <th class="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-900 hidden md:table-cell">品牌</th>
            <th class="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-900 hidden md:table-cell">規格</th>
            <th class="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-900">庫存</th>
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
              {{ getCategoryName(supply.categoryId) }}
            </td>
            <td class="border border-gray-300 px-4 py-2 max-w-xs truncate hidden md:table-cell" :title="supply.brand">
              {{ supply.brand || '-' }}
            </td>
            <td class="border border-gray-300 px-4 py-2 max-w-xs truncate hidden md:table-cell" :title="supply.specification">
              {{ supply.specification || '-' }}
            </td>
            <td class="border border-gray-300 px-4 py-2">
              {{ supply.currentStock }}
            </td>
            <td class="border border-gray-300 px-4 py-2">
              <div class="flex gap-2 flex-wrap">
                <button 
                  @click="$emit('adjust-stock', supply)" 
                  class="bg-blue-500 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
                >
                  調整庫存
                </button>
                <button 
                  @click="$emit('edit', supply)" 
                  class="bg-gray-400 hover:bg-gray-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
                >
                  編輯
                </button>
                <button 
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
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useCategoryStore } from '@/stores/categoryStore';
import type { DailySupply } from '@/types';

// Props
interface Props {
  supplies: DailySupply[];
  selectedCategoryId?: number;
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
});

// Emits
interface Emits {
  (event: 'edit', supply: DailySupply): void;
  (event: 'delete', supplyId: number): void;
  (event: 'adjust-stock', supply: DailySupply): void;
}

const emit = defineEmits<Emits>();

// Get categories from store
const categoryStore = useCategoryStore();
const categories = computed(() => categoryStore.categories);

// Methods
function getCategoryName(categoryId: number): string {
  const category = categories.value.find(c => c.id === categoryId);
  return category?.name || '未分類';
}
</script>

