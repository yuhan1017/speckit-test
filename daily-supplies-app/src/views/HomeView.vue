<template>
  <div class="max-w-7xl mx-auto px-5 py-4">
    <header class="flex justify-between items-center mb-8 pb-5 border-b-2 border-gray-200">
      <h1 class="text-3xl font-bold text-gray-900">日用品庫存管理</h1>
      <div class="flex items-center gap-4">
        <div v-if="suppliesNeedingReorder.length > 0" class="bg-yellow-100 text-yellow-800 px-4 py-2 rounded border border-yellow-300 text-sm font-medium">
          ⚠️ {{ suppliesNeedingReorder.length }} 項物品需要補充
        </div>
        <router-link to="/add" class="bg-blue-500 hover:bg-blue-700 text-white px-5 py-2.5 rounded font-medium transition-colors whitespace-nowrap">
          新增物品
        </router-link>
      </div>
    </header>
    
    <div v-if="error" class="bg-red-500 text-white px-5 py-3 rounded mb-5">
      {{ error }}
    </div>
    
    <CategoryFilter
      :categories="categories"
      :selected-category-id="selectedCategoryId"
      @update:selected-category-id="handleCategoryChange"
    />
    
    <DailySupplyList
      :supplies="filteredSupplies"
      :loading="loading"
      @edit="handleEdit"
      @delete="handleDelete"
      @adjust-stock="handleAdjustStock"
    />
    
    <!-- 庫存調整對話框 -->
    <StockAdjustment
      v-if="adjustmentModal.show"
      :supply="adjustmentModal.supply!"
      :mode="adjustmentModal.mode"
      @submit="handleAdjustmentSubmit"
      @close="closeAdjustmentModal"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useDailySupplyStore } from '@/stores/dailySupplyStore';
import { useCategoryStore } from '@/stores/categoryStore';
import DailySupplyList from '@/components/DailySupplyList.vue';
import CategoryFilter from '@/components/CategoryFilter.vue';
import StockAdjustment from '@/components/StockAdjustment.vue';
import type { DailySupply } from '@/types';

const router = useRouter();
const dailySupplyStore = useDailySupplyStore();
const categoryStore = useCategoryStore();

// State
const adjustmentModal = reactive<{
  show: boolean;
  supply: DailySupply | null;
  mode: 'use' | 'restock';
}>({
  show: false,
  supply: null,
  mode: 'use'
});

// Computed
const filteredSupplies = computed(() => dailySupplyStore.filteredSupplies);
const suppliesNeedingReorder = computed(() => dailySupplyStore.suppliesNeedingReorder);
const categories = computed(() => categoryStore.categories);
const selectedCategoryId = computed(() => categoryStore.selectedCategoryId);
const loading = computed(() => dailySupplyStore.loading);
const error = computed(() => dailySupplyStore.error);

// Methods
function handleCategoryChange(categoryId: number | undefined) {
  categoryStore.setSelectedCategory(categoryId);
}

function handleEdit(supply: DailySupply) {
  router.push(`/edit/${supply.id}`);
}

async function handleDelete(supplyId: number) {
  if (!confirm('確定要刪除此物品嗎？')) {
    return;
  }
  
  try {
    await dailySupplyStore.deleteSupply(supplyId);
  } catch (e) {
    console.error('刪除失敗:', e);
  }
}

function handleAdjustStock(supply: DailySupply) {
  adjustmentModal.supply = supply;
  adjustmentModal.mode = 'use'; // 預設為使用模式
  adjustmentModal.show = true;
}

async function handleAdjustmentSubmit(newStock: number) {
  if (!adjustmentModal.supply) {
    return;
  }
  
  try {
    await dailySupplyStore.adjustSupplyStock(adjustmentModal.supply.id, newStock);
    closeAdjustmentModal();
  } catch (e) {
    console.error('調整庫存失敗:', e);
  }
}

function closeAdjustmentModal() {
  adjustmentModal.show = false;
  adjustmentModal.supply = null;
}

// Lifecycle
onMounted(async () => {
  await categoryStore.fetchCategories();
  await dailySupplyStore.fetchSupplies();
});
</script>
