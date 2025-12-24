// src/utils/validation.ts

/**
 * 表單驗證工具函式
 */

/**
 * 驗證數字是否為正數（> 0）
 * @param value 要驗證的值
 * @returns 是否有效
 */
export function validatePositiveNumber(value: number): boolean {
  return typeof value === 'number' && !isNaN(value) && value > 0;
}

/**
 * 驗證數字是否為正整數（> 0 且為整數）
 * @param value 要驗證的值
 * @returns 是否有效
 */
export function validatePositiveInteger(value: number): boolean {
  return validatePositiveNumber(value) && Number.isInteger(value);
}

/**
 * 驗證字串是否非空
 * @param value 要驗證的值
 * @returns 是否有效
 */
export function validateNonEmptyString(value: string): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * 驗證日期物件是否有效
 * @param value 要驗證的值
 * @returns 是否有效
 */
export function validateDate(value: Date): boolean {
  return value instanceof Date && !isNaN(value.getTime());
}

/**
 * 驗證字串長度
 * @param value 要驗證的值
 * @param minLength 最小長度
 * @param maxLength 最大長度
 * @returns 是否有效
 */
export function validateStringLength(
  value: string,
  minLength: number = 0,
  maxLength: number = Infinity
): boolean {
  if (!validateNonEmptyString(value)) return false;
  const trimmed = value.trim();
  return trimmed.length >= minLength && trimmed.length <= maxLength;
}

/**
 * 淨化輸入文字（防止 XSS，移除前後空白）
 * @param value 要淨化的值
 * @returns 淨化後的值
 */
export function sanitizeInput(value?: string): string | undefined {
  if (!value) return undefined;

  // 移除前後空白
  let sanitized = value.trim();

  // 防止 XSS：移除 HTML 標籤和腳本
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  sanitized = sanitized.replace(/<[^>]*>/g, '');

  // 轉義特殊字元
  sanitized = sanitized
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');

  return sanitized || undefined;
}

/**
 * 淨化數字輸入
 * @param value 要淨化的值
 * @returns 淨化後的數字或 undefined
 */
export function sanitizeNumber(value: any): number | undefined {
  if (value === null || value === undefined || value === '') {
    return undefined;
  }

  const num = Number(value);
  return isNaN(num) ? undefined : num;
}

/**
 * 驗證扣除數量（檢查是否超過現有庫存）
 * @param currentStock 目前庫存
 * @param deduction 要扣除的數量
 * @returns 驗證結果
 */
export function validateDeduction(currentStock: number, deduction: number): { valid: boolean; error?: string } {
  if (deduction <= 0) {
    return { valid: false, error: '扣除數量必須大於 0' };
  }

  if (deduction > currentStock) {
    return { valid: false, error: `扣除數量不能超過目前庫存 (${currentStock})` };
  }

  return { valid: true };
}

