# Data Model: Tailwind CSS 樣式重構與表格式清單

**Feature**: 002-tailwind-table-redesign  
**Date**: 2025-12-23  
**Purpose**: 定義 UI 元件結構與樣式系統架構（無資料庫變更）

## Overview

此功能為純 UI 層面重構，**不涉及任何資料模型變更**。現有的 `DailySupply` 與 `Category` interfaces 保持不變，IndexedDB schema 維持原樣。本文件聚焦於定義元件的 **視覺結構** 與 **樣式系統架構**。

---

## Component Structure Models

### 1. DailySupplyList Component (Table View)

**Purpose**: 將卡片式清單改為表格式顯示，提升資料密度

**Visual Structure**:
```
┌──────────────────────────────────────────────────────────────────────────┐
│  物品清單                                                     [新增物品]  │
├────────┬──────┬──────┬──────┬────────┬────────┬──────────────────────────┤
│ 名稱   │ 類別 │ 品牌 │ 規格 │ 庫存   │ 補貨點 │ 操作                     │
├────────┼──────┼──────┼──────┼────────┼────────┼──────────────────────────┤
│ 衛生紙 │ 紙類 │ 舒潔 │ 12捲 │ 5 📦   │ 10     │ [編輯] [刪除] [調整庫存] │
│        │      │      │      │ 需要補充│        │                          │
├────────┼──────┼──────┼──────┼────────┼────────┼──────────────────────────┤
│ 洗衣精 │ 清潔 │ 白蘭 │ 2kg  │ 15     │ 5      │ [編輯] [刪除] [調整庫存] │
└────────┴──────┴──────┴──────┴────────┴────────┴──────────────────────────┘
```

**Component Props** (unchanged):
```typescript
interface DailySupplyListProps {
  supplies: DailySupply[]
  onEdit: (id: string) => void
  onDelete: (id: string) => void
  onAdjustStock: (id: string) => void
}
```

**Styling Architecture**:
- **Table Container**: `overflow-x-auto` (horizontal scroll on mobile)
- **Table**: `min-w-full table-auto border-collapse border border-gray-300`
- **Header**: `bg-gray-100 border-b-2 border-gray-300`
- **Row**: `hover:bg-gray-50 transition-colors`
- **Cell**: `border border-gray-300 px-4 py-2`
- **Low Stock Badge**: `bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-semibold`

**Responsive Breakpoints**:
- `< 640px` (mobile): 隱藏品牌、規格欄位 (`hidden sm:table-cell`)
- `≥ 640px` (tablet): 顯示所有欄位
- `≥ 768px` (desktop): 增加 padding，優化閱讀體驗

---

### 2. DailySupplyForm Component (Form Layout)

**Purpose**: 移除 359 行 scoped CSS，改用 Tailwind form utilities

**Visual Structure** (unchanged, only styling method changes):
```
┌────────────────────────────────────────┐
│  新增日用品                            │
├────────────────────────────────────────┤
│  物品名稱 *                            │
│  ┌──────────────────────────────────┐  │
│  │                                  │  │
│  └──────────────────────────────────┘  │
│                                        │
│  類別 *                                │
│  ┌──────────────────────────────────┐  │
│  │ ▼ 請選擇類別                     │  │
│  └──────────────────────────────────┘  │
│                                        │
│  品牌                                  │
│  ┌──────────────────────────────────┐  │
│  │                                  │  │
│  └──────────────────────────────────┘  │
│                                        │
│  [取消]                      [儲存]   │
└────────────────────────────────────────┘
```

**Component Props** (unchanged):
```typescript
interface DailySupplyFormProps {
  initialData?: DailySupply
  onSubmit: (data: DailySupply) => void
  onCancel: () => void
}
```

**Styling Architecture**:
- **Form Container**: `max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md`
- **Field Group**: `mb-4`
- **Label**: `block text-sm font-medium text-gray-700 mb-2`
- **Input/Select**: `w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`
- **Error State**: `border-red-500` (conditional)
- **Error Message**: `mt-1 text-sm text-red-600`
- **Button Group**: `flex justify-end space-x-3 mt-6`
- **Primary Button**: `bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors`
- **Secondary Button**: `bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-md font-medium transition-colors`

---

### 3. StockAdjustment Component (Modal Dialog)

**Purpose**: 重構對話框樣式為 Tailwind modal utilities

**Visual Structure**:
```
┌────────────────────────────────────────────────────────────┐
│  [背景遮罩 - 半透明灰色]                                   │
│                                                            │
│    ┌──────────────────────────────────────┐               │
│    │  調整庫存                       [X]  │               │
│    ├──────────────────────────────────────┤               │
│    │  物品：衛生紙                        │               │
│    │  目前庫存：5                          │               │
│    │                                      │               │
│    │  調整數量                            │               │
│    │  ┌────────────────────────────────┐  │               │
│    │  │                                │  │               │
│    │  └────────────────────────────────┘  │               │
│    │  (輸入正數增加，負數減少)           │               │
│    │                                      │               │
│    │  [取消]               [確認調整]    │               │
│    └──────────────────────────────────────┘               │
└────────────────────────────────────────────────────────────┘
```

