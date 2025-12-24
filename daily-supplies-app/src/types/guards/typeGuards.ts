// src/types/guards/typeGuards.ts

import type { DailySupply } from '../dailySupply';
import type { PurchaseRecord } from '../purchaseRecord';
import type { Category } from '../category';

/**
 * 型別守衛：檢查物件是否為 DailySupply
 */
export function isDailySupply(obj: unknown): obj is DailySupply {
  if (typeof obj !== 'object' || obj === null) return false;
  
  const supply = obj as DailySupply;
  
  return (
    typeof supply.name === 'string' &&
    typeof supply.categoryId === 'number' &&
    typeof supply.isConsumable === 'boolean' &&
    typeof supply.budget === 'number' &&
    typeof supply.usageDays === 'number' &&
    supply.createdAt instanceof Date &&
    supply.updatedAt instanceof Date
  );
}

/**
 * 型別守衛：檢查物件是否為 PurchaseRecord
 */
export function isPurchaseRecord(obj: unknown): obj is PurchaseRecord {
  if (typeof obj !== 'object' || obj === null) return false;
  
  const record = obj as PurchaseRecord;
  
  return (
    typeof record.dailySupplyId === 'number' &&
    record.purchaseDate instanceof Date &&
    typeof record.quantity === 'number' &&
    typeof record.actualCost === 'number' &&
    record.createdAt instanceof Date
  );
}

/**
 * 型別守衛：檢查物件是否為 Category
 */
export function isCategory(obj: unknown): obj is Category {
  if (typeof obj !== 'object' || obj === null) return false;
  
  const category = obj as Category;
  
  return (
    typeof category.name === 'string' &&
    typeof category.isDefault === 'boolean' &&
    category.createdAt instanceof Date
  );
}
