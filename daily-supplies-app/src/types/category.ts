// src/types/category.ts
export interface Category {
  // === 系統欄位 ===
  id: number;                    // 主鍵，自動遞增
  
  // === 必填欄位 ===
  name: string;                  // 類別名稱，例如「衛浴用品」
  isDefault: boolean;            // 是否為預設類別
  
  // === 選填欄位 ===
  description?: string;          // 類別描述
  icon?: string;                 // 圖示名稱或路徑
}

// 建立類別時的輸入型別（排除系統欄位）
export type CreateCategoryInput = Omit<Category, 'id'>;
