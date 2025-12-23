// src/utils/constants.ts

/**
 * 預設類別名稱（符合 FR-013 需求）
 */
export const DEFAULT_CATEGORY_NAMES = [
  '衛浴用品',
  '清潔用品',
  '食品',
  '其他'
] as const;

/**
 * 預設庫存數量
 */
export const DEFAULT_STOCK = 0;

/**
 * 預設補貨點
 */
export const DEFAULT_REORDER_POINT = 1;

/**
 * 欄位長度限制
 */
export const FIELD_LENGTH_LIMITS = {
  name: { min: 1, max: 100 },
  brand: { max: 50 },
  specification: { max: 100 },
  notes: { max: 500 }
} as const;
