// src/types/purchaseRecord.ts

/**
 * 購買記錄實體
 * 用途：記錄每次購買行為的詳細資訊
 */
export interface PurchaseRecord {
  // 主鍵
  id?: number;  // IndexedDB 自動遞增 ID

  // 關聯資料（外鍵）
  dailySupplyId: number;           // 關聯的日用品 ID（外鍵 → DailySupply.id）

  // 購買資料（FR-006）
  purchaseDate: Date;              // 購買日期
  quantity: number;                // 購買數量（必須 > 0）
  actualCost: number;              // 實際成本（必須 > 0）

  // 系統自動管理
  createdAt: Date;                 // 記錄建立時間
}

/**
 * 購買記錄資料驗證規則
 */
export const PurchaseRecordValidation = {
  dailySupplyId: {
    required: true,
    validate: (id: number) => id > 0
  },
  purchaseDate: {
    required: true,
    validate: (date: Date) => date instanceof Date && !isNaN(date.getTime())
  },
  quantity: {
    required: true,
    validate: (value: number) => Number.isInteger(value) && value > 0,
    errorMessage: '購買數量必須為大於 0 的整數'
  },
  actualCost: {
    required: true,
    validate: (value: number) => value > 0,
    errorMessage: '實際成本必須大於 0'
  }
} as const;
