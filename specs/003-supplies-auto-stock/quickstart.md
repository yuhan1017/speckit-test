# Quickstart Guide: 個人日用品庫存管理工具（自動追蹤消耗）

**Feature**: 003-supplies-auto-stock  
**Branch**: `003-supplies-auto-stock`  
**Audience**: 開發者快速上手指南

---

## 前置條件

### 環境需求

- **Node.js**: v18+ (建議 v20 LTS)
- **包管理器**: npm / pnpm / yarn
- **瀏覽器**: Chrome 90+, Firefox 88+, Edge 90+, Safari 14+（支援 IndexedDB）
- **IDE**: VSCode + Volar 擴充功能

### 專案技術棧

| 技術 | 版本 | 用途 |
|------|------|------|
| Vue 3 | 3.3+ | 前端框架（Composition API） |
| TypeScript | 5.x | 型別系統（嚴格模式） |
| Pinia | 2.x | 狀態管理 |
| Dexie.js | 3.x | IndexedDB 封裝庫 |
| Tailwind CSS | 3.4.0 | 樣式系統 |
| Vite | 5.x | 建置工具 |

---

## 快速開始（5 分鐘）

### 1. 切換分支並安裝依賴

```bash
# 切換到功能分支
git checkout 003-supplies-auto-stock

# 安裝依賴（若使用 pnpm）
pnpm install

# 啟動開發伺服器
pnpm dev
```

### 2. 驗證環境

開啟瀏覽器訪問 `http://localhost:5173`，應能看到：
- 日用品清單頁面
- 可新增/編輯/刪除日用品
- 可記錄購買行為
- 自動計算剩餘天數與狀態標籤

### 3. 開發者工具檢查

開啟 Chrome DevTools → Application → IndexedDB：
- 應看到 `SuppliesDatabase` 資料庫
- 內含三張表：`dailySupplies`, `purchaseRecords`, `categories`
- 預設分類已初始化（清潔用品、個人衛生、食品）

---

## 專案結構導覽

```
src/
├── components/              # Vue 元件
│   ├── DailySupplyList.vue      # 日用品清單
│   ├── DailySupplyForm.vue      # 新增/編輯表單
│   ├── PurchaseDialog.vue       # 購買記錄對話框
│   ├── StatusBadge.vue          # 狀態標籤元件
│   └── CategoryFilter.vue       # 分類篩選器
│
├── composables/             # 可重用邏輯（Composition API）
│   ├── useStockCalculation.ts   # 庫存計算邏輯
│   ├── useDailySupplies.ts      # 日用品 CRUD + 狀態管理
│   ├── usePurchaseRecords.ts    # 購買記錄 CRUD
│   ├── useCategories.ts         # 分類管理
│   ├── useStatusBadge.ts        # 狀態標籤配置
│   └── useFormValidation.ts     # 表單驗證
│
├── stores/                  # Pinia stores
│   ├── dailySupplyStore.ts      # 日用品全局狀態
│   └── categoryStore.ts         # 分類全局狀態
│
├── types/                   # TypeScript 型別定義
│   ├── dailySupply.ts           # DailySupply, DailySupplyWithMetrics
│   ├── purchaseRecord.ts        # PurchaseRecord
│   ├── category.ts              # Category, DEFAULT_CATEGORIES
│   ├── stockMetrics.ts          # StockMetrics, StockStatus
│   ├── forms/
│   │   ├── dailySupplyForm.ts   # CreateDailySupplyInput, UpdateDailySupplyInput
│   │   └── purchaseRecordForm.ts# CreatePurchaseRecordInput
│   ├── filters/
│   │   └── dailySupplyFilters.ts# DailySupplyFilters, SortOptions
│   └── guards/
│       └── typeGuards.ts        # isDailySupply(), isPurchaseRecord()
│
├── db/                      # IndexedDB 存取層
│   ├── schema.ts                # Dexie.js schema 定義（AppDatabase）
│   ├── repository/
│   │   ├── dailySupplyRepository.ts     # DailySupply CRUD
│   │   ├── purchaseRecordRepository.ts  # PurchaseRecord CRUD
│   │   └── categoryRepository.ts        # Category CRUD
│   └── migrations/
│       └── v3Migration.ts       # Schema v3 遷移腳本
│
├── utils/                   # 工具函式
│   ├── dateCalculation.ts       # 日期計算工具
│   └── validation.ts            # 表單驗證工具
│
└── views/                   # 路由頁面
    ├── DailySuppliesView.vue    # 主要頁面（清單 + 操作）
    └── PurchaseHistoryView.vue  # 購買歷史頁面（可選）
```

