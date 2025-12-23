// src/composables/useDailySupplies.ts
import { useDailySupplyStore } from '@/stores/dailySupplyStore';
import { dailySupplyRepository } from '@/db';
import type { CreateDailySupplyInput, UpdateDailySupplyInput } from '@/types';
import { DEFAULT_STOCK, DEFAULT_REORDER_POINT } from '@/utils/constants';

/**
 * 日用品管理 Composable
 * 提供物品的 CRUD 操作與重複名稱檢查
 */
export function useDailySupplies() {
  const store = useDailySupplyStore();

  /**
   * 建立新物品（套用預設值）
   */
  async function createSupply(input: CreateDailySupplyInput) {
    const supplyData: CreateDailySupplyInput = {
      ...input,
      currentStock: input.currentStock ?? DEFAULT_STOCK,
      reorderPoint: input.reorderPoint ?? DEFAULT_REORDER_POINT
    };
    
    return await store.addSupply(supplyData);
  }

  /**
   * 更新物品
   */
  async function updateSupply(id: number, input: UpdateDailySupplyInput) {
    return await store.updateSupply(id, input);
  }

  /**
   * 刪除物品
   */
  async function deleteSupply(id: number) {
    return await store.deleteSupply(id);
  }

  /**
   * 載入所有物品
   */
  async function loadSupplies() {
    return await store.fetchSupplies();
  }

  /**
   * 檢查是否有同名物品（用於顯示警告）
   */
  async function checkDuplicateName(name: string, excludeId?: number): Promise<boolean> {
    return await dailySupplyRepository.hasDuplicateName(name, excludeId);
  }

  /**
   * 調整庫存數量
   */
  async function adjustStock(id: number, newStock: number) {
    return await store.adjustSupplyStock(id, newStock);
  }

  return {
    createSupply,
    updateSupply,
    deleteSupply,
    loadSupplies,
    checkDuplicateName,
    adjustStock,
    
    // 直接暴露 store 屬性供元件使用
    supplies: () => store.supplies,
    filteredSupplies: () => store.filteredSupplies,
    loading: () => store.loading,
    error: () => store.error
  };
}
