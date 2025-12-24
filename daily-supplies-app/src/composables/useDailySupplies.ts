// src/composables/useDailySupplies.ts

import { ref, computed } from 'vue';
import type { DailySupply, DailySupplyWithMetrics } from '@/types/dailySupply';
import type { CreateDailySupplyInput, UpdateDailySupplyInput } from '@/types/forms/dailySupplyForm';
import type { DailySupplyFilters } from '@/types/filters/dailySupplyFilters';
import { dailySupplyRepository } from '@/db/repository/dailySupplyRepository';
import { categoryRepository } from '@/db/repository/categoryRepository';
import { usePurchaseRecords } from './usePurchaseRecords';
import { useStockCalculation } from './useStockCalculation';

/**
 * 日用品管理 Composable
 * 職責：管理日用品的 CRUD 操作與狀態管理（整合 Repository + 計算邏輯）
 */
export function useDailySupplies() {
  const supplies = ref<DailySupply[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const filters = ref<DailySupplyFilters>({});

  const { getBatchPurchases } = usePurchaseRecords();
  const { calculateBatchMetrics } = useStockCalculation();

  /**
   * 帶庫存指標的日用品清單（計算後）
   */
  const suppliesWithMetrics = computed<Promise<DailySupplyWithMetrics[]>>(async () => {
    if (supplies.value.length === 0) return [];

    // 批次載入所有日用品的購買記錄
    const supplyIds = supplies.value.map(s => s.id!).filter(id => id !== undefined);
    const purchaseMap = await getBatchPurchases(supplyIds);

    // 批次計算指標
    const metricsMap = calculateBatchMetrics(supplies.value, purchaseMap);

    // 載入所有分類
    const allCategories = await categoryRepository.getAll();

    // 組合結果
    return supplies.value.map(supply => ({
      ...supply,
      metrics: metricsMap.get(supply.id!) ?? {
        totalAvailableDays: 0,
        consumedDays: 0,
        remainingDays: 0,
        remainingPercentage: 0,
        dailyBudget: supply.budget / supply.usageDays,
        dailyActualCost: 0,
        status: 'normal',
        lastPurchaseDate: null
      },
      category: allCategories.find(c => c.id === supply.categoryId),
      purchases: purchaseMap.get(supply.id!)
    }));
  });

  /**
   * 過濾後的日用品清單（含指標）
   */
  const filteredSupplies = computed(async () => {
    const items = await suppliesWithMetrics.value;
    let result = items;

    // 依分類篩選
    if (filters.value.categoryId !== undefined) {
      result = result.filter(s => s.categoryId === filters.value.categoryId);
    }

    // 依是否為消耗品篩選
    if (filters.value.isConsumable !== undefined) {
      result = result.filter(s => s.isConsumable === filters.value.isConsumable);
    }

    // 關鍵字搜尋
    if (filters.value.searchKeyword) {
      const keyword = filters.value.searchKeyword.toLowerCase();
      result = result.filter(s =>
        s.name.toLowerCase().includes(keyword) ||
        (s.brand?.toLowerCase().includes(keyword) ?? false)
      );
    }

    // 依狀態篩選
    if (filters.value.status) {
      result = result.filter(s => s.metrics.status === filters.value.status);
    }

    return result;
  });

  /**
   * 載入所有日用品
   */
  async function loadSupplies(): Promise<void> {
    try {
      loading.value = true;
      error.value = null;
      supplies.value = await dailySupplyRepository.getAll();
    } catch (err) {
      error.value = err instanceof Error ? err.message : '載入日用品失敗';
      console.error('Failed to load supplies:', err);
    } finally {
      loading.value = false;
    }
  }

  /**
   * 新增日用品
   */
  async function createSupply(input: CreateDailySupplyInput): Promise<number | null> {
    try {
      loading.value = true;
      error.value = null;

      const id = await dailySupplyRepository.create(input);
      await loadSupplies(); // 重新載入清單
      return id ?? null;
    } catch (err) {
      error.value = err instanceof Error ? err.message : '新增日用品失敗';
      console.error('Failed to create supply:', err);
      return null;
    } finally {
      loading.value = false;
    }
  }

  /**
   * 更新日用品
   */
  async function updateSupply(id: number, updates: UpdateDailySupplyInput): Promise<boolean> {
    try {
      loading.value = true;
      error.value = null;

      await dailySupplyRepository.update(id, updates);
      await loadSupplies(); // 重新載入清單
      return true;
    } catch (err) {
      error.value = err instanceof Error ? err.message : '更新日用品失敗';
      console.error('Failed to update supply:', err);
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * 刪除日用品
   */
  async function deleteSupply(id: number): Promise<boolean> {
    try {
      loading.value = true;
      error.value = null;

      await dailySupplyRepository.delete(id);
      await loadSupplies(); // 重新載入清單
      return true;
    } catch (err) {
      error.value = err instanceof Error ? err.message : '刪除日用品失敗';
      console.error('Failed to delete supply:', err);
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * 設定過濾條件
   */
  function setFilters(newFilters: DailySupplyFilters): void {
    filters.value = newFilters;
  }

  /**
   * 清除過濾條件
   */
  function clearFilters(): void {
    filters.value = {};
  }

  return {
    // State
    supplies,
    loading,
    error,
    filters,
    // Computed
    suppliesWithMetrics,
    filteredSupplies,
    // Actions
    loadSupplies,
    createSupply,
    updateSupply,
    deleteSupply,
    setFilters,
    clearFilters
  };
}
