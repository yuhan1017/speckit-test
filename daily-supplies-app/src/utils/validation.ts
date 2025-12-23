// src/utils/validation.ts

/**
 * 驗證日用品名稱（長度 1-100 字元，不可為空白）
 */
export function validateDailySupplyName(name: string): { valid: boolean; error?: string } {
  const trimmed = name.trim();
  
  if (trimmed.length === 0) {
    return { valid: false, error: '名稱不可為空白' };
  }
  
  if (trimmed.length > 100) {
    return { valid: false, error: '名稱長度不可超過 100 字元' };
  }
  
  return { valid: true };
}

/**
 * 驗證庫存數量（必須 >= 0 且為整數）
 */
export function validateStockQuantity(quantity: number): { valid: boolean; error?: string } {
  if (quantity < 0) {
    return { valid: false, error: '庫存數量不可為負數' };
  }
  
  if (!Number.isInteger(quantity)) {
    return { valid: false, error: '庫存數量必須為整數' };
  }
  
  return { valid: true };
}

/**
 * 驗證扣減數量（必須 <= 目前庫存）
 */
export function validateDeduction(currentStock: number, deductionAmount: number): { valid: boolean; error?: string } {
  if (deductionAmount > currentStock) {
    return { 
      valid: false, 
      error: `扣減數量不可超過目前庫存（${currentStock}）` 
    };
  }
  
  if (deductionAmount < 0) {
    return { valid: false, error: '扣減數量不可為負數' };
  }
  
  return { valid: true };
}

/**
 * 驗證品牌（長度 <= 50 字元）
 */
export function validateBrand(brand?: string): { valid: boolean; error?: string } {
  if (brand && brand.length > 50) {
    return { valid: false, error: '品牌長度不可超過 50 字元' };
  }
  
  return { valid: true };
}

/**
 * 驗證規格（長度 <= 100 字元）
 */
export function validateSpecification(specification?: string): { valid: boolean; error?: string } {
  if (specification && specification.length > 100) {
    return { valid: false, error: '規格長度不可超過 100 字元' };
  }
  
  return { valid: true };
}

/**
 * 驗證備註（長度 <= 500 字元）
 */
export function validateNotes(notes?: string): { valid: boolean; error?: string } {
  if (notes && notes.length > 500) {
    return { valid: false, error: '備註長度不可超過 500 字元' };
  }
  
  return { valid: true };
}

/**
 * 驗證日期格式（ISO 8601 YYYY-MM-DD）
 */
export function validateDate(date?: string): { valid: boolean; error?: string } {
  if (!date) {
    return { valid: true };
  }
  
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  
  if (!dateRegex.test(date)) {
    return { valid: false, error: '日期格式必須為 YYYY-MM-DD' };
  }
  
  // 驗證是否為有效日期
  const parsedDate = new Date(date);
  if (isNaN(parsedDate.getTime())) {
    return { valid: false, error: '無效的日期' };
  }
  
  return { valid: true };
}
