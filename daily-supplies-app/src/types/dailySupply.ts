// src/types/dailySupply.ts
export interface DailySupply {
  // === 系統欄位 ===
  id: number;                    // 主鍵，自動遞增
  createdAt: Date;               // 建立時間
  updatedAt: Date;               // 最後更新時間
  
  // === 必填欄位 ===
  name: string;                  // 物品名稱，例如「牙膏」
  categoryId: number;            // 類別 ID（外鍵，關聯 Category.id）
  isConsumable: boolean;         // 是否為消耗品
  
  // === 庫存管理欄位 ===
  currentStock: number;          // 目前庫存數量，預設 0
  reorderPoint: number;          // 補貨點，預設 1
  
  // === 選填欄位 ===
  budget?: number;               // 預算金額
  brand?: string;                // 品牌，例如「高露潔」
  specification?: string;        // 規格，例如「120g」
  purchaseDate?: string;         // 購買日期，ISO 8601 格式（YYYY-MM-DD）
  notes?: string;                // 備註，例如「薄荷口味」
}

// 建立物品時的輸入型別（排除系統欄位）
export type CreateDailySupplyInput = Omit<DailySupply, 'id' | 'createdAt' | 'updatedAt'>;

// 更新物品時的輸入型別（部分欄位可選）
export type UpdateDailySupplyInput = Partial<Omit<DailySupply, 'id' | 'createdAt' | 'updatedAt'>>;