**Component Props** (unchanged):
```typescript
interface StockAdjustmentProps {
  supply: DailySupply
  isOpen: boolean
  onClose: () => void
  onConfirm: (adjustment: number) => void
}
```

**Styling Architecture**:
- **Backdrop**: `fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity z-40`
- **Modal Container**: `fixed inset-0 z-50 overflow-y-auto`
- **Modal Centering**: `flex min-h-full items-center justify-center p-4`
- **Modal Content**: `relative bg-white rounded-lg shadow-xl max-w-md w-full p-6`
- **Modal Header**: `text-lg font-semibold text-gray-900 mb-4 flex justify-between items-center`
- **Close Button**: `text-gray-400 hover:text-gray-600 transition-colors`
- **Modal Body**: `space-y-4 text-gray-700`
- **Modal Footer**: `flex justify-end space-x-3 mt-6`

---

### 4. CategoryFilter Component (Dropdown)

**Purpose**: 最簡單的樣式重構，下拉選單

**Visual Structure**:
```
類別篩選: ┌─────────────────┐
          │ ▼ 全部類別      │
          └─────────────────┘
```

**Component Props** (unchanged):
```typescript
interface CategoryFilterProps {
  categories: Category[]
  selectedCategory: string | null
  onSelect: (categoryId: string | null) => void
}
```

**Styling Architecture**:
- **Container**: `flex items-center space-x-3 mb-4`
- **Label**: `text-sm font-medium text-gray-700`
- **Select**: `px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`

---

## Style System Architecture

### Tailwind Configuration

**tailwind.config.js**:
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // 保留預設主題，未來可擴展品牌色
    },
  },
  plugins: [],
}
```

**postcss.config.js**:
```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

**src/assets/main.css**:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* 若需要自訂全域樣式，可在此處新增 @layer components */
```

---

## Conditional Styling Logic

### Low Stock Indicator

**Computed Property**:
```typescript
const needsRestock = computed(() => 
  supply.currentStock <= supply.reorderPoint
)

const stockBadgeClasses = computed(() => ({
  'inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold': true,
  'bg-red-100 text-red-800': needsRestock.value,
  'bg-green-100 text-green-800': !needsRestock.value
}))
```

### Form Validation Errors

**Conditional Classes**:
```typescript
const inputClasses = (fieldName: string) => ({
  'w-full px-3 py-2 border rounded-md shadow-sm': true,
  'border-gray-300 focus:ring-blue-500 focus:border-blue-500': !errors[fieldName],
  'border-red-500 focus:ring-red-500 focus:border-red-500': errors[fieldName]
})
```

---

## Responsive Design Strategy

### Breakpoint Usage

| Breakpoint | Width   | Table Columns Visible                  |
|------------|---------|----------------------------------------|
| `default`  | < 640px | 名稱, 庫存, 操作 (隱藏品牌/規格/補貨點)|
| `sm`       | ≥ 640px | 名稱, 類別, 庫存, 補貨點, 操作         |
| `md`       | ≥ 768px | All columns (名稱, 類別, 品牌, 規格, 庫存, 補貨點, 操作) |

### Responsive Table Classes

```vue
<th class="hidden md:table-cell">品牌</th>  <!-- Desktop only -->
<th class="hidden md:table-cell">規格</th>  <!-- Desktop only -->
<th class="hidden sm:table-cell">補貨點</th>  <!-- Tablet+ -->
```

---

## Migration Checklist

**Before (Current State)**:
- ✅ 4 個元件包含 `<style scoped>` 區塊（總計約 800 行 CSS）
- ✅ 使用 CSS Grid 實作卡片式佈局
- ✅ 自訂 CSS classes (`.supply-card`, `.form-group`, etc.)

**After (Target State)**:
- [ ] 所有 `<style scoped>` 區塊已移除
- [ ] DailySupplyList 使用 `<table>` + Tailwind classes
- [ ] 所有按鈕使用統一的 Tailwind button classes
- [ ] 所有表單欄位使用統一的 Tailwind input classes
- [ ] 對話框使用 Tailwind modal pattern
- [ ] 條件樣式透過 computed properties 實作
- [ ] 響應式設計透過 Tailwind breakpoints 實作

---

## Data Model Summary

**重點總結**:
1. **無資料模型變更**: `DailySupply`, `Category` interfaces 保持不變
2. **無 IndexedDB Schema 變更**: Dexie.js schema 維持原樣
3. **純 UI 重構**: 僅改變元件的 `<template>` 與移除 `<style>` 區塊
4. **元件 Props 不變**: 所有元件的 TypeScript interface 維持相容
5. **Composables 不受影響**: `useDailySupplies`, `useCategories`, `useStockCalculation` 保持不變
6. **Stores 不受影響**: Pinia stores 的狀態結構不變

**下一步**: 產出 contracts/ 目錄（元件 prop 介面）與 quickstart.md（Tailwind 設定指南）
