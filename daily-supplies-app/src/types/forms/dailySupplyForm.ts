// src/types/forms/dailySupplyForm.ts

/**
 * 新增日用品表單的輸入資料
 */
export interface CreateDailySupplyInput {
  name: string;
  categoryId: number;
  isConsumable: boolean;
  budget: number;         // 必須 > 0
  usageDays: number;      // 必須 > 0
  brand?: string;
  spec?: string;
  notes?: string;
}

/**
 * 表單預設值
 */
export const DEFAULT_DAILY_SUPPLY_INPUT: CreateDailySupplyInput = {
  name: '',
  categoryId: 0,  // 需使用者選擇
  isConsumable: true,
  budget: 0,
  usageDays: 30,  // 預設 30 天
  brand: undefined,
  spec: undefined,
  notes: undefined
};

/**
 * 編輯日用品表單的輸入資料
 */
export type UpdateDailySupplyInput = Partial<CreateDailySupplyInput>;
