<template>
  <div class="daily-supplies-view">
    <div class="header">
      <h1 class="title">日用品庫存管理</h1>
      <div class="header-actions">
        <button class="btn btn-primary" @click="showAddDialog = true">
          新增日用品
        </button>
      </div>
    </div>

    <!-- CategoryFilter -->
    <CategoryFilter 
      :categories="categories" 
      :selected-category-id="currentCategoryFilter"
      @update:selected-category-id="handleCategoryChange"
    />

    <!-- 載入中 -->
    <div v-if="loading" class="loading">
      載入中...
    </div>

    <!-- 錯誤訊息 -->
    <div v-else-if="error" class="error-banner">
      {{ error }}
    </div>

    <!-- 日用品清單 (使用 DailySupplyList 元件) -->
    <DailySupplyList
      v-else
      :supplies="displaySupplies"
      :loading="loading"
      @purchase="openPurchaseDialog"
      @edit="openEditDialog"
      @delete="openDeleteConfirmation"
    >
      <template #empty>
        <p>{{ getEmptyMessage() }}</p>
      </template>
    </DailySupplyList>

    <!-- 新增/編輯對話框 -->
    <div v-if="showAddDialog || showEditDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div class="bg-white rounded-lg max-w-4xl w-full my-8">
        <DailySupplyForm
          :mode="showAddDialog ? 'create' : 'edit'"
          :initial-data="editingSupply"
          @submit="handleFormSubmit"
          @cancel="closeFormDialog"
        />
      </div>
    </div>

    <!-- 購買對話框 -->
    <PurchaseDialog
      :is-open="showPurchaseDialog"
      :daily-supply-id="selectedSupplyId"
      :default-budget="selectedSupplyBudget"
      @close="closePurchaseDialog"
      @success="handlePurchaseSuccess"
    />

    <!-- 刪除確認對話框 -->
    <div v-if="showDeleteDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-xl font-bold mb-4 text-gray-800">確認刪除</h3>
        <p class="mb-6 text-gray-600">
          確定要刪除「{{ deletingSupplyName }}」嗎？此操作無法復原。
        </p>
        <div class="flex gap-3 justify-end">
          <button
            @click="closeDeleteConfirmation"
            class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
          >
            取消
          </button>
          <button
            @click="confirmDelete"
            class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            確定刪除
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import type { DailySupply, DailySupplyWithMetrics } from '@/types/dailySupply';
import { useDailySupplies } from '@/composables/useDailySupplies';
import { useCategoryStore } from '@/stores/categoryStore';
import CategoryFilter from '@/components/CategoryFilter.vue';
import DailySupplyList from '@/components/DailySupplyList.vue';
import DailySupplyForm from '@/components/DailySupplyForm.vue';
import PurchaseDialog from '@/components/PurchaseDialog.vue';

const { loading, error, loadSupplies, setFilters, filteredSupplies, suppliesWithMetrics, deleteSupply } = useDailySupplies();
const categoryStore = useCategoryStore();

const categories = computed(() => categoryStore.categories);
const showAddDialog = ref(false);
const showEditDialog = ref(false);
const showPurchaseDialog = ref(false);
const showDeleteDialog = ref(false);
const selectedSupplyId = ref(0);
const selectedSupplyBudget = ref(0);
const editingSupply = ref<DailySupply | undefined>(undefined);
const deletingSupplyId = ref<number | undefined>(undefined);
const deletingSupplyName = ref('');
const currentCategoryFilter = ref<number | undefined>(undefined);

// 實際顯示的清單（已解析 Promise）
const displaySupplies = ref<DailySupplyWithMetrics[]>([]);

// 監聽清單變化並解析 Promise
watch([suppliesWithMetrics, filteredSupplies, () => currentCategoryFilter.value], async () => {
  if (currentCategoryFilter.value === undefined) {
    displaySupplies.value = await suppliesWithMetrics.value;
  } else {
    displaySupplies.value = await filteredSupplies.value;
  }
}, { immediate: true });

onMounted(async () => {
  // 初始化分類
  await categoryStore.fetchCategories();
  // 載入日用品
  await loadSupplies();
});

function handleCategoryChange(categoryId: number | undefined) {
  currentCategoryFilter.value = categoryId;
  if (categoryId !== undefined) {
    setFilters({ categoryId });
  } else {
    setFilters({});
  }
}

function openPurchaseDialog(supply: DailySupply | DailySupplyWithMetrics) {
  selectedSupplyId.value = supply.id!;
  selectedSupplyBudget.value = supply.budget;
  showPurchaseDialog.value = true;
}

function closePurchaseDialog() {
  showPurchaseDialog.value = false;
  selectedSupplyId.value = 0;
  selectedSupplyBudget.value = 0;
}

async function handlePurchaseSuccess() {
  // 重新載入日用品以更新狀態
  await loadSupplies();
}

function openEditDialog(supply: DailySupply | DailySupplyWithMetrics) {
  editingSupply.value = supply;
  showEditDialog.value = true;
}

function closeFormDialog() {
  showAddDialog.value = false;
  showEditDialog.value = false;
  editingSupply.value = undefined;
}

async function handleFormSubmit() {
  // 關閉表單
  closeFormDialog();
  // 重新載入日用品
  await loadSupplies();
}

function openDeleteConfirmation(supplyId: number) {
  const supply = displaySupplies.value.find(s => s.id === supplyId);
  if (supply) {
    deletingSupplyId.value = supplyId;
    deletingSupplyName.value = supply.name;
    showDeleteDialog.value = true;
  }
}

function closeDeleteConfirmation() {
  showDeleteDialog.value = false;
  deletingSupplyId.value = undefined;
  deletingSupplyName.value = '';
}

async function confirmDelete() {
  if (deletingSupplyId.value) {
    await deleteSupply(deletingSupplyId.value);
    closeDeleteConfirmation();
    await loadSupplies();
  }
}

function getEmptyMessage(): string {
  if (currentCategoryFilter.value !== undefined) {
    return '此分類目前無物品';
  }
  return '目前無物品，請點擊「新增日用品」開始使用';
}
</script>

<style scoped>
.daily-supplies-view {
  @apply container mx-auto p-4;
}

.header {
  @apply flex items-center justify-between mb-6;
}

.title {
  @apply text-2xl font-bold;
}

.header-actions {
  @apply flex items-center gap-4;
}

.loading {
  @apply text-center py-8 text-gray-600;
}

.error-banner {
  @apply p-4 bg-red-50 text-red-700 rounded mb-4;
}

.btn {
  @apply px-4 py-2 rounded font-medium transition-colors;
}

.btn-primary {
  @apply bg-blue-600 text-white hover:bg-blue-700;
}
</style>

