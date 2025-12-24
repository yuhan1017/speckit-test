// src/db/repository/purchaseRecordRepository.ts

import { db } from '../schema';
import type { PurchaseRecord } from '@/types/purchaseRecord';

/**
 * PurchaseRecord Repository
 * 職責：管理 PurchaseRecord 實體的 CRUD 操作
 */
export class PurchaseRecordRepository {
  /**
   * 取得所有購買記錄
   */
  async getAll(): Promise<PurchaseRecord[]> {
    return await db.purchaseRecords.toArray();
  }

  /**
   * 根據 ID 取得單一購買記錄
   */
  async getById(id: number): Promise<PurchaseRecord | undefined> {
    return await db.purchaseRecords.get(id);
  }

  /**
   * 取得特定日用品的所有購買記錄（按日期排序）
   */
  async getByDailySupplyId(
    dailySupplyId: number,
    sortOrder: 'asc' | 'desc' = 'asc'
  ): Promise<PurchaseRecord[]> {
    const records = await db.purchaseRecords
      .where('dailySupplyId')
      .equals(dailySupplyId)
      .toArray();

    // 排序
    return records.sort((a, b) => {
      const dateA = a.purchaseDate.getTime();
      const dateB = b.purchaseDate.getTime();
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }

  /**
   * 新增購買記錄
   */
  async create(record: Omit<PurchaseRecord, 'id' | 'createdAt'>): Promise<number | undefined> {
    const newRecord: Omit<PurchaseRecord, 'id'> = {
      ...record,
      createdAt: new Date()
    };
    return await db.purchaseRecords.add(newRecord as PurchaseRecord);
  }

  /**
   * 更新購買記錄
   */
  async update(id: number, updates: Partial<Omit<PurchaseRecord, 'id' | 'createdAt'>>): Promise<void> {
    await db.purchaseRecords.update(id, updates);
  }

  /**
   * 刪除購買記錄
   */
  async delete(id: number): Promise<void> {
    await db.purchaseRecords.delete(id);
  }

  /**
   * 批次取得多個日用品的購買記錄
   * @returns Map<dailySupplyId, PurchaseRecord[]>
   */
  async getBatchByDailySupplyIds(dailySupplyIds: number[]): Promise<Map<number, PurchaseRecord[]>> {
    const records = await db.purchaseRecords
      .where('dailySupplyId')
      .anyOf(dailySupplyIds)
      .toArray();

    // 組織成 Map
    const recordsMap = new Map<number, PurchaseRecord[]>();
    for (const record of records) {
      const existing = recordsMap.get(record.dailySupplyId) ?? [];
      existing.push(record);
      recordsMap.set(record.dailySupplyId, existing);
    }

    return recordsMap;
  }
}

// 建立並匯出單例
export const purchaseRecordRepository = new PurchaseRecordRepository();
