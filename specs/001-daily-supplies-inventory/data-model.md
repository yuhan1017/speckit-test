# 資料模型：個人日用品庫存管理工具

**功能**: [spec.md](spec.md) | **實作計畫**: [plan.md](plan.md)  
**模型版本**: 1.0.0 | **建立日期**: 2025-12-23

## 概述

本文件定義系統的所有資料實體、欄位、關聯與驗證規則。所有型別定義將實作於 `src/types/` 目錄，並使用 TypeScript interface 與 type（符合憲章原則 II）。

---

## 實體定義

### 1. DailySupply（日用品）

**用途**: 代表一個庫存物品，包含基本資訊、庫存數量與補貨設定。

**TypeScript Interface**:

```typescript
// src/types/dailySupply.ts
export interface DailySupply {
  // === 系統欄位 ===
  id: number;                    // 主鍵，自動遞增
  createdAt: Date;               // 建立時間
  updatedAt: Date;               // 最後更新時間
  
  // === 必填欄位 ===
  name: string;                  // 物品名稱，例如「牙膏」
  categoryId: number;            // 類別 ID（外鍵，關聯 Category.id）
  isConsumable: boolean;         // 是否為消耗品
  
  // === 庫存管理欄位 ===
  currentStock: number;          // 目前庫存數量，預設 0
  reorderPoint: number;          // 補貨點，預設 1
  
  // === 選填欄位 ===
  brand?: string;                // 品牌，例如「高露潔」
  specification?: string;        // 規格，例如「120g」
  purchaseDate?: string;         // 購買日期，ISO 8601 格式（YYYY-MM-DD）
  notes?: string;                // 備註，例如「薄荷口味」
}

// 建立物品時的輸入型別（排除系統欄位）
export type CreateDailySupplyInput = Omit<DailySupply, 'id' | 'createdAt' | 'updatedAt'>;

// 更新物品時的輸入型別（部分欄位可選）
export type UpdateDailySupplyInput = Partial<Omit<DailySupply, 'id' | 'createdAt' | 'updatedAt'>>;
```

**欄位說明**:

| 欄位名稱 | 型別 | 必填 | 預設值 | 驗證規則 |
|---------|------|------|--------|----------|
| `id` | number | ✅ (系統) | 自動遞增 | 唯一主鍵 |
| `createdAt` | Date | ✅ (系統) | 建立時間戳 | - |
| `updatedAt` | Date | ✅ (系統) | 更新時間戳 | - |
| `name` | string | ✅ | - | 長度 1-100 字元，不可為空白 |
| `categoryId` | number | ✅ | - | 必須存在於 `categories` 表 |
| `isConsumable` | boolean | ✅ | - | true/false |
| `currentStock` | number | ✅ | 0 | >= 0, 整數 |
| `reorderPoint` | number | ✅ | 1 | >= 0, 整數 |
| `brand` | string? | ❌ | undefined | 長度 <= 50 字元 |
| `specification` | string? | ❌ | undefined | 長度 <= 100 字元 |
| `purchaseDate` | string? | ❌ | undefined | ISO 8601 格式（YYYY-MM-DD） |
| `notes` | string? | ❌ | undefined | 長度 <= 500 字元 |

**業務規則**:

1. **同名物品警告**（BR-001）:
   - 當使用者新增物品時，若 `name` 與現有物品重複，系統顯示警告
   - 警告訊息：「已有同名物品，建議填寫品牌或規格以便區分」
   - 仍允許儲存（不阻止）

2. **補貨提醒計算**（BR-002）:
   - 當 `currentStock <= reorderPoint` 時，物品需標示「需要補充」
   - 提醒狀態為衍生屬性，不儲存於資料庫
   - 實作於 `needsReorder` computed property 或 composable

3. **庫存扣減驗證**（BR-003）:
   - 扣減數量必須 <= `currentStock`
   - 違反時顯示錯誤：「扣減數量不可超過目前庫存（{currentStock}）」
   - 阻止操作，要求使用者修正

4. **庫存不可為負**（BR-004）:
   - `currentStock` 更新後必須 >= 0
   - 系統層級驗證，確保資料完整性

---

### 2. Category（類別）

**用途**: 代表物品的分類，支援預設類別與使用者自訂類別。

**TypeScript Interface**:

```typescript
// src/types/category.ts
export interface Category {
  // === 系統欄位 ===
  id: number;                    // 主鍵，自動遞增
  
  // === 必填欄位 ===
  name: string;                  // 類別名稱，例如「衛浴用品」
  isDefault: boolean;            // 是否為預設類別
  
  // === 選填欄位 ===
  description?: string;          // 類別描述
  icon?: string;                 // 圖示名稱或 emoji
}

// 建立類別時的輸入型別
export type CreateCategoryInput = Omit<Category, 'id'>;

// 預設類別常數
export const DEFAULT_CATEGORIES: ReadonlyArray<CreateCategoryInput> = [
  { name: '衛浴用品', isDefault: true, icon: '🚿' },
  { name: '清潔用品', isDefault: true, icon: '🧹' },
  { name: '食品', isDefault: true, icon: '🍽️' },
  { name: '其他', isDefault: true, icon: '📦' }
] as const;
```

**欄位說明**:

| 欄位名稱 | 型別 | 必填 | 預設值 | 驗證規則 |
|---------|------|------|--------|----------|
| `id` | number | ✅ (系統) | 自動遞增 | 唯一主鍵 |
| `name` | string | ✅ | - | 長度 1-50 字元，不可為空白，同使用者內唯一 |
| `isDefault` | boolean | ✅ | false | true（預設類別）/false（自訂類別） |
| `description` | string? | ❌ | undefined | 長度 <= 200 字元 |
| `icon` | string? | ❌ | undefined | 單一 emoji 或圖示名稱 |

