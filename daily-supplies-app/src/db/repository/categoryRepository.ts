// src/db/repository/categoryRepository.ts

import { db } from '../schema';
import type { Category } from '@/types/category';
import { DEFAULT_CATEGORIES } from '@/types/category';

/**
 * Category Repository
 * 職責：管理 Category 實體的 CRUD 操作
 */
export class CategoryRepository {
  /**
   * 取得所有分類
   */
  async getAll(): Promise<Category[]> {
    return await db.categories.toArray();
  }

  /**
   * 根據 ID 取得單一分類
   */
  async getById(id: number): Promise<Category | undefined> {
    return await db.categories.get(id);
  }

  /**
   * 根據名稱取得分類
   */
  async getByName(name: string): Promise<Category | undefined> {
    return await db.categories.where('name').equals(name).first();
  }

  /**
   * 新增分類
   */
  async create(category: Omit<Category, 'id'>): Promise<number | undefined> {
    // 檢查名稱是否已存在
    const existing = await this.getByName(category.name);
    if (existing) {
      throw new Error(`分類名稱「${category.name}」已存在`);
    }

    return await db.categories.add(category as Category);
  }

  /**
   * 刪除分類（僅允許刪除非預設分類）
   */
  async delete(id: number): Promise<void> {
    const category = await this.getById(id);
    if (!category) {
      throw new Error('分類不存在');
    }

    if (category.isDefault) {
      throw new Error('無法刪除系統預設分類');
    }

    // 檢查是否有日用品使用此分類
    const suppliesCount = await db.dailySupplies
      .where('categoryId')
      .equals(id)
      .count();

    if (suppliesCount > 0) {
      throw new Error(`此分類下有 ${suppliesCount} 個日用品，無法刪除`);
    }

    await db.categories.delete(id);
  }

  /**
   * 初始化預設分類
   * 僅在資料庫首次使用時呼叫
   */
  async initializeDefaults(): Promise<void> {
    const count = await db.categories.count();
    
    // 如果已有分類，不重複初始化
    if (count > 0) {
      return;
    }

    // 新增預設分類
    for (const category of DEFAULT_CATEGORIES) {
      await db.categories.add(category as Category);
    }
  }
}

// 建立並匯出單例
export const categoryRepository = new CategoryRepository();
