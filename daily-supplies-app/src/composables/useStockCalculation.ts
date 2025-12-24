// src/composables/useStockCalculation.ts

import type { DailySupply, PurchaseRecord, StockMetrics, StockStatus } from '@/types';
import { daysBetween, getTodayMidnight } from '@/utils/dateCalculation';

/**
 * 庫存計算 Composable
 * 職責：計算日用品的庫存指標（平行消耗模型）
 */
export function useStockCalculation() {
  /**
   * 計算單一日用品的庫存指標
   * @param supply 日用品資料
   * @param purchases 該日用品的所有購買記錄
   * @returns 庫存指標
   */
  function calculateMetrics(supply: DailySupply, purchases: PurchaseRecord[]): StockMetrics {
    const today = getTodayMidnight();

    // Edge case: 沒有購買記錄
    if (purchases.length === 0) {
      return {
        totalAvailableDays: 0,
        consumedDays: 0,
        remainingDays: 0,
        remainingPercentage: 0,
        dailyBudget: supply.budget / supply.usageDays,
        dailyActualCost: 0,
        status: 'normal',
        lastPurchaseDate: null
      };
    }

    // 平行消耗模型：totalDays = Σ(usageDays × quantity)
    let totalAvailableDays = 0;
    let totalActualCost = 0;
    let earliestPurchaseDate: Date | null = null;
    let latestPurchaseDate: Date | null = null;

    for (const purchase of purchases) {
      const purchaseDays = supply.usageDays * purchase.quantity;
      totalAvailableDays += purchaseDays;
      totalActualCost += purchase.actualCost;

      const purchaseDate = new Date(purchase.purchaseDate);
      if (!earliestPurchaseDate || purchaseDate < earliestPurchaseDate) {
        earliestPurchaseDate = purchaseDate;
      }
      if (!latestPurchaseDate || purchaseDate > latestPurchaseDate) {
        latestPurchaseDate = purchaseDate;
      }
    }

    // consumedDays = today - earliest purchase
    const consumedDays = earliestPurchaseDate
      ? daysBetween(earliestPurchaseDate, today)
      : 0;

    // remainingDays = total - consumed
    const remainingDays = totalAvailableDays - consumedDays;

    // remainingPercentage = (remaining / total) × 100
    const remainingPercentage = totalAvailableDays > 0
      ? Math.round((remainingDays / totalAvailableDays) * 100)
      : 0;

    // 每日實際成本（加權平均）= Σ(actualCost) ÷ Σ(usageDays × quantity)
    const dailyActualCost = totalAvailableDays > 0
      ? totalActualCost / totalAvailableDays
      : 0;

    // 每日預算成本
    const dailyBudget = supply.budget / supply.usageDays;

    // 狀態判斷（優先級：depleted > need-restock > running-low > normal）
    const status = determineStatus(remainingDays, remainingPercentage);

    return {
      totalAvailableDays,
      consumedDays,
      remainingDays,
      remainingPercentage,
      dailyBudget,
      dailyActualCost,
      status,
      lastPurchaseDate: latestPurchaseDate || null
    };
  }

  /**
   * 批次計算多個日用品的指標
   * @param supplies 日用品陣列
   * @param purchaseMap 購買記錄 Map (key: dailySupplyId, value: PurchaseRecord[])
   * @returns 指標 Map (key: dailySupplyId, value: StockMetrics)
   */
  function calculateBatchMetrics(
    supplies: DailySupply[],
    purchaseMap: Map<number, PurchaseRecord[]>
  ): Map<number, StockMetrics> {
    const metricsMap = new Map<number, StockMetrics>();

    for (const supply of supplies) {
      if (supply.id) {
        const purchases = purchaseMap.get(supply.id) || [];
        const metrics = calculateMetrics(supply, purchases);
        metricsMap.set(supply.id, metrics);
      }
    }

    return metricsMap;
  }

  /**
   * 計算每日實際成本（加權平均）
   * @param purchases 購買記錄
   * @param usageDays 單次預估使用天數
   * @returns 每日實際成本
   */
  function calculateDailyActualCost(purchases: PurchaseRecord[], usageDays: number): number {
    if (purchases.length === 0) return 0;

    let totalCost = 0;
    let totalDays = 0;

    for (const purchase of purchases) {
      totalCost += purchase.actualCost;
      totalDays += usageDays * purchase.quantity;
    }

    return totalDays > 0 ? totalCost / totalDays : 0;
  }

  /**
   * 判斷庫存狀態（優先級規則）
   * @param remainingDays 剩餘天數
   * @param remainingPercentage 剩餘百分比
   * @param totalDays 總可用天數
   * @returns 狀態
   */
  function determineStatus(
    remainingDays: number,
    remainingPercentage: number
  ): StockStatus {
    // P1: 已用完（剩餘天數 < 0）
    if (remainingDays < 0) {
      return 'depleted';
    }

    // P2: 需要補充（剩餘 ≤ 20%）
    if (remainingPercentage <= 20) {
      return 'need-restock';
    }

    // P3: 即將用完（剩餘 ≤ 7 天）
    if (remainingDays <= 7) {
      return 'running-low';
    }

    // P4: 正常
    return 'normal';
  }

  return {
    calculateMetrics,
    calculateBatchMetrics,
    calculateDailyActualCost,
    determineStatus
  };
}

