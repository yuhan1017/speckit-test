# Component Prop Interfaces Contract

**Feature**: 002-tailwind-table-redesign  
**Date**: 2025-12-23  
**Purpose**: 定義元件 props 介面，確保樣式重構後保持相容性

## Overview

此文件記錄所有受影響元件的 TypeScript prop 介面。樣式重構**不應改變任何 props 定義**，以確保與現有 composables 和 stores 的相容性。

---

## DailySupplyList.vue Props

```typescript
interface DailySupplyListProps {
  /**
   * 待顯示的日用品清單
   * 由 useDailySupplies composable 提供
   */
  supplies: DailySupply[]
  
  /**
   * 當前選中的類別 ID（用於篩選）
   * null 表示顯示全部類別
   */
  selectedCategory?: string | null
}

interface DailySupplyListEmits {
  /**
   * 使用者點擊編輯按鈕時觸發
   * @param id - 物品的唯一識別碼
   */
  (e: 'edit', id: string): void
  
  /**
   * 使用者點擊刪除按鈕時觸發
   * @param id - 物品的唯一識別碼
   */
  (e: 'delete', id: string): void
  
  /**
   * 使用者點擊調整庫存按鈕時觸發
   * @param id - 物品的唯一識別碼
   */
  (e: 'adjust-stock', id: string): void
}
```

**Migration Notes**:
- Props 定義完全不變
- 僅模板從 `<div class="supply-grid">` 改為 `<table>`
- Event emits 保持相同（edit, delete, adjust-stock）

---

## DailySupplyForm.vue Props

```typescript
interface DailySupplyFormProps {
  /**
   * 編輯模式時的初始資料
   * undefined 表示新增模式
   */
  initialData?: DailySupply
  
  /**
   * 可選的類別清單（用於下拉選單）
   * 由 useCategories composable 提供
   */
  categories?: Category[]
}

interface DailySupplyFormEmits {
  /**
   * 表單提交時觸發（新增或更新）
   * @param data - 完整的物品資料
   */
  (e: 'submit', data: DailySupply): void
  
  /**
   * 使用者點擊取消按鈕時觸發
   */
  (e: 'cancel'): void
}
```

**Migration Notes**:
- Props 定義完全不變
- 移除 359 行 scoped CSS，改用 Tailwind classes
- 表單驗證邏輯保持不變（僅樣式改變）

---

## StockAdjustment.vue Props

```typescript
interface StockAdjustmentProps {
  /**
   * 要調整庫存的物品
   */
  supply: DailySupply
  
  /**
   * 對話框開啟狀態
   */
  isOpen: boolean
}

interface StockAdjustmentEmits {
  /**
   * 使用者點擊關閉或背景遮罩時觸發
   */
  (e: 'close'): void
  
  /**
   * 使用者確認調整時觸發
   * @param adjustment - 調整數量（正數增加，負數減少）
   */
  (e: 'confirm', adjustment: number): void
}
```

**Migration Notes**:
- Props 定義完全不變
- 對話框樣式從 scoped CSS 改為 Tailwind modal pattern
- v-model 邏輯保持不變

---

## CategoryFilter.vue Props

```typescript
interface CategoryFilterProps {
  /**
   * 所有可用的類別清單
   * 由 useCategories composable 提供
   */
  categories: Category[]
  
  /**
   * 當前選中的類別 ID
   * null 表示「全部類別」
   */
  modelValue: string | null
}

interface CategoryFilterEmits {
  /**
   * 使用者選擇不同類別時觸發
   * @param value - 類別 ID 或 null
   */
  (e: 'update:modelValue', value: string | null): void
}
```

**Migration Notes**:
- Props 定義完全不變
- 使用 v-model pattern（modelValue + update:modelValue）
- 下拉選單樣式從 scoped CSS 改為 Tailwind select classes

---

## Shared Type Definitions

### DailySupply Interface (不變)

```typescript
interface DailySupply {
  id: string
  name: string
  categoryId: string
  brand?: string
  specification?: string
  currentStock: number
  reorderPoint: number
  lastRestockDate?: Date
  createdAt: Date
  updatedAt: Date
}
```

### Category Interface (不變)

```typescript
interface Category {
  id: string
  name: string
  description?: string
  createdAt: Date
}
```

---

