# Data Model: 個人日用品庫存管理工具（自動追蹤消耗）

**Feature**: 003-supplies-auto-stock  
**Date**: 2025-12-24  
**Status**: Design Phase

## 概述

本文件定義所有 TypeScript 型別、資料結構與實體關係，遵循憲章原則 II（TypeScript 強型別）與原則 III（IndexedDB 資料持久化）。

---

## 核心實體 (Core Entities)

### 1. DailySupply（日用品）

**用途**：儲存日用品基本資料與屬性

```typescript
// src/types/dailySupply.ts
export interface DailySupply {
  // 主鍵
  id?: number;  // IndexedDB 自動遞增 ID

  // 必填屬性（FR-001）
  name: string;                    // 品項名稱
  categoryId: number;              // 分類 ID（外鍵 → Category.id）
  isConsumable: boolean;           // 是否為消耗品
  budget: number;                  // 預算金額（必須 > 0）
  usageDays: number;               // 預估使用天數（必須 > 0）

  // 選填屬性
  brand?: string;                  // 品牌
  spec?: string;                   // 規格（如「200ml」）
  notes?: string;                  // 備註

  // 系統自動管理
  createdAt: Date;                 // 建立時間
  updatedAt: Date;                 // 最後更新時間
}

// 資料驗證規則
export interface DailySupplyValidation {
  name: {
    required: true;
    minLength: 1;
    maxLength: 100;
  };
  categoryId: {
    required: true;
    validate: (id: number) => id > 0;
  };
  budget: {
    required: true;
    validate: (value: number) => value > 0;
    errorMessage: '預算必須大於 0';
  };
  usageDays: {
    required: true;
    validate: (value: number) => Number.isInteger(value) && value > 0;
    errorMessage: '使用天數必須為大於 0 的整數';
  };
}
```

### 2. PurchaseRecord（購買記錄）

**用途**：記錄每次購買行為的詳細資訊

```typescript
// src/types/purchaseRecord.ts
export interface PurchaseRecord {
  // 主鍵
  id?: number;  // IndexedDB 自動遞增 ID

  // 關聯資料（外鍵）
  dailySupplyId: number;           // 關聯的日用品 ID（外鍵 → DailySupply.id）

  // 購買資料（FR-006）
  purchaseDate: Date;              // 購買日期
  quantity: number;                // 購買數量（必須 > 0）
  actualCost: number;              // 實際成本（必須 > 0）

  // 系統自動管理
  createdAt: Date;                 // 記錄建立時間
}

// 資料驗證規則
export interface PurchaseRecordValidation {
  dailySupplyId: {
    required: true;
    validate: (id: number) => id > 0;
  };
  purchaseDate: {
    required: true;
    validate: (date: Date) => date instanceof Date && !isNaN(date.getTime());
  };
  quantity: {
    required: true;
    validate: (value: number) => Number.isInteger(value) && value > 0;
    errorMessage: '購買數量必須為大於 0 的整數';
  };
  actualCost: {
    required: true;
    validate: (value: number) => value > 0;
    errorMessage: '實際成本必須大於 0';
  };
}
```

### 3. Category（分類）

**用途**：組織日用品的分類體系

```typescript
// src/types/category.ts
export interface Category {
  // 主鍵
  id?: number;  // IndexedDB 自動遞增 ID

  // 屬性
  name: string;                    // 分類名稱
  isDefault: boolean;              // 是否為系統預設分類（不可刪除）

  // 系統自動管理
  createdAt: Date;                 // 建立時間
}

// 預設分類清單
export const DEFAULT_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: '清潔用品', isDefault: true, createdAt: new Date() },
  { name: '個人衛生', isDefault: true, createdAt: new Date() },
  { name: '食品', isDefault: true, createdAt: new Date() }
];

// 資料驗證規則
export interface CategoryValidation {
  name: {
    required: true;
    minLength: 1;
    maxLength: 50;
    unique: true;  // 分類名稱不可重複
  };
}
```

---

## 計算型別 (Computed Types)

### 4. StockMetrics（庫存指標）

**用途**：從 DailySupply + PurchaseRecord 計算得出的即時庫存狀態

```typescript
// src/types/stockMetrics.ts
export type StockStatus = 'normal' | 'running-low' | 'need-restock' | 'depleted';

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

// 狀態判定邏輯（優先級遞減）
export interface StatusDeterminationRules {
  depleted: {
    priority: 1;
    condition: (metrics: Pick<StockMetrics, 'remainingDays'>) => metrics.remainingDays < 0;
  };
  'need-restock': {
    priority: 2;
    condition: (metrics: Pick<StockMetrics, 'remainingPercentage'>) => metrics.remainingPercentage <= 20;
  };
  'running-low': {
    priority: 3;
    condition: (metrics: Pick<StockMetrics, 'remainingDays'>) => metrics.remainingDays <= 7;
  };
  normal: {
    priority: 4;
    condition: () => true;  // 預設狀態
  };
}
```

