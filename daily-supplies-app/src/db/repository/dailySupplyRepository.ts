// src/db/repository/dailySupplyRepository.ts

import { db } from '../schema';
import type { DailySupply } from '@/types/dailySupply';

/**
 * DailySupply Repository
 * 職責：管理 DailySupply 實體的 CRUD 操作
 */
export class DailySupplyRepository {
  /**
   * 取得所有日用品
   */
  async getAll(): Promise<DailySupply[]> {
    return await db.dailySupplies.toArray();
  }

  /**
   * 根據 ID 取得單一日用品
   */
  async getById(id: number): Promise<DailySupply | undefined> {
    return await db.dailySupplies.get(id);
  }

  /**
   * 根據分類 ID 取得日用品清單
   */
  async getByCategory(categoryId: number): Promise<DailySupply[]> {
    return await db.dailySupplies
      .where('categoryId')
      .equals(categoryId)
      .toArray();
  }

  /**
   * 新增日用品
   */
  async create(supply: Omit<DailySupply, 'id' | 'createdAt' | 'updatedAt'>): Promise<number | undefined> {
    const now = new Date();
    const newSupply: Omit<DailySupply, 'id'> = {
      ...supply,
      createdAt: now,
      updatedAt: now
    };
    return await db.dailySupplies.add(newSupply as DailySupply);
  }

  /**
   * 更新日用品
   */
  async update(id: number, updates: Partial<Omit<DailySupply, 'id' | 'createdAt'>>): Promise<void> {
    const updateData = {
      ...updates,
      updatedAt: new Date()
    };
    await db.dailySupplies.update(id, updateData);
  }

  /**
   * 刪除日用品（級聯刪除關聯的購買記錄）
   */
  async delete(id: number): Promise<void> {
    await db.transaction('rw', [db.dailySupplies, db.purchaseRecords], async () => {
      // 先刪除相關的購買記錄
      await db.purchaseRecords.where('dailySupplyId').equals(id).delete();
      // 再刪除日用品本身
      await db.dailySupplies.delete(id);
    });
  }

  /**
   * 批次查詢（支援過濾條件）
   */
  async query(filters: {
    categoryId?: number;
    isConsumable?: boolean;
    searchKeyword?: string;
  }): Promise<DailySupply[]> {
    let collection = db.dailySupplies.toCollection();

    // 依分類篩選
    if (filters.categoryId !== undefined) {
      collection = db.dailySupplies.where('categoryId').equals(filters.categoryId);
    }

    // 取得結果
    let results = await collection.toArray();

    // 依是否為消耗品篩選
    if (filters.isConsumable !== undefined) {
      results = results.filter(s => s.isConsumable === filters.isConsumable);
    }

    // 關鍵字搜尋（搜尋名稱和品牌）
    if (filters.searchKeyword) {
      const keyword = filters.searchKeyword.toLowerCase();
      results = results.filter(s => 
        s.name.toLowerCase().includes(keyword) ||
        (s.brand?.toLowerCase().includes(keyword) ?? false)
      );
    }

    return results;
  }
}

// 建立並匯出單例
export const dailySupplyRepository = new DailySupplyRepository();