---

## 核心概念速覽

### 1. 資料流向

```
用戶操作（UI）
    ↓
Vue 元件（DailySupplyList.vue）
    ↓
Composable（useDailySupplies）
    ↓
Repository（dailySupplyRepository）
    ↓
IndexedDB（Dexie.js）
```

### 2. 庫存計算邏輯（核心創新）

```typescript
// 並行消耗模式（clarified in spec.md）
累計可用天數 = Σ(使用天數 × 購買數量)
已消耗天數 = 當前日期 - 最早購買日期
剩餘天數 = 累計可用天數 - 已消耗天數

// 加權平均成本
日實際成本 = Σ(購買記錄實際成本) ÷ Σ(購買記錄可用天數)
```

### 3. 狀態判定優先級

```typescript
// 按優先級判定（只顯示最高優先級狀態）
if (剩餘天數 < 0) → 'depleted' (已用完)
else if (剩餘比例 ≤ 20%) → 'need-restock' (需要補充)
else if (剩餘天數 ≤ 7) → 'running-low' (即將用完)
else → 'normal' (正常)
```

---

## 開發工作流程

### A. 新增功能（範例：新增「批次購買」功能）

#### Step 1: 定義型別

```typescript
// src/types/forms/batchPurchaseForm.ts
export interface BatchPurchaseInput {
  dailySupplyIds: number[];  // 批次選擇的物品 ID
  purchaseDate: Date;
  quantities: Map<number, number>;  // key: dailySupplyId, value: quantity
  actualCosts: Map<number, number>; // key: dailySupplyId, value: cost
}
```

#### Step 2: 擴展 Repository（若需要）

```typescript
// src/db/repository/purchaseRecordRepository.ts
async bulkCreate(records: Omit<PurchaseRecord, 'id' | 'createdAt'>[]): Promise<number[]> {
  return await db.purchaseRecords.bulkAdd(records);
}
```

#### Step 3: 建立 Composable

```typescript
// src/composables/useBatchPurchase.ts
export function useBatchPurchase() {
  const { create } = usePurchaseRecords();

  const submitBatch = async (input: BatchPurchaseInput) => {
    const records = input.dailySupplyIds.map(id => ({
      dailySupplyId: id,
      purchaseDate: input.purchaseDate,
      quantity: input.quantities.get(id)!,
      actualCost: input.actualCosts.get(id)!
    }));

    for (const record of records) {
      await create(record);
    }
  };

  return { submitBatch };
}
```

#### Step 4: 建立 UI 元件

```vue
<!-- src/components/BatchPurchaseDialog.vue -->
<script setup lang="ts">
import { ref } from 'vue';
import { useBatchPurchase } from '@/composables/useBatchPurchase';

const { submitBatch } = useBatchPurchase();

const selectedIds = ref<number[]>([]);
// ... 表單邏輯
</script>

<template>
  <!-- 批次購買表單 UI -->
</template>
```

### B. 修改既有功能（範例：調整狀態判定規則）

#### Step 1: 修改計算邏輯

```typescript
// src/composables/useStockCalculation.ts
const determineStatus = (remainingDays: number, remainingPercentage: number): StockStatus => {
  if (remainingDays < 0) return 'depleted';
  if (remainingPercentage <= 15) return 'need-restock';  // 從 20% 改為 15%
  if (remainingDays <= 10) return 'running-low';          // 從 7 天改為 10 天
  return 'normal';
};
```

