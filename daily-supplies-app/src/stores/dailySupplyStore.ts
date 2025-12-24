// src/stores/dailySupplyStore.ts
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { dailySupplyRepository } from '@/db';
import type { DailySupply, CreateDailySupplyInput, UpdateDailySupplyInput } from '@/types';
import { useCategoryStore } from './categoryStore';

export const useDailySupplyStore = defineStore('dailySupply', () => {
  // State
  const supplies = ref<DailySupply[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const filteredSupplies = computed(() => {
    const categoryStore = useCategoryStore();
    const selectedCategoryId = categoryStore.selectedCategoryId;
    
    if (selectedCategoryId === undefined || selectedCategoryId === null) {
      return supplies.value;
    }
    
    return supplies.value.filter(supply => supply.categoryId === selectedCategoryId);
  });

  const suppliesNeedingReorder = computed(() => {
    return supplies.value.filter(supply => 
      supply.currentStock !== undefined && 
      supply.reorderPoint !== undefined && 
      supply.currentStock <= supply.reorderPoint
    );
  });

  // Actions
  async function fetchSupplies() {
    try {
      loading.value = true;
      error.value = null;
      supplies.value = await dailySupplyRepository.getAll();
    } catch (e) {
      error.value = e instanceof Error ? e.message : '載入物品清單失敗';
      console.error('載入物品清單錯誤:', e);
    } finally {
      loading.value = false;
    }
  }

  async function addSupply(input: CreateDailySupplyInput) {
    try {
      loading.value = true;
      error.value = null;
      const id = await dailySupplyRepository.create(input);
      
      // 重新載入清單
      await fetchSupplies();
      
      return id;
    } catch (e) {
      error.value = e instanceof Error ? e.message : '新增物品失敗';
      console.error('新增物品錯誤:', e);
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function updateSupply(id: number, input: UpdateDailySupplyInput) {
    try {
      loading.value = true;
      error.value = null;
      await dailySupplyRepository.update(id, input);
      
      // 重新載入清單
      await fetchSupplies();
    } catch (e) {
      error.value = e instanceof Error ? e.message : '更新物品失敗';
      console.error('更新物品錯誤:', e);
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function deleteSupply(id: number) {
    try {
      loading.value = true;
      error.value = null;
      await dailySupplyRepository.delete(id);
      
      // 從本地陣列移除
      supplies.value = supplies.value.filter(s => s.id !== id);
    } catch (e) {
      error.value = e instanceof Error ? e.message : '刪除物品失敗';
      console.error('刪除物品錯誤:', e);
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function adjustSupplyStock(id: number, newStock: number) {
    try {
      loading.value = true;
      error.value = null;
      await dailySupplyRepository.update(id, { currentStock: newStock });
      
      // 更新本地陣列中的庫存
      const supply = supplies.value.find(s => s.id === id);
      if (supply) {
        supply.currentStock = newStock;
        supply.updatedAt = new Date();
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : '調整庫存失敗';
      console.error('調整庫存錯誤:', e);
      throw e;
    } finally {
      loading.value = false;
    }
  }

  return {
    // State
    supplies,
    loading,
    error,
    
    // Getters
    filteredSupplies,
    suppliesNeedingReorder,
    
    // Actions
    fetchSupplies,
    addSupply,
    updateSupply,
    deleteSupply,
    adjustSupplyStock
  };
});