**業務規則**:

1. **預設類別初始化**（BR-005）:
   - 應用程式首次啟動時，自動建立 4 個預設類別
   - 預設類別：衛浴用品、清潔用品、食品、其他
   - 使用 `isDefault: true` 標記

2. **類別名稱唯一性**（BR-006）:
   - 同一使用者的類別名稱不可重複
   - 新增時檢查現有類別，重複則顯示錯誤

3. **預設類別保護**（BR-007）:
   - 預設類別（`isDefault: true`）不可刪除
   - 可修改名稱與描述（彈性設計）

4. **自訂類別管理**（BR-008）:
   - 使用者可新增自訂類別（`isDefault: false`）
   - 自訂類別可刪除（需檢查是否有物品使用該類別）

---

## 實體關聯

### DailySupply → Category（多對一）

- **關聯類型**: Many-to-One
- **外鍵**: `DailySupply.categoryId` → `Category.id`
- **關聯說明**: 一個物品屬於一個類別，一個類別可包含多個物品
- **CASCADE 行為**:
  - 刪除類別時：需檢查是否有物品使用該類別，有則阻止刪除（顯示錯誤）
  - 更新類別時：無影響（僅改類別名稱不影響物品）

**關聯圖**:

```
Category (1)  ←──────  (N) DailySupply
  ├── id                    ├── id
  ├── name                  ├── name
  ├── isDefault             ├── categoryId (FK)
  └── ...                   ├── currentStock
                            └── ...
```

---

## IndexedDB Schema

### Dexie Schema 定義

```typescript
// src/db/schema.ts
import Dexie, { Table } from 'dexie';
import type { DailySupply, Category } from '@/types';

export class AppDatabase extends Dexie {
  dailySupplies!: Table<DailySupply, number>;
  categories!: Table<Category, number>;

  constructor() {
    super('DailySuppliesDB');
    
    // 版本 1: 初始 schema
    this.version(1).stores({
      dailySupplies: '++id, name, categoryId, currentStock, reorderPoint, createdAt',
      categories: '++id, &name, isDefault'
    });
  }
}

export const db = new AppDatabase();
```

**索引說明**:

- `++id`: 主鍵，自動遞增
- `&name`: 唯一索引（類別名稱不可重複）
- 其他欄位: 可查詢索引（提升篩選效能）

---

## 資料驗證

### 表單驗證規則

```typescript
// src/utils/validation.ts
export const ValidationRules = {
  dailySupply: {
    name: [
      { required: true, message: '請輸入物品名稱' },
      { minLength: 1, maxLength: 100, message: '名稱長度需介於 1-100 字元' }
    ],
    categoryId: [
      { required: true, message: '請選擇類別' }
    ],
    isConsumable: [
      { required: true, message: '請選擇是否為消耗品' }
    ],
    currentStock: [
      { type: 'number', min: 0, message: '庫存數量不可為負數' },
      { type: 'integer', message: '庫存數量必須為整數' }
    ],
    reorderPoint: [
      { type: 'number', min: 0, message: '補貨點不可為負數' },
      { type: 'integer', message: '補貨點必須為整數' }
    ],
    brand: [
      { maxLength: 50, message: '品牌長度不可超過 50 字元' }
    ],
    specification: [
      { maxLength: 100, message: '規格長度不可超過 100 字元' }
    ],
    purchaseDate: [
      { pattern: /^\d{4}-\d{2}-\d{2}$/, message: '日期格式須為 YYYY-MM-DD' }
    ],
    notes: [
      { maxLength: 500, message: '備註長度不可超過 500 字元' }
    ]
  },
  
  category: {
    name: [
      { required: true, message: '請輸入類別名稱' },
      { minLength: 1, maxLength: 50, message: '類別名稱長度需介於 1-50 字元' }
    ],
    description: [
      { maxLength: 200, message: '描述長度不可超過 200 字元' }
    ]
  }
};
```

---

## 資料遷移策略

### 版本管理

- **當前版本**: 1.0.0（對應 IndexedDB version 1）
- **未來擴充**: 若需新增欄位或實體，遞增版本號
- **遷移腳本**: 使用 Dexie 的 `version().upgrade()` 處理資料遷移

**範例（未來版本 2）**:

```typescript
// 假設未來需新增「單位」欄位
this.version(2)
  .stores({
    dailySupplies: '++id, name, categoryId, currentStock, reorderPoint, unit, createdAt',
    categories: '++id, &name, isDefault'
  })
  .upgrade(async (trans) => {
    // 遷移邏輯：為現有物品設定預設單位
    await trans.table('dailySupplies').toCollection().modify((supply) => {
      supply.unit = supply.unit || '個';
    });
  });
```

---

## 衍生屬性與計算

### needsReorder（需要補充標記）

**計算邏輯**:

```typescript
export function needsReorder(supply: DailySupply): boolean {
  return supply.currentStock <= supply.reorderPoint;
}
```

**顯示規則**:
- 當 `needsReorder === true` 時，在物品清單中顯示「需要補充」標籤
- 可使用紅色或橘色視覺提示
- 類別篩選時，提醒標記仍需顯示

---

## 總結

本資料模型設計遵循以下原則：
1. **型別安全**：所有實體使用 TypeScript interface 定義（憲章原則 II）
2. **資料完整性**：明確的驗證規則與業務規則
3. **可擴充性**：支援 IndexedDB 版本管理與資料遷移
4. **關聯清晰**：明確的外鍵關係與 CASCADE 行為
5. **符合規格**：完全對應 spec.md 中定義的實體與需求

所有型別定義將實作於 `src/types/` 目錄，並在 `src/types/index.ts` 中統一匯出。