### 5. DailySupplyWithMetrics（帶指標的日用品）

**用途**：UI 層使用的完整資料結構

```typescript
// src/types/dailySupply.ts (擴展)
export interface DailySupplyWithMetrics extends DailySupply {
  metrics: StockMetrics;           // 計算得出的庫存指標
  category?: Category;             // 關聯的分類資料（可選，避免 N+1 查詢）
  purchases?: PurchaseRecord[];    // 關聯的購買記錄（可選，用於詳細檢視）
}
```

---

## 表單輸入型別 (Form Input Types)

### 6. CreateDailySupplyInput

**用途**：新增日用品表單的輸入資料

```typescript
// src/types/forms/dailySupplyForm.ts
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

// 表單預設值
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
```

### 7. UpdateDailySupplyInput

**用途**：編輯日用品表單的輸入資料

```typescript
// src/types/forms/dailySupplyForm.ts
export type UpdateDailySupplyInput = Partial<CreateDailySupplyInput>;
```

### 8. CreatePurchaseRecordInput

**用途**：記錄購買表單的輸入資料

```typescript
// src/types/forms/purchaseRecordForm.ts
export interface CreatePurchaseRecordInput {
  dailySupplyId: number;
  purchaseDate: Date;
  quantity: number;       // 必須 > 0
  actualCost: number;     // 必須 > 0
}

// 表單預設值產生函式
export const getDefaultPurchaseInput = (
  dailySupplyId: number,
  budgetForReference: number
): CreatePurchaseRecordInput => ({
  dailySupplyId,
  purchaseDate: new Date(),
  quantity: 1,
  actualCost: budgetForReference  // 預填為預算值（使用者可修改）
});
```

---

## 查詢過濾型別 (Query Filter Types)

### 9. DailySupplyFilters

**用途**：清單頁面的過濾條件

```typescript
// src/types/filters/dailySupplyFilters.ts
export interface DailySupplyFilters {
  categoryId?: number;             // 按分類篩選（FR-019）
  status?: StockStatus;            // 按狀態篩選
  searchKeyword?: string;          // 關鍵字搜尋（品項名稱、品牌）
  isConsumable?: boolean;          // 僅消耗品/非消耗品
}

// 排序選項
export type SortField = 'name' | 'remainingDays' | 'remainingPercentage' | 'lastPurchaseDate';
export type SortOrder = 'asc' | 'desc';

export interface DailySupplySortOptions {
  field: SortField;
  order: SortOrder;
}
```

---

## 實體關係圖 (Entity Relationship)

```mermaid
erDiagram
    Category ||--o{ DailySupply : "has many"
    DailySupply ||--o{ PurchaseRecord : "has many"

    Category {
        int id PK
        string name UK
        boolean isDefault
        datetime createdAt
    }

    DailySupply {
        int id PK
        string name
        int categoryId FK
        boolean isConsumable
        decimal budget
        int usageDays
        string brand
        string spec
        text notes
        datetime createdAt
        datetime updatedAt
    }

    PurchaseRecord {
        int id PK
        int dailySupplyId FK
        date purchaseDate
        int quantity
        decimal actualCost
        datetime createdAt
    }
```

**關係說明**：
- `Category` → `DailySupply`：一對多（一個分類包含多個日用品）
- `DailySupply` → `PurchaseRecord`：一對多（一個日用品有多筆購買記錄）

---

## 索引策略 (Indexing Strategy)

### IndexedDB 索引定義

```typescript
// src/db/schema.ts (Dexie.js)
export class AppDatabase extends Dexie {
  dailySupplies!: Table<DailySupply, number>;
  purchaseRecords!: Table<PurchaseRecord, number>;
  categories!: Table<Category, number>;

  constructor() {
    super('SuppliesDatabase');
    
    this.version(3).stores({
      // DailySupply 索引
      dailySupplies: '++id, name, categoryId, isConsumable, createdAt, updatedAt',
      
      // PurchaseRecord 索引
      purchaseRecords: '++id, dailySupplyId, purchaseDate, createdAt',
      
      // Category 索引
      categories: '++id, name, isDefault, createdAt'
    });
  }
}
```

**索引用途**：

