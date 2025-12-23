// src/composables/useStockCalculation.ts
import { computed, type ComputedRef } from 'vue';
import type { DailySupply } from '@/types';

/**
 * 庫存計算 Composable
 * 提供補貨提醒判斷邏輯
 */
export function useStockCalculation(supply: ComputedRef<DailySupply> | DailySupply) {
  /**
   * 是否需要補貨（currentStock <= reorderPoint）
   */
  const needsReorder = computed(() => {
    const supplyData = 'value' in supply ? supply.value : supply;
    return supplyData.currentStock <= supplyData.reorderPoint;
  });

  return {
    needsReorder
  };
}
