// src/composables/useFormValidation.ts

import { ref } from 'vue';
import type { CreatePurchaseRecordInput } from '@/types/forms/purchaseRecordForm';
import { validatePositiveInteger, validatePositiveNumber, validateDate } from '@/utils/validation';
import { isFutureDate, formatDate } from '@/utils/dateCalculation';

/**
 * 表單驗證 Composable
 * 職責：驗證購買表單和日用品表單的輸入
 */
export function useFormValidation() {
  const errors = ref<Record<string, string>>({});
  const warnings = ref<Record<string, string>>({});

  /**
   * 驗證購買記錄表單
   */
  function validatePurchaseForm(input: CreatePurchaseRecordInput): boolean {
    errors.value = {};
    warnings.value = {};

    let isValid = true;

    // 驗證購買數量
    if (!validatePositiveInteger(input.quantity)) {
      errors.value.quantity = '購買數量必須為大於 0 的整數';
      isValid = false;
    }

    // 驗證實際成本
    if (!validatePositiveNumber(input.actualCost)) {
      errors.value.actualCost = '實際成本必須大於 0';
      isValid = false;
    }

    // 驗證購買日期
    if (!validateDate(input.purchaseDate)) {
      errors.value.purchaseDate = '購買日期無效';
      isValid = false;
    } else {
      // 檢查是否為未來日期（警告但允許儲存）
      if (isFutureDate(input.purchaseDate)) {
        warnings.value.purchaseDate = `您填寫的是未來日期 (${formatDate(input.purchaseDate)})，請確認`;
      }
    }

    return isValid;
  }

  /**
   * 清除驗證錯誤
   */
  function clearErrors(): void {
    errors.value = {};
    warnings.value = {};
  }

  /**
   * 取得特定欄位的錯誤訊息
   */
  function getError(field: string): string | undefined {
    return errors.value[field];
  }

  /**
   * 取得特定欄位的警告訊息
   */
  function getWarning(field: string): string | undefined {
    return warnings.value[field];
  }

  /**
   * 檢查是否有錯誤
   */
  function hasErrors(): boolean {
    return Object.keys(errors.value).length > 0;
  }

  /**
   * 檢查是否有警告
   */
  function hasWarnings(): boolean {
    return Object.keys(warnings.value).length > 0;
  }

  return {
    errors,
    warnings,
    validatePurchaseForm,
    clearErrors,
    getError,
    getWarning,
    hasErrors,
    hasWarnings
  };
}
