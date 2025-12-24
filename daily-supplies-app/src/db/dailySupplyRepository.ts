// src/db/dailySupplyRepository.ts
import { db } from './schema';
import type { DailySupply, CreateDailySupplyInput, UpdateDailySupplyInput } from '@/types';

/**
 * DailySupply Repository - 處理日用品資料的 CRUD 操作
 */
export const dailySupplyRepository = {
  /**
   * 建立新的日用品
   */
  async create(input: CreateDailySupplyInput): Promise<number | undefined> {
    const now = new Date();
    const supply: Omit<DailySupply, 'id'> = {
      ...input,
      createdAt: now,
      updatedAt: now
    };
    
    return await db.dailySupplies.add(supply as DailySupply);
  },

  /**
   * 更新現有的日用品
   */
  async update(id: number, input: UpdateDailySupplyInput): Promise<number> {
    const updateData = {
      ...input,
      updatedAt: new Date()
    };
    
    return await db.dailySupplies.update(id, updateData);
  },

  /**
   * 刪除日用品
   */
  async delete(id: number): Promise<void> {
    await db.dailySupplies.delete(id);
  },

  /**
   * 依 ID 取得單一日用品
   */
  async getById(id: number): Promise<DailySupply | undefined> {
    return await db.dailySupplies.get(id);
  },

  /**
   * 取得所有日用品
   */
  async getAll(): Promise<DailySupply[]> {
    return await db.dailySupplies.orderBy('createdAt').reverse().toArray();
  },

  /**
   * 依類別 ID 取得日用品
   */
  async getByCategoryId(categoryId: number): Promise<DailySupply[]> {
    return await db.dailySupplies
      .where('categoryId')
      .equals(categoryId)
      .sortBy('createdAt');
  },

  /**
   * 檢查是否有同名物品（用於顯示警告）
   */
  async hasDuplicateName(name: string, excludeId?: number): Promise<boolean> {
    const trimmedName = name.trim();
    const duplicates = await db.dailySupplies
      .where('name')
      .equals(trimmedName)
      .toArray();
    
    if (excludeId) {
      return duplicates.some(item => item.id !== excludeId);
    }
    
    return duplicates.length > 0;
  }
};
