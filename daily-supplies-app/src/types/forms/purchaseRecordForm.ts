// src/types/forms/purchaseRecordForm.ts

/**
 * 新增購買記錄表單的輸入資料
 */
export interface CreatePurchaseRecordInput {
  dailySupplyId: number;
  purchaseDate: Date;
  quantity: number;        // 必須 > 0
  actualCost: number;      // 必須 > 0
}

/**
 * 表單預設值（需動態產生，依賴當前選擇的日用品）
 */
export const DEFAULT_PURCHASE_RECORD_INPUT: Omit<CreatePurchaseRecordInput, 'dailySupplyId' | 'actualCost'> = {
  purchaseDate: new Date(),  // 預設當日
  quantity: 1                // 預設數量 1
};
