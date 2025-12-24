// src/types/stockMetrics.ts

/**
 * 庫存狀態類型
 * 按優先級排序（優先級遞減）
 */
export type StockStatus = 'depleted' | 'need-restock' | 'running-low' | 'normal';

/**
 * 庫存指標
 * 用途：從 DailySupply + PurchaseRecord 計算得出的即時庫存狀態
 */
export interface StockMetrics {
  // 天數計算（FR-011, FR-012, FR-013）
  totalAvailableDays: number;      // 累計可用天數 = Σ(使用天數 × 購買數量)
  consumedDays: number;            // 已消耗天數 = 當前日期 - 最早購買日期
  remainingDays: number;           // 剩餘可用天數 = 累計 - 已消耗
  remainingPercentage: number;     // 剩餘比例 = (剩餘 / 累計) × 100%

  // 成本計算（FR-005）
  dailyBudget: number;             // 日預算 = 預算 ÷ 使用天數
  dailyActualCost: number;         // 日實際成本 = Σ(實際成本) ÷ Σ(可用天數) (加權平均)

  // 狀態判定（FR-021）
  status: StockStatus;             // 狀態標籤（按優先級判定）
  lastPurchaseDate: Date | null;   // 最近一次購買日期
}

/**
 * 狀態判定邏輯（優先級遞減）
 * 當多個條件同時滿足時，只顯示優先級最高的狀態
 */
export const StatusDeterminationRules = {
  depleted: {
    priority: 1,
    condition: (metrics: Pick<StockMetrics, 'remainingDays'>) => metrics.remainingDays < 0
  },
  'need-restock': {
    priority: 2,
    condition: (metrics: Pick<StockMetrics, 'remainingPercentage'>) => metrics.remainingPercentage <= 20
  },
  'running-low': {
    priority: 3,
    condition: (metrics: Pick<StockMetrics, 'remainingDays'>) => metrics.remainingDays <= 7
  },
  normal: {
    priority: 4,
    condition: () => true  // 預設狀態
  }
} as const;
