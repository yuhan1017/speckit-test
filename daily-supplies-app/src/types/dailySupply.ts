// src/types/dailySupply.ts

import type { Category } from './category';
import type { PurchaseRecord } from './purchaseRecord';
import type { StockMetrics } from './stockMetrics';

/**
 * 日用品實體
 * 用途：儲存日用品基本資料與屬性
 */
export interface DailySupply {
  // 主鍵
  id?: number;  // IndexedDB 自動遞增 ID

  // 必填屬性（FR-001）
  name: string;                    // 品項名稱
  categoryId: number;              // 分類 ID（外鍵 → Category.id）
  isConsumable: boolean;           // 是否為消耗品
  budget: number;                  // 預算金額（必須 > 0）
  usageDays: number;               // 預估使用天數（必須 > 0）

  // 選填屬性
  brand?: string;                  // 品牌
  spec?: string;                   // 規格（如「200ml」）
  notes?: string;                  // 備註

  // 庫存管理屬性
  currentStock?: number;           // 當前庫存數量
  reorderPoint?: number;           // 補貨點

  // 系統自動管理
  createdAt: Date;                 // 建立時間
  updatedAt: Date;                 // 最後更新時間
}

/**
 * 帶指標的日用品（UI 層使用的完整資料結構）
 */
export interface DailySupplyWithMetrics extends DailySupply {
  metrics: StockMetrics;           // 計算得出的庫存指標
  category?: Category;             // 關聯的分類資料（可選，避免 N+1 查詢）
  purchases?: PurchaseRecord[];    // 關聯的購買記錄（可選，用於詳細檢視）
}

/**
 * 日用品資料驗證規則
 */
export const DailySupplyValidation = {
  name: {
    required: true,
    minLength: 1,
    maxLength: 100
  },
  categoryId: {
    required: true,
    validate: (id: number) => id > 0
  },
  budget: {
    required: true,
    validate: (value: number) => value > 0,
    errorMessage: '預算必須大於 0'
  },
  usageDays: {
    required: true,
    validate: (value: number) => Number.isInteger(value) && value > 0,
    errorMessage: '使用天數必須為大於 0 的整數'
  }
} as const;

/**
 * 建立日用品的輸入類型
 */
export type CreateDailySupplyInput = Omit<DailySupply, 'id' | 'createdAt' | 'updatedAt'>;

/**
 * 更新日用品的輸入類型
 */
export type UpdateDailySupplyInput = Partial<CreateDailySupplyInput>;