## Style Contract (新增)

雖然此功能為樣式重構，但定義以下「樣式契約」確保視覺一致性：

### Color Palette

| Purpose               | Tailwind Classes              | Hex Code  |
|-----------------------|-------------------------------|-----------|
| Primary Button        | `bg-blue-500 hover:bg-blue-700` | #3B82F6 / #1D4ED8 |
| Secondary Button      | `bg-gray-200 hover:bg-gray-300` | #E5E7EB / #D1D5DB |
| Danger Button         | `bg-red-500 hover:bg-red-700`   | #EF4444 / #B91C1C |
| Success Badge         | `bg-green-100 text-green-800`   | #DCFCE7 / #166534 |
| Warning Badge         | `bg-red-100 text-red-800`       | #FEE2E2 / #991B1B |
| Border (default)      | `border-gray-300`               | #D1D5DB |
| Text (primary)        | `text-gray-900`                 | #111827 |
| Text (secondary)      | `text-gray-700`                 | #374151 |
| Background (table header) | `bg-gray-100`              | #F3F4F6 |

### Spacing Scale

| Context        | Tailwind Class | Pixel Value |
|----------------|----------------|-------------|
| Table padding  | `px-4 py-2`    | 16px / 8px  |
| Form margin    | `mb-4`         | 16px        |
| Button padding | `px-4 py-2`    | 16px / 8px  |
| Modal padding  | `p-6`          | 24px        |

### Typography Scale

| Element       | Tailwind Class                          |
|---------------|-----------------------------------------|
| Page Title    | `text-2xl font-bold text-gray-900`      |
| Section Title | `text-lg font-semibold text-gray-900`   |
| Label         | `text-sm font-medium text-gray-700`     |
| Body Text     | `text-base text-gray-700`               |
| Error Message | `text-sm text-red-600`                  |
| Badge         | `text-xs font-semibold`                 |

---

## Compatibility Checklist

確保樣式重構後與現有系統相容：

- [x] **Props 定義不變**: 所有元件的 TypeScript interface 保持相同
- [x] **Emits 定義不變**: 所有事件名稱與參數保持相同
- [x] **v-model 相容**: CategoryFilter 使用標準 v-model pattern
- [x] **Composables 相容**: useDailySupplies, useCategories 無需修改
- [x] **Stores 相容**: dailySupplyStore, categoryStore 無需修改
- [x] **Router 相容**: 路由配置無需修改（/add, /edit/:id 保持不變）
- [x] **TypeScript Strict Mode**: 所有型別定義符合 strict mode 要求

---

## Testing Contract

雖然規格不要求自動化測試，但定義以下手動測試契約：

### Visual Regression Checklist

1. **Table Layout**: 
   - [ ] 所有欄位正確顯示於表格
   - [ ] 表頭背景色為灰色（bg-gray-100）
   - [ ] Hover 效果正常（hover:bg-gray-50）

2. **Form Styling**:
   - [ ] 所有 input 欄位使用統一樣式（border-gray-300, rounded-md）
   - [ ] Focus 狀態顯示藍色邊框（focus:ring-blue-500）
   - [ ] 錯誤狀態顯示紅色邊框（border-red-500）

3. **Modal Behavior**:
   - [ ] 背景遮罩顯示半透明灰色（bg-gray-500 bg-opacity-75）
   - [ ] 內容置中顯示（flex items-center justify-center）
   - [ ] 點擊背景可關閉對話框

4. **Responsive Design**:
   - [ ] Mobile (<640px): 品牌、規格欄位隱藏
   - [ ] Tablet (≥640px): 補貨點欄位顯示
   - [ ] Desktop (≥768px): 所有欄位顯示

5. **Conditional Styling**:
   - [ ] 低庫存物品顯示紅色標籤（bg-red-100 text-red-800）
   - [ ] 正常庫存物品顯示綠色標籤（bg-green-100 text-green-800）

---

## Summary

此 contract 確保：
1. **TypeScript 型別相容性**: 所有 props/emits 定義不變
2. **視覺一致性**: 使用統一的 Tailwind classes 與色彩系統
3. **功能完整性**: 所有互動行為保持不變
4. **響應式設計**: 明確定義各斷點的顯示規則

**下一步**: 產出 quickstart.md（開發者快速上手指南）
