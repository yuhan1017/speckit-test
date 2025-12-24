# Composable Layer Contracts

**Purpose**: 定義業務邏輯層的 Composable API 介面，封裝複雜邏輯並提供 Vue 組件使用。

---

## useStockCalculation

**職責**：計算庫存指標（剩餘天數、狀態判定等）

```typescript
// contracts/Composables/useStockCalculation.ts
import type { DailySupply } from '@/types/dailySupply';
import type { PurchaseRecord } from '@/types/purchaseRecord';
import type { StockMetrics } from '@/types/stockMetrics';

export interface UseStockCalculationReturn {
  /**
   * 計算單一日用品的庫存指標
   * @param supply - 日用品資料
   * @param purchases - 購買記錄清單
   * @returns StockMetrics - 計算得出的庫存指標
   */
  calculateMetrics(supply: DailySupply, purchases: PurchaseRecord[]): StockMetrics;

  /**
   * 批次計算多個日用品的庫存指標
   * @param supplies - 日用品清單
   * @param purchaseMap - 購買記錄 Map（key: dailySupplyId, value: PurchaseRecord[]）
   * @returns Map<number, StockMetrics> - 以日用品 ID 為 key 的指標 Map
   */
  calculateBatchMetrics(
    supplies: DailySupply[],
    purchaseMap: Map<number, PurchaseRecord[]>
  ): Map<number, StockMetrics>;

  /**
   * 計算加權平均日實際成本
   * @param purchases - 購買記錄清單
   * @param usageDays - 單次購買的使用天數
   * @returns number - 日實際成本
   */
  calculateDailyActualCost(purchases: PurchaseRecord[], usageDays: number): number;

  /**
   * 判定庫存狀態（按優先級）
   * @param remainingDays - 剩餘天數
   * @param remainingPercentage - 剩餘比例
   * @returns StockStatus - 狀態標籤
   */
  determineStatus(remainingDays: number, remainingPercentage: number): StockStatus;
}
```

**使用範例**：

```typescript
const { calculateMetrics } = useStockCalculation();

const supply: DailySupply = { /* ... */ };
const purchases: PurchaseRecord[] = [ /* ... */ ];

const metrics = calculateMetrics(supply, purchases);
console.log(metrics.remainingDays);  // 67
console.log(metrics.status);         // 'normal'
```

---

## useDailySupplies

**職責**：管理日用品的 CRUD 操作與狀態管理（整合 Repository + 計算邏輯）

```typescript
// contracts/Composables/useDailySupplies.ts
import type { Ref, ComputedRef } from 'vue';
import type { DailySupply } from '@/types/dailySupply';
import type { DailySupplyWithMetrics } from '@/types/dailySupply';
import type { CreateDailySupplyInput, UpdateDailySupplyInput } from '@/types/forms/dailySupplyForm';
import type { DailySupplyFilters, DailySupplySortOptions } from '@/types/filters/dailySupplyFilters';

export interface UseDailySuppliesReturn {
  // === 狀態 ===
  
  /**
   * 日用品清單（原始資料）
   */
  supplies: Ref<DailySupply[]>;

  /**
   * 帶庫存指標的日用品清單（計算後）
   */
  suppliesWithMetrics: ComputedRef<DailySupplyWithMetrics[]>;

  /**
   * 過濾後的日用品清單（含指標）
   */
  filteredSupplies: ComputedRef<DailySupplyWithMetrics[]>;

  /**
   * 載入狀態
   */
  loading: Ref<boolean>;

  /**
   * 錯誤訊息
   */
  error: Ref<Error | null>;

  /**
   * 過濾條件
   */
  filters: Ref<DailySupplyFilters>;

  /**
   * 排序選項
   */
  sortOptions: Ref<DailySupplySortOptions>;

  // === 方法 ===

  /**
   * 載入所有日用品
   */
  fetchAll(): Promise<void>;

  /**
   * 根據 ID 載入單一日用品
   * @param id - 日用品 ID
   * @returns Promise<DailySupplyWithMetrics | undefined>
   */
  fetchById(id: number): Promise<DailySupplyWithMetrics | undefined>;

  /**
   * 新增日用品
   * @param input - 表單輸入資料
   * @returns Promise<number> - 新增成功後的 ID
   */
  create(input: CreateDailySupplyInput): Promise<number>;

  /**
   * 更新日用品
   * @param id - 日用品 ID
   * @param input - 更新資料
   * @returns Promise<void>
   */
  update(id: number, input: UpdateDailySupplyInput): Promise<void>;

  /**
   * 刪除日用品（需使用者確認）
   * @param id - 日用品 ID
   * @returns Promise<void>
   */
  delete(id: number): Promise<void>;

  /**
   * 設定過濾條件
   * @param newFilters - 新的過濾條件
   */
  setFilters(newFilters: Partial<DailySupplyFilters>): void;

  /**
   * 設定排序選項
   * @param newSortOptions - 新的排序選項
   */
  setSortOptions(newSortOptions: DailySupplySortOptions): void;

  /**
   * 重置過濾條件與排序
   */
  resetFiltersAndSort(): void;

  /**
   * 計算統計摘要
   * @returns { total: number; needRestock: number; runningLow: number; depleted: number }
   */
  getSummary(): ComputedRef<{
    total: number;
    needRestock: number;
    runningLow: number;
    depleted: number;
  }>;
}
```

