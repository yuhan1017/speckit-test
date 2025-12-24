<template>
  <div class="max-w-7xl mx-auto px-5 py-8">
    <!-- 頂部標題區 -->
    <header class="mb-8">
      <div class="flex items-start justify-between mb-2">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-gray-800 rounded flex items-center justify-center">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">個人日用品庫存管理</h1>
            <p class="text-sm text-gray-500 mt-1">透過購買記錄自動追蹤庫存，輕鬆掌握日用品使用狀況</p>
          </div>
        </div>
        <button
          @click="showAddDialog = true"
          class="bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap flex items-center gap-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          新增日用品
        </button>
      </div>
    </header>

    <!-- 統計卡片區 -->
    <div class="grid grid-cols-4 gap-5 mb-8">
      <!-- 總計品項 -->
      <div class="bg-white rounded-lg border border-gray-200 p-5">
        <div class="text-sm text-gray-600 mb-1">總計品項</div>
        <div class="text-3xl font-bold text-gray-900">{{ totalCount }}</div>
      </div>
      
      <!-- 正常 -->
      <div class="bg-white rounded-lg border border-gray-200 p-5">
        <div class="text-sm text-gray-600 mb-1">正常</div>
        <div class="text-3xl font-bold text-green-600">{{ normalCount }}</div>
      </div>
      
      <!-- 即將用完 -->
      <div class="bg-white rounded-lg border border-gray-200 p-5">
        <div class="text-sm text-gray-600 mb-1">即將用完</div>
        <div class="text-3xl font-bold text-orange-600">{{ runningLowCount }}</div>
      </div>
      
      <!-- 需要補充 -->
      <div class="bg-white rounded-lg border border-gray-200 p-5">
        <div class="text-sm text-gray-600 mb-1">需要補充</div>
        <div class="text-3xl font-bold text-red-600">{{ needRestockCount }}</div>
      </div>
    </div>
    
    <div v-if="error" class="bg-red-500 text-white px-5 py-3 rounded mb-5">
      {{ error }}
    </div>

    <!-- 日用品清單區 -->
    <div class="bg-white rounded-lg border border-gray-200">
      <!-- 清單標題和篩選 -->
      <div class="p-5 border-b border-gray-200">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-bold text-gray-900">日用品清單</h2>
            <p class="text-sm text-gray-500 mt-1">系統會根據購買記錄和剩餘天數自動計算剩餘天數和狀態</p>
          </div>
          <div class="flex items-center gap-3">
            <label class="text-sm text-gray-600">篩選分類：</label>
            <select 
              :value="selectedCategoryId"
              @change="handleCategoryChange(($event.target as HTMLSelectElement).value ? Number(($event.target as HTMLSelectElement).value) : undefined)"
              class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 bg-gray-50"
            >
              <option :value="undefined">全部</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <!-- 表格 -->
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-5 py-3 text-left text-xs font-semibold text-gray-700">品項名稱</th>
              <th class="px-5 py-3 text-left text-xs font-semibold text-gray-700">分類</th>
              <th class="px-5 py-3 text-left text-xs font-semibold text-gray-700">剩餘天數</th>
              <th class="px-5 py-3 text-left text-xs font-semibold text-gray-700">剩餘比例</th>
              <th class="px-5 py-3 text-left text-xs font-semibold text-gray-700">最近購買日期</th>
              <th class="px-5 py-3 text-left text-xs font-semibold text-gray-700">狀態</th>
              <th class="px-5 py-3 text-left text-xs font-semibold text-gray-700">操作</th>
            </tr>
          </thead>
          <tbody v-if="!loading">
            <tr 
              v-for="supply in displaySupplies" 
              :key="supply.id"
              class="border-b border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <td class="px-5 py-4 text-sm text-gray-900">{{ supply.name }}</td>
              <td class="px-5 py-4 text-sm">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  {{ getCategoryName(supply) }}
                </span>
              </td>
              <td class="px-5 py-4 text-sm">
                <template v-if="hasMetrics(supply)">
                  <div class="flex flex-col gap-0.5">
                    <span :class="supply.metrics.remainingDays < 0 ? 'font-semibold text-red-600' : 'text-gray-900'">
                      {{ supply.metrics.remainingDays }} 天
                    </span>
                    <span class="text-xs text-gray-500">
                      共 {{ supply.metrics.totalAvailableDays }} 天
                    </span>
                  </div>
                </template>
                <span v-else class="text-gray-400">-</span>
              </td>
              <td class="px-5 py-4 text-sm">
                <template v-if="hasMetrics(supply)">
                  <div class="flex items-center gap-2">
                    <div class="flex-1 bg-gray-200 rounded-full h-2 max-w-[100px]">
                      <div 
                        class="h-2 rounded-full transition-all"
                        :class="getProgressBarClass(supply.metrics.remainingPercentage)"
                        :style="{ width: `${Math.min(supply.metrics.remainingPercentage, 100)}%` }"
                      ></div>
                    </div>
                    <span class="text-gray-900 font-medium">{{ supply.metrics.remainingPercentage.toFixed(1) }}%</span>
                  </div>
                </template>
                <span v-else class="text-gray-400">-</span>
              </td>
              <td class="px-5 py-4 text-sm text-gray-600">
                <template v-if="hasMetrics(supply)">
                  {{ formatDate(supply.metrics.lastPurchaseDate) }}
                </template>
                <span v-else class="text-gray-400">-</span>
              </td>
              <td class="px-5 py-4 text-sm">
                <template v-if="hasMetrics(supply)">
                  <span 
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="getStatusBadgeClass(supply.metrics.status)"
                  >
                    <span class="w-1.5 h-1.5 rounded-full mr-1.5" :class="getStatusDotClass(supply.metrics.status)"></span>
                    {{ getStatusText(supply.metrics.status) }}
                  </span>
                </template>
                <span v-else class="text-gray-400">-</span>
              </td>
              <td class="px-5 py-4 text-sm">
                <div class="flex items-center gap-2">
                  <button 
                    @click="handleEdit(supply)"
                    class="text-gray-600 hover:text-gray-900 p-1.5 rounded hover:bg-gray-100 transition-colors"
                    title="編輯"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button 
                    v-if="supply.id !== undefined"
                    @click="handleDelete(supply.id)"
                    class="text-red-600 hover:text-red-800 p-1.5 rounded hover:bg-red-50 transition-colors"
                    title="刪除"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                  <button 
                    @click="handlePurchase(supply)"
                    class="text-blue-600 hover:text-blue-800 p-1.5 rounded hover:bg-blue-50 transition-colors"
                    title="購買"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr>
              <td colspan="7" class="px-5 py-8 text-center text-gray-500">
                載入中...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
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
      v-if="purchaseModal.show && purchaseModal.supply?.id !== undefined"
      :is-open="purchaseModal.show"
      :daily-supply-id="purchaseModal.supply!.id!"
      :default-budget="purchaseModal.supply?.budget"
      @close="closePurchaseModal"
      @success="handlePurchaseSuccess"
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
import { onMounted, computed, reactive, ref } from 'vue';
import { useDailySupplies } from '@/composables/useDailySupplies';
import { useCategoryStore } from '@/stores/categoryStore';
import StockAdjustment from '@/components/StockAdjustment.vue';
import PurchaseDialog from '@/components/PurchaseDialog.vue';
import DailySupplyForm from '@/components/DailySupplyForm.vue';
import type { DailySupply, DailySupplyWithMetrics, StockStatus } from '@/types';

