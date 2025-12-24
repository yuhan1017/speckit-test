// src/types/category.ts

/**
 * 分類實體
 * 用途：組織日用品的分類體系
 */
export interface Category {
  // 主鍵
  id?: number;  // IndexedDB 自動遞增 ID

  // 屬性
  name: string;                    // 分類名稱
  description?: string;            // 分類說明
  isDefault: boolean;              // 是否為系統預設分類（不可刪除）

  // 系統自動管理
  createdAt: Date;                 // 建立時間
}

/**
 * 新增分類輸入
 */
export interface CreateCategoryInput {
  name: string;
  description?: string;
  isDefault: boolean;
}

/**
 * 預設分類清單
 * 系統初始化時會自動建立這些分類
 */
export const DEFAULT_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: '清潔用品', isDefault: true, createdAt: new Date() },
  { name: '個人衛生', isDefault: true, createdAt: new Date() },
  { name: '食品', isDefault: true, createdAt: new Date() }
];

/**
 * 分類資料驗證規則
 */
export interface CategoryValidation {
  name: {
    required: true;
    minLength: 1;
    maxLength: 50;
    unique: true;  // 分類名稱不可重複
  };
}