#### Step 2: 更新測試

```typescript
// tests/composables/useStockCalculation.test.ts
it('should mark as need-restock when percentage <= 15%', () => {
  const status = determineStatus(20, 15);  // 20 天剩餘，15% 比例
  expect(status).toBe('need-restock');
});
```

#### Step 3: 更新文件

更新 `/specs/003-supplies-auto-stock/spec.md` 的 FR-021 規則描述。

---

## 常見開發任務

### 1. 新增日用品

```typescript
import { useDailySupplies } from '@/composables/useDailySupplies';

const { create } = useDailySupplies();

const handleSubmit = async () => {
  const id = await create({
    name: '牙膏',
    categoryId: 2,  // 個人衛生
    isConsumable: true,
    budget: 150,
    usageDays: 90
  });
  console.log('Created with ID:', id);
};
```

### 2. 記錄購買

```typescript
import { usePurchaseRecords } from '@/composables/usePurchaseRecords';

const { create } = usePurchaseRecords();

const handlePurchase = async (dailySupplyId: number) => {
  await create({
    dailySupplyId,
    purchaseDate: new Date(),
    quantity: 2,
    actualCost: 120
  });
  // 自動觸發庫存重新計算
};
```

### 3. 篩選與排序

```typescript
import { useDailySupplies } from '@/composables/useDailySupplies';

const { setFilters, setSortOptions, filteredSupplies } = useDailySupplies();

// 篩選個人衛生類別
setFilters({ categoryId: 2 });

// 按剩餘天數升序排序
setSortOptions({ field: 'remainingDays', order: 'asc' });
```

### 4. 計算庫存指標

```typescript
import { useStockCalculation } from '@/composables/useStockCalculation';

const { calculateMetrics } = useStockCalculation();

const supply: DailySupply = { /* ... */ };
const purchases: PurchaseRecord[] = [ /* ... */ ];

const metrics = calculateMetrics(supply, purchases);

console.log(metrics.remainingDays);        // 67
console.log(metrics.status);               // 'normal'
console.log(metrics.dailyActualCost);      // 1.33
```

---

## 測試策略

### 單元測試（Repository 層）

```bash
# 執行所有測試
pnpm test

# 執行特定檔案
pnpm test dailySupplyRepository.test.ts

# 監聽模式
pnpm test:watch
```

**範例測試**：

```typescript
// tests/db/repository/dailySupplyRepository.test.ts
import { dailySupplyRepository } from '@/db/repository/dailySupplyRepository';
import { db } from '@/db/schema';

describe('DailySupplyRepository', () => {
  beforeEach(async () => {
    await db.dailySupplies.clear();
  });

  it('should create and retrieve a daily supply', async () => {
    const id = await dailySupplyRepository.create({
      name: '牙膏',
      categoryId: 1,
      isConsumable: true,
      budget: 150,
      usageDays: 90
    });

    const retrieved = await dailySupplyRepository.getById(id);
    expect(retrieved).toBeDefined();
    expect(retrieved!.name).toBe('牙膏');
  });
});
```

### 整合測試（Composable 層）

```typescript
// tests/composables/useDailySupplies.test.ts
import { useDailySupplies } from '@/composables/useDailySupplies';

describe('useDailySupplies', () => {
  it('should fetch all supplies with metrics', async () => {
    const { fetchAll, suppliesWithMetrics } = useDailySupplies();
    
    await fetchAll();
    
    expect(suppliesWithMetrics.value.length).toBeGreaterThan(0);
    expect(suppliesWithMetrics.value[0].metrics).toBeDefined();
  });
});
```

---

## 除錯技巧

### 1. IndexedDB 資料檢視