**使用範例**：

```vue
<script setup lang="ts">
import { onMounted } from 'vue';
import { useDailySupplies } from '@/composables/useDailySupplies';

const {
  suppliesWithMetrics,
  filteredSupplies,
  loading,
  error,
  fetchAll,
  setFilters
} = useDailySupplies();

onMounted(async () => {
  await fetchAll();
});

const filterByCategory = (categoryId: number) => {
  setFilters({ categoryId });
};
</script>

<template>
  <div v-if="loading">載入中...</div>
  <div v-else-if="error">{{ error.message }}</div>
  <div v-else>
    <div v-for="supply in filteredSupplies" :key="supply.id">
      {{ supply.name }} - 剩餘 {{ supply.metrics.remainingDays }} 天
    </div>
  </div>
</template>
```

---

## usePurchaseRecords

**職責**：管理購買記錄的 CRUD 操作

```typescript
// contracts/Composables/usePurchaseRecords.ts
import type { Ref } from 'vue';
import type { PurchaseRecord } from '@/types/purchaseRecord';
import type { CreatePurchaseRecordInput } from '@/types/forms/purchaseRecordForm';

export interface UsePurchaseRecordsReturn {
  // === 狀態 ===

  /**
   * 購買記錄清單
   */
  purchases: Ref<PurchaseRecord[]>;

  /**
   * 載入狀態
   */
  loading: Ref<boolean>;

  /**
   * 錯誤訊息
   */
  error: Ref<Error | null>;

  // === 方法 ===

  /**
   * 載入特定日用品的所有購買記錄
   * @param dailySupplyId - 日用品 ID
   */
  fetchByDailySupply(dailySupplyId: number): Promise<void>;

  /**
   * 新增購買記錄（觸發庫存重新計算）
   * @param input - 表單輸入資料
   * @returns Promise<number> - 新增成功後的 ID
   */
  create(input: CreatePurchaseRecordInput): Promise<number>;

  /**
   * 更新購買記錄
   * @param id - 購買記錄 ID
   * @param updates - 更新資料
   * @returns Promise<void>
   */
  update(id: number, updates: Partial<CreatePurchaseRecordInput>): Promise<void>;

  /**
   * 刪除購買記錄（觸發庫存重新計算）
   * @param id - 購買記錄 ID
   * @returns Promise<void>
   */
  delete(id: number): Promise<void>;

  /**
   * 取得最早的購買日期
   * @param dailySupplyId - 日用品 ID
   * @returns Promise<Date | null>
   */
  getEarliestPurchaseDate(dailySupplyId: number): Promise<Date | null>;

  /**
   * 取得最近的購買日期
   * @param dailySupplyId - 日用品 ID
   * @returns Promise<Date | null>
   */
  getLatestPurchaseDate(dailySupplyId: number): Promise<Date | null>;
}
```

