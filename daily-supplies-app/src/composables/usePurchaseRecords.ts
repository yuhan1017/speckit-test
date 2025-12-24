// src/composables/usePurchaseRecords.ts

import { ref } from 'vue';
import type { PurchaseRecord } from '@/types/purchaseRecord';
import type { CreatePurchaseRecordInput } from '@/types/forms/purchaseRecordForm';
import { purchaseRecordRepository } from '@/db/repository/purchaseRecordRepository';

/**
 * 購買記錄管理 Composable
 * 職責：管理購買記錄的 CRUD 操作
 */
export function usePurchaseRecords() {
  const loading = ref(false);
  const error = ref<string | null>(null);

  /**
   * 取得特定日用品的所有購買記錄
   */
  async function getPurchasesBySupplyId(dailySupplyId: number): Promise<PurchaseRecord[]> {
    try {
      loading.value = true;
      error.value = null;
      return await purchaseRecordRepository.getByDailySupplyId(dailySupplyId, 'asc');
    } catch (err) {
      error.value = err instanceof Error ? err.message : '載入購買記錄失敗';
      console.error('Failed to load purchase records:', err);
      return [];
    } finally {
      loading.value = false;
    }
  }

  /**
   * 新增購買記錄
   */
  async function createPurchase(input: CreatePurchaseRecordInput): Promise<number | null> {
    try {
      loading.value = true;
      error.value = null;

      const id = await purchaseRecordRepository.create(input);
      return id ?? null;
    } catch (err) {
      error.value = err instanceof Error ? err.message : '新增購買記錄失敗';
      console.error('Failed to create purchase record:', err);
      return null;
    } finally {
      loading.value = false;
    }
  }

  /**
   * 更新購買記錄
   */
  async function updatePurchase(
    id: number,
    updates: Partial<Omit<PurchaseRecord, 'id' | 'createdAt'>>
  ): Promise<boolean> {
    try {
      loading.value = true;
      error.value = null;

      await purchaseRecordRepository.update(id, updates);
      return true;
    } catch (err) {
      error.value = err instanceof Error ? err.message : '更新購買記錄失敗';
      console.error('Failed to update purchase record:', err);
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * 刪除購買記錄
   */
  async function deletePurchase(id: number): Promise<boolean> {
    try {
      loading.value = true;
      error.value = null;

      await purchaseRecordRepository.delete(id);
      return true;
    } catch (err) {
      error.value = err instanceof Error ? err.message : '刪除購買記錄失敗';
      console.error('Failed to delete purchase record:', err);
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * 批次取得多個日用品的購買記錄
   */
  async function getBatchPurchases(dailySupplyIds: number[]): Promise<Map<number, PurchaseRecord[]>> {
    try {
      loading.value = true;
      error.value = null;

      return await purchaseRecordRepository.getBatchByDailySupplyIds(dailySupplyIds);
    } catch (err) {
      error.value = err instanceof Error ? err.message : '批次載入購買記錄失敗';
      console.error('Failed to batch load purchase records:', err);
      return new Map();
    } finally {
      loading.value = false;
    }
  }

  return {
    loading,
    error,
    getPurchasesBySupplyId,
    createPurchase,
    updatePurchase,
    deletePurchase,
    getBatchPurchases
  };
}
