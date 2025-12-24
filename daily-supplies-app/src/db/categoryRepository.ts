// src/db/categoryRepository.ts
import { db } from './schema';
import type { Category, CreateCategoryInput } from '@/types';

/**
 * 預設類別清單（符合 FR-013 需求）
 */
const DEFAULT_CATEGORIES: CreateCategoryInput[] = [
  { name: '衛浴用品', isDefault: true, description: '牙膏、洗髮精、肥皂等' },
  { name: '清潔用品', isDefault: true, description: '洗衣精、清潔劑、抹布等' },
  { name: '食品', isDefault: true, description: '調味料、罐頭、零食等' },
  { name: '其他', isDefault: true, description: '其他日用品' }
];

/**
 * Category Repository - 處理類別資料的 CRUD 操作
 */
export const categoryRepository = {
  /**
   * 初始化預設類別（僅在首次使用時）
   */
  async initializeDefaults(): Promise<void> {
    const existingCount = await db.categories.count();
    
    // 如果資料庫已有類別，則不重複初始化
    if (existingCount > 0) {
      return;
    }
    
    // 批次新增預設類別
    await db.categories.bulkAdd(DEFAULT_CATEGORIES as Category[]);
  },

  /**
   * 建立新類別
   */
  async create(input: CreateCategoryInput): Promise<number | undefined> {
    return await db.categories.add(input as Category);
  },

  /**
   * 取得所有類別
   */
  async getAll(): Promise<Category[]> {
    return await db.categories.toArray();
  },

  /**
   * 依 ID 取得單一類別
   */
  async getById(id: number): Promise<Category | undefined> {
    return await db.categories.get(id);
  },

  /**
   * 刪除自訂類別（預設類別不可刪除）
   */
  async delete(id: number): Promise<void> {
    const category = await db.categories.get(id);
    
    if (category && !category.isDefault) {
      await db.categories.delete(id);
    } else {
      throw new Error('預設類別不可刪除');
    }
  }
};