**使用範例**：

```typescript
const { create } = usePurchaseRecords();

const handlePurchase = async () => {
  const input: CreatePurchaseRecordInput = {
    dailySupplyId: 1,
    purchaseDate: new Date(),
    quantity: 2,
    actualCost: 120
  };

  await create(input);
  // 自動觸發相關日用品的庫存重新計算
};
```

---

## useCategories

**職責**：管理分類的 CRUD 操作

```typescript
// contracts/Composables/useCategories.ts
import type { Ref } from 'vue';
import type { Category } from '@/types/category';

export interface UseCategoriesReturn {
  // === 狀態 ===

  /**
   * 分類清單
   */
  categories: Ref<Category[]>;

  /**
   * 載入狀態
   */
  loading: Ref<boolean>;

  /**
   * 錯誤訊息
   */
  error: Ref<Error | null>;

  // === 方法 ===

  /**
   * 載入所有分類
   */
  fetchAll(): Promise<void>;

  /**
   * 新增分類
   * @param name - 分類名稱
   * @param isDefault - 是否為預設分類
   * @returns Promise<number> - 新增成功後的 ID
   */
  create(name: string, isDefault?: boolean): Promise<number>;

  /**
   * 更新分類名稱
   * @param id - 分類 ID
   * @param newName - 新的分類名稱
   * @returns Promise<void>
   */
  update(id: number, newName: string): Promise<void>;

  /**
   * 刪除分類（檢查是否有關聯日用品）
   * @param id - 分類 ID
   * @returns Promise<void>
   * @throws Error - 若為預設分類或有關聯日用品
   */
  delete(id: number): Promise<void>;

  /**
   * 檢查分類名稱是否已存在
   * @param name - 分類名稱
   * @returns Promise<boolean>
   */
  isNameExists(name: string): Promise<boolean>;
}
```

---

## useStatusBadge

**職責**：提供狀態標籤的視覺化配置（UI 邏輯）

```typescript
// contracts/Composables/useStatusBadge.ts
import type { StockStatus } from '@/types/stockMetrics';

export interface StatusConfig {
  label: string;         // 顯示文字
  classes: string;       // Tailwind CSS 類別
  icon: string;          // 圖示文字
  ariaLabel: string;     // 無障礙標籤
}

export interface UseStatusBadgeReturn {
  /**
   * 取得狀態配置
   * @param status - 庫存狀態
   * @returns StatusConfig
   */
  getConfig(status: StockStatus): StatusConfig;

  /**
   * 取得狀態顏色（用於圖表等）
   * @param status - 庫存狀態
   * @returns string - Hex 顏色碼
   */
  getColor(status: StockStatus): string;

  /**
   * 取得狀態優先級（數字越小優先級越高）
   * @param status - 庫存狀態
   * @returns number
   */
  getPriority(status: StockStatus): number;
}
```

**使用範例**：

```vue
<script setup lang="ts">
import { useStatusBadge } from '@/composables/useStatusBadge';

const { getConfig } = useStatusBadge();

const props = defineProps<{
  status: StockStatus;
}>();

const config = computed(() => getConfig(props.status));
</script>

<template>
  <span :class="['badge', config.classes]" :aria-label="config.ariaLabel">
    <span>{{ config.icon }}</span>
    <span>{{ config.label }}</span>
  </span>
</template>
```

---

## useFormValidation

**職責**：提供表單驗證邏輯

