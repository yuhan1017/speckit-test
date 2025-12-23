// src/composables/useCategories.ts
import { useCategoryStore } from '@/stores/categoryStore';
import type { CreateCategoryInput } from '@/types';

/**
 * 類別管理 Composable
 * 提供類別的載入與新增操作
 */
export function useCategories() {
  const store = useCategoryStore();

  /**
   * 載入所有類別
   */
  async function loadCategories() {
    return await store.fetchCategories();
  }

  /**
   * 建立新類別（自訂類別）
   */
  async function createCategory(input: CreateCategoryInput) {
    return await store.addCategory(input);
  }

  /**
   * 設定選中的類別（用於篩選）
   */
  function selectCategory(categoryId: number | undefined) {
    store.setSelectedCategory(categoryId);
  }

  return {
    loadCategories,
    createCategory,
    selectCategory,
    
    // 直接暴露 store 屬性供元件使用
    categories: () => store.categories,
    selectedCategoryId: () => store.selectedCategoryId,
    loading: () => store.loading,
    error: () => store.error
  };
}
