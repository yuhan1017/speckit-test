// src/utils/dateCalculation.ts

/**
 * 日期計算工具函式
 * 使用原生 JavaScript Date API（零依賴）
 */

/**
 * 計算兩個日期之間的天數差
 * @param startDate 起始日期
 * @param endDate 結束日期
 * @returns 天數差（可能為負數）
 */
export function daysBetween(startDate: Date, endDate: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const startMidnight = getTodayMidnight(startDate);
  const endMidnight = getTodayMidnight(endDate);
  
  const diffMs = endMidnight.getTime() - startMidnight.getTime();
  return Math.floor(diffMs / msPerDay);
}

/**
 * 取得某日期的午夜時間（00:00:00）
 * 用於確保日期比較時忽略時分秒
 */
export function getTodayMidnight(date: Date = new Date()): Date {
  const midnight = new Date(date);
  midnight.setHours(0, 0, 0, 0);
  return midnight;
}

/**
 * 檢查日期是否為未來日期
 * @param date 要檢查的日期
 * @returns true 表示是未來日期
 */
export function isFutureDate(date: Date): boolean {
  const today = getTodayMidnight();
  const checkDate = getTodayMidnight(date);
  return checkDate.getTime() > today.getTime();
}

/**
 * 格式化日期為 YYYY-MM-DD
 * @param date 日期物件
 * @returns 格式化後的日期字串
 */
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 解析 YYYY-MM-DD 格式的日期字串
 * @param dateString 日期字串
 * @returns 日期物件
 */
export function parseDate(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map(Number);
  if (year === undefined || month === undefined || day === undefined) {
    throw new Error('無效的日期格式');
  }
  return new Date(year, month - 1, day);
}