const { 
  suppliesWithMetrics, 
  loadSupplies,
  deleteSupply: deleteSupplyAction,
  loading,
  error
} = useDailySupplies();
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

const purchaseModal = reactive<{
  show: boolean;
  supply: DailySupply | null;
}>({
  show: false,
  supply: null
});

const allSuppliesWithMetrics = ref<DailySupplyWithMetrics[]>([]);
const showAddDialog = ref(false);
const showEditDialog = ref(false);
const editingSupply = ref<DailySupply | undefined>(undefined);

// Type guard
function hasMetrics(supply: DailySupply | DailySupplyWithMetrics): supply is DailySupplyWithMetrics {
  return 'metrics' in supply;
}

// Computed
const filteredSupplies = computed(() => {
  const selectedCategoryId = categoryStore.selectedCategoryId;
  
  if (selectedCategoryId === undefined || selectedCategoryId === null) {
    return allSuppliesWithMetrics.value;
  }
  
  return allSuppliesWithMetrics.value.filter(supply => supply.categoryId === selectedCategoryId);
});

const displaySupplies = computed(() => filteredSupplies.value);
const categories = computed(() => categoryStore.categories);
const selectedCategoryId = computed(() => categoryStore.selectedCategoryId);

// 統計數據
const totalCount = computed(() => filteredSupplies.value.length);
const normalCount = computed(() => 
  filteredSupplies.value.filter(s => !hasMetrics(s) || s.metrics.status === 'normal').length
);
const runningLowCount = computed(() => 
  filteredSupplies.value.filter(s => hasMetrics(s) && s.metrics.status === 'running-low').length
);
const needRestockCount = computed(() => 
  filteredSupplies.value.filter(s => hasMetrics(s) && (s.metrics.status === 'need-restock' || s.metrics.status === 'depleted')).length
);

