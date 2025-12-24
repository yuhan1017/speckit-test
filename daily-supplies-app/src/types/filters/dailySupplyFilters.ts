// src/types/filters/dailySupplyFilters.ts

/**
 * 日用品清單過濾條件
 */
export interface DailySupplyFilters {
  categoryId?: number;           // 依分類篩選（undefined = 全部分類）
  isConsumable?: boolean;        // 依是否為消耗品篩選
  searchKeyword?: string;        // 關鍵字搜尋（搜尋名稱、品牌）
  status?: 'depleted' | 'need-restock' | 'running-low' | 'normal';  // 依狀態篩選
}

/**
 * 排序選項
 */
export interface SortOptions {
  field: 'name' | 'remainingDays' | 'remainingPercentage' | 'lastPurchaseDate';
  order: 'asc' | 'desc';
}

/**
 * 預設排序：依剩餘天數升序（最緊急的在前）
 */
export const DEFAULT_SORT_OPTIONS: SortOptions = {
  field: 'remainingDays',
  order: 'asc'
};
