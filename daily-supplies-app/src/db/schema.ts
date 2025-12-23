// src/db/schema.ts
import Dexie, { type EntityTable } from 'dexie';
import type { DailySupply, Category } from '@/types';

// 定義資料庫類別
export class DailySuppliesDB extends Dexie {
  // 宣告表格型別
  dailySupplies!: EntityTable<DailySupply, 'id'>;
  categories!: EntityTable<Category, 'id'>;

  constructor() {
    super('DailySuppliesDB');
    
    // 定義資料庫 schema（版本 1）
    this.version(1).stores({
      dailySupplies: '++id, name, categoryId, createdAt, currentStock, reorderPoint',
      categories: '++id, name, isDefault'
    });
    
    // 版本 2：新增 budget 欄位
    this.version(2).stores({
      dailySupplies: '++id, name, categoryId, createdAt, currentStock, reorderPoint, budget',
      categories: '++id, name, isDefault'
    });
  }
}

// 建立並匯出資料庫實例
export const db = new DailySuppliesDB();