// Methods
function handleCategoryChange(categoryId: number | undefined) {
  categoryStore.setSelectedCategory(categoryId);
}

function handleEdit(supply: DailySupply) {
  editingSupply.value = supply;
  showEditDialog.value = true;
}

async function handleDelete(supplyId: number) {
  if (!confirm('確定要刪除此物品嗎？')) {
    return;
  }
  
  try {
    await deleteSupplyAction(supplyId);
    await refreshSupplies();
  } catch (e) {
    console.error('刪除失敗:', e);
  }
}

async function handleAdjustmentSubmit(_newStock: number) {
  if (!adjustmentModal.supply || adjustmentModal.supply.id === undefined) {
    return;
  }
  
  closeAdjustmentModal();
  await refreshSupplies();
}

function closeAdjustmentModal() {
  adjustmentModal.show = false;
  adjustmentModal.supply = null;
}

function handlePurchase(supply: DailySupply) {
  purchaseModal.supply = supply;
  purchaseModal.show = true;
}

function closePurchaseModal() {
  purchaseModal.show = false;
  purchaseModal.supply = null;
}

async function handlePurchaseSuccess() {
  closePurchaseModal();
  await refreshSupplies();
}

function closeFormDialog() {
  showAddDialog.value = false;
  showEditDialog.value = false;
  editingSupply.value = undefined;
}

async function handleFormSubmit() {
  closeFormDialog();
  await refreshSupplies();
}

async function refreshSupplies() {
  await loadSupplies();
  allSuppliesWithMetrics.value = await suppliesWithMetrics.value;
}

function getCategoryName(supply: DailySupply | DailySupplyWithMetrics): string {
  if (hasMetrics(supply) && supply.category) {
    return supply.category.name;
  }
  const category = categories.value.find(c => c.id === supply.categoryId);
  return category?.name || '未分類';
}

function formatDate(date: Date | null): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

function getProgressBarClass(percentage: number): string {
  if (percentage <= 20) return 'bg-red-500';
  if (percentage <= 50) return 'bg-orange-500';
  return 'bg-green-500';
}

function getStatusBadgeClass(status: StockStatus): string {
  const classes = {
    'depleted': 'bg-red-100 text-red-800',
    'need-restock': 'bg-orange-100 text-orange-800',
    'running-low': 'bg-yellow-100 text-yellow-800',
    'normal': 'bg-green-100 text-green-800'
  };
  return classes[status];
}

function getStatusDotClass(status: StockStatus): string {
  const classes = {
    'depleted': 'bg-red-500',
    'need-restock': 'bg-orange-500',
    'running-low': 'bg-yellow-500',
    'normal': 'bg-green-500'
  };
  return classes[status];
}

function getStatusText(status: StockStatus): string {
  const texts = {
    'depleted': '已用完',
    'need-restock': '需補充',
    'running-low': '即將用完',
    'normal': '正常'
  };
  return texts[status];
}

// Lifecycle
onMounted(async () => {
  await categoryStore.fetchCategories();
  await refreshSupplies();
});
</script>