```typescript
// contracts/Composables/useFormValidation.ts
import type { Ref } from 'vue';
import type { ValidationResult } from '@/utils/validation';

export interface UseFormValidationReturn<T> {
  /**
   * 驗證結果
   */
  validationResult: Ref<ValidationResult>;

  /**
   * 是否正在驗證
   */
  isValidating: Ref<boolean>;

  /**
   * 驗證表單
   * @param input - 表單輸入資料
   * @returns Promise<boolean> - 驗證是否通過
   */
  validate(input: T): Promise<boolean>;

  /**
   * 取得特定欄位的錯誤訊息
   * @param fieldName - 欄位名稱
   * @returns string | undefined
   */
  getFieldError(fieldName: keyof T): string | undefined;

  /**
   * 清除所有驗證錯誤
   */
  clearErrors(): void;

  /**
   * 清除特定欄位的錯誤
   * @param fieldName - 欄位名稱
   */
  clearFieldError(fieldName: keyof T): void;
}
```

**使用範例**：

```vue
<script setup lang="ts">
import { useFormValidation } from '@/composables/useFormValidation';
import type { CreateDailySupplyInput } from '@/types/forms/dailySupplyForm';

const { validate, getFieldError, validationResult } = useFormValidation<CreateDailySupplyInput>();

const formData = ref<CreateDailySupplyInput>({
  name: '',
  categoryId: 0,
  isConsumable: true,
  budget: 0,
  usageDays: 30
});

const handleSubmit = async () => {
  const isValid = await validate(formData.value);
  if (isValid) {
    // 提交表單
  }
};
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <input v-model="formData.name" />
    <span v-if="getFieldError('name')" class="error">{{ getFieldError('name') }}</span>
  </form>
</template>
```

---

## Composable 設計原則

### 1. 單一職責
每個 Composable 只負責一件事：
- ✅ `useStockCalculation` 只做計算
- ✅ `useDailySupplies` 只管理日用品狀態
- ❌ 避免混合 UI 邏輯與業務邏輯

### 2. 可測試性
所有 Composable 可獨立測試：

```typescript
// tests/composables/useStockCalculation.test.ts
import { useStockCalculation } from '@/composables/useStockCalculation';

describe('useStockCalculation', () => {
  it('should calculate remaining days correctly', () => {
    const { calculateMetrics } = useStockCalculation();
    
    const supply: DailySupply = {
      id: 1,
      name: '牙膏',
      usageDays: 90,
      budget: 150,
      // ...
    };

    const purchases: PurchaseRecord[] = [
      {
        id: 1,
        dailySupplyId: 1,
        purchaseDate: new Date('2025-12-01'),
        quantity: 1,
        actualCost: 120,
        createdAt: new Date()
      }
    ];

    const metrics = calculateMetrics(supply, purchases);

    expect(metrics.totalAvailableDays).toBe(90);
    // 假設今天是 2025-12-24，已消耗 23 天
    expect(metrics.remainingDays).toBe(67);
  });
});
```

### 3. 依賴注入（可選）
複雜 Composable 可接受依賴：

```typescript
export function useDailySupplies(
  repository: DailySupplyRepository = dailySupplyRepositoryImpl,
  calculator: UseStockCalculationReturn = useStockCalculation()
) {
  // 實作...
}
```

### 4. 響應式設計
暴露響應式狀態供組件使用：

```typescript
export function useDailySupplies() {
  const supplies = ref<DailySupply[]>([]);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  // computed 自動響應依賴變化
  const suppliesWithMetrics = computed(() => {
    return supplies.value.map(supply => ({
      ...supply,
      metrics: calculateMetrics(supply, /* purchases */)
    }));
  });

  return {
    supplies,
    suppliesWithMetrics,
    loading,
    error
  };
}
```

---

## Contract Validation Checklist

- [ ] 所有 Composable 有明確 `Return` 型別定義
- [ ] 暴露的狀態均為 `Ref` 或 `ComputedRef`
- [ ] 非同步方法回傳 `Promise<T>`
- [ ] 錯誤處理暴露 `error` ref
- [ ] 載入狀態暴露 `loading` ref
- [ ] 提供清晰的使用範例
- [ ] 文件說明何時觸發副作用（如重新計算）
