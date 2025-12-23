// src/stores/categoryStore.ts
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { categoryRepository } from '@/db';
import type { Category, CreateCategoryInput } from '@/types';

export const useCategoryStore = defineStore('category', () => {
  // State
  const categories = ref<Category[]>([]);
  const selectedCategoryId = ref<number | undefined>(undefined);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Actions
  async function fetchCategories() {
    try {
      loading.value = true;
      error.value = null;
      
      // 確保預設類別已初始化
      await categoryRepository.initializeDefaults();
      
      // 載入所有類別
      categories.value = await categoryRepository.getAll();
    } catch (e) {
      error.value = e instanceof Error ? e.message : '載入類別失敗';
      console.error('載入類別錯誤:', e);
    } finally {
      loading.value = false;
    }
  }

  async function addCategory(input: CreateCategoryInput) {
    try {
      loading.value = true;
      error.value = null;
      const id = await categoryRepository.create(input);
      
      // 重新載入清單
      await fetchCategories();
      
      return id;
    } catch (e) {
      error.value = e instanceof Error ? e.message : '新增類別失敗';
      console.error('新增類別錯誤:', e);
      throw e;
    } finally {
      loading.value = false;
    }
  }

  function setSelectedCategory(categoryId: number | undefined) {
    selectedCategoryId.value = categoryId;
  }

  return {
    // State
    categories,
    selectedCategoryId,
    loading,
    error,
    
    // Actions
    fetchCategories,
    addCategory,
    setSelectedCategory
  };
});