Chrome DevTools → Application → IndexedDB → SuppliesDatabase：
- 查看 `dailySupplies` 表的資料
- 查看 `purchaseRecords` 表的關聯記錄
- 驗證索引是否正確建立

### 2. Vue DevTools

安裝 [Vue DevTools](https://devtools.vuejs.org/)：
- 檢視元件樹狀結構
- 監控 Pinia store 狀態變化
- 追蹤 computed 屬性的計算過程

### 3. 計算邏輯除錯

在 `useStockCalculation` 中加入 console.log：

```typescript
const calculateMetrics = (supply: DailySupply, purchases: PurchaseRecord[]): StockMetrics => {
  console.log('Calculating metrics for:', supply.name);
  console.log('Purchases:', purchases.length);
  
  const totalAvailableDays = purchases.reduce(/* ... */);
  console.log('Total available days:', totalAvailableDays);
  
  // ...
};
```

### 4. 型別檢查

```bash
# TypeScript 型別檢查
pnpm type-check

# ESLint 檢查
pnpm lint

# 自動修正
pnpm lint:fix
```

---

## 效能優化建議

### 1. 計算結果快取

使用 `computed` 避免重複計算：

```typescript
const suppliesWithMetrics = computed(() => {
  // computed 會自動快取，只在依賴變更時重新計算
  return supplies.value.map(supply => ({
    ...supply,
    metrics: calculateMetrics(supply, purchaseMap.value.get(supply.id!) || [])
  }));
});
```

### 2. 批次查詢優化

避免 N+1 查詢問題：

```typescript
// ❌ 避免
for (const supply of supplies) {
  const purchases = await purchaseRecordRepository.getByDailySupply(supply.id!);
  // ...
}

// ✅ 推薦
const allPurchases = await purchaseRecordRepository.getAll();
const purchaseMap = new Map<number, PurchaseRecord[]>();
for (const purchase of allPurchases) {
  if (!purchaseMap.has(purchase.dailySupplyId)) {
    purchaseMap.set(purchase.dailySupplyId, []);
  }
  purchaseMap.get(purchase.dailySupplyId)!.push(purchase);
}
```

### 3. 虛擬滾動（清單 > 100 項時）

考慮使用 `vue-virtual-scroller`：

```bash
pnpm add vue-virtual-scroller
```

---

## 常見問題 (FAQ)

### Q1: 如何重置 IndexedDB 資料庫？

```typescript
// 開發者工具 Console 執行
await db.delete();
location.reload();  // 重新載入頁面會重新初始化
```

### Q2: 如何匯出/匯入資料？

```typescript
// 匯出
const exportData = async () => {
  const supplies = await db.dailySupplies.toArray();
  const purchases = await db.purchaseRecords.toArray();
  const categories = await db.categories.toArray();
  
  const blob = new Blob([JSON.stringify({ supplies, purchases, categories })], {
    type: 'application/json'
  });
  // 下載邏輯...
};

// 匯入
const importData = async (file: File) => {
  const text = await file.text();
  const data = JSON.parse(text);
  
  await db.transaction('rw', [db.dailySupplies, db.purchaseRecords, db.categories], async () => {
    await db.dailySupplies.bulkAdd(data.supplies);
    await db.purchaseRecords.bulkAdd(data.purchases);
    await db.categories.bulkAdd(data.categories);
  });
};
```

### Q3: 如何處理日期時區問題？

統一使用午夜標準化：

```typescript
const normalizeDate = (date: Date): Date => {
  const normalized = new Date(date);
  normalized.setHours(0, 0, 0, 0);
  return normalized;
};
```

---

## 下一步

- 🚀 開始實作：閱讀 [data-model.md](./data-model.md) 瞭解完整型別定義
- 📋 檢視契約：參考 [contracts/](./contracts/) 目錄瞭解介面規範
- 🧪 撰寫測試：遵循 Repository → Composable → Component 的測試策略
- 📖 更新文件：完成功能後更新 [spec.md](./spec.md) 的實作狀態

---

**Happy Coding! 🎉**
