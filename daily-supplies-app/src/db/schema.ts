// src/db/schema.ts

import Dexie, { type EntityTable } from 'dexie';
import type { DailySupply } from '@/types/dailySupply';
import type { PurchaseRecord } from '@/types/purchaseRecord';
import type { Category } from '@/types/category';

/**
 * IndexedDB Schema v3
 * 資料庫結構定義（遵循憲章原則 III：IndexedDB 資料持久化）
 */
export class DailySuppliesDB extends Dexie {
  // 定義表格型別
  dailySupplies!: EntityTable<DailySupply, 'id'>;
  purchaseRecords!: EntityTable<PurchaseRecord, 'id'>;
  categories!: EntityTable<Category, 'id'>;

  constructor() {
    super('DailySuppliesDB');
    
    // Schema v3 定義
    this.version(3).stores({
      // dailySupplies 表格
      // 索引：categoryId（用於分類篩選）、isConsumable（用於過濾消耗品）
      dailySupplies: '++id, categoryId, isConsumable, createdAt, updatedAt',
      
      // purchaseRecords 表格
      // 索引：dailySupplyId（用於查詢特定物品的購買記錄）、purchaseDate（用於排序）
      purchaseRecords: '++id, dailySupplyId, purchaseDate, createdAt',
      
      // categories 表格
      // 索引：name（用於唯一性檢查）、isDefault（用於區分預設與自訂分類）
      categories: '++id, name, isDefault, createdAt'
    });
  }
}

/**
 * 全域資料庫實例
 * 整個應用程式共用同一個 IndexedDB 連線
 */
export const db = new DailySuppliesDB();