| 表格 | 索引欄位 | 查詢場景 | 性能目標 |
|------|---------|---------|---------|
| `dailySupplies` | `categoryId` | 按分類篩選（FR-019） | < 10ms |
| `dailySupplies` | `isConsumable` | 區分消耗/非消耗品 | < 5ms |
| `purchaseRecords` | `dailySupplyId` | 查詢特定物品購買記錄 | < 5ms |
| `purchaseRecords` | `purchaseDate` | 按時間排序（FIFO） | < 10ms |

---

## 型別安全工具 (Type Utilities)

### 10. 型別守衛 (Type Guards)

```typescript
// src/types/guards/dailySupply.ts
export function isDailySupply(value: unknown): value is DailySupply {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    'categoryId' in value &&
    'isConsumable' in value &&
    'budget' in value &&
    'usageDays' in value
  );
}

export function isPurchaseRecord(value: unknown): value is PurchaseRecord {
  return (
    typeof value === 'object' &&
    value !== null &&
    'dailySupplyId' in value &&
    'purchaseDate' in value &&
    'quantity' in value &&
    'actualCost' in value
  );
}
```

### 11. 驗證工具 (Validation Utilities)

```typescript
// src/utils/validation.ts
export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateDailySupplyInput(
  input: CreateDailySupplyInput
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.name || input.name.trim().length === 0) {
    errors.name = '品項名稱為必填欄位';
  }

  if (!input.categoryId || input.categoryId <= 0) {
    errors.categoryId = '請選擇分類';
  }

  if (!input.budget || input.budget <= 0) {
    errors.budget = '預算必須大於 0';
  }

  if (!input.usageDays || !Number.isInteger(input.usageDays) || input.usageDays <= 0) {
    errors.usageDays = '使用天數必須為大於 0 的整數';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

export function validatePurchaseInput(
  input: CreatePurchaseRecordInput
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.purchaseDate || !(input.purchaseDate instanceof Date)) {
    errors.purchaseDate = '請選擇購買日期';
  }

  if (!input.quantity || !Number.isInteger(input.quantity) || input.quantity <= 0) {
    errors.quantity = '購買數量必須為大於 0 的整數';
  }

  if (!input.actualCost || input.actualCost <= 0) {
    errors.actualCost = '實際成本必須大於 0';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}
```

---

## 資料遷移 (Data Migration)

### Schema 版本歷史

| 版本 | 日期 | 變更內容 | 遷移策略 |
|------|------|---------|---------|
| v1 | 2025-12-20 | 初始 schema（舊系統） | N/A |
| v2 | 2025-12-23 | 新增 `budget` 欄位 | 預設值 0 |
| v3 | 2025-12-24 | 新增 `PurchaseRecord` 表、調整 `DailySupply` 欄位 | 預設 `usageDays=30`，初始化預設分類 |

### v3 遷移腳本

```typescript
// src/db/migrations/v3Migration.ts
export async function migrateToV3(trans: Transaction) {
  // 1. 更新既有 DailySupply 記錄
  const supplies = await trans.table('dailySupplies').toArray();
  
  for (const supply of supplies) {
    await trans.table('dailySupplies').update(supply.id!, {
      isConsumable: true,        // 預設為消耗品
      usageDays: 30,             // 預設 30 天
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  // 2. 初始化預設分類
  const existingCategories = await trans.table('categories').count();
  if (existingCategories === 0) {
    await trans.table('categories').bulkAdd(DEFAULT_CATEGORIES);
  }

  // 3. 驗證遷移完整性
  const updatedSupplies = await trans.table('dailySupplies').toArray();
  const allHaveUsageDays = updatedSupplies.every(s => s.usageDays > 0);
  
  if (!allHaveUsageDays) {
    throw new Error('Migration failed: Some supplies missing usageDays');
  }
}
```

---

## 總結

### 型別覆蓋率

| 類別 | 型別數量 | 檔案位置 |
|------|---------|---------|
| 核心實體 | 3 | `src/types/*.ts` |
| 計算型別 | 2 | `src/types/stockMetrics.ts` |
| 表單輸入 | 4 | `src/types/forms/*.ts` |
| 查詢過濾 | 2 | `src/types/filters/*.ts` |
| 工具型別 | 2 | `src/types/guards/*.ts` |
| **總計** | **13** | - |

### 型別安全檢查點

✅ 所有實體均有明確 `interface` 定義  
✅ 禁止使用 `any` 型別（嚴格遵守憲章原則 II）  
✅ 所有必填欄位標記為 `required`  
✅ 所有驗證規則型別化  
✅ 提供型別守衛函式確保執行時安全  
✅ 所有日期欄位統一使用 `Date` 型別（非 string）  

### 下一步

已準備好進入 Phase 1 下半部：
1. ✅ 資料模型定義完成
2. ⏳ 生成 Contracts（Composable API 介面）
3. ⏳ 生成 Quickstart Guide
