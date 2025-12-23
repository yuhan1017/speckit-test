# Component Contracts：個人日用品庫存管理工具

**功能**: [spec.md](../spec.md) | **實作計畫**: [plan.md](../plan.md)  
**契約版本**: 1.0.0 | **建立日期**: 2025-12-23

## 概述

本文件定義系統中所有 Vue 元件的介面契約（Props、Emits、Slots）與 Composables 的 API。由於此專案為純前端應用（符合憲章原則 I），無後端 API 契約，故定義元件間的互動契約。

---

## 元件契約

### 1. DailySupplyForm（日用品表單元件）

**用途**: 新增或編輯日用品的表單元件

**檔案路徑**: `src/components/DailySupplyForm.vue`

**Props**:

```typescript
interface DailySupplyFormProps {
  // 編輯模式：傳入現有物品資料
  modelValue?: DailySupply;
  // 表單模式：'create' | 'edit'
  mode: 'create' | 'edit';
}
```

**Emits**:

```typescript
interface DailySupplyFormEmits {
  // 提交表單（傳回完整物品資料）
  (event: 'submit', value: CreateDailySupplyInput | UpdateDailySupplyInput): void;
  // 取消操作
  (event: 'cancel'): void;
  // 表單驗證狀態變更
  (event: 'validation-change', isValid: boolean): void;
}
```

**功能需求**:
- 顯示所有必填與選填欄位
- 即時驗證（blur 或 input 事件）
- 提交前統一驗證
- 同名物品警告（顯示但不阻止）
- 預設值處理（新增模式：`currentStock: 0`, `reorderPoint: 1`）

---

### 2. DailySupplyList（日用品清單元件）

**用途**: 顯示日用品清單，支援類別篩選與補貨提醒

**檔案路徑**: `src/components/DailySupplyList.vue`

**Props**:

```typescript
interface DailySupplyListProps {
  // 物品清單
  supplies: DailySupply[];
  // 選中的類別ID（用於篩選），undefined 表示「全部」
  selectedCategoryId?: number;
  // 載入狀態
  loading?: boolean;
}
```

**Emits**:

```typescript
interface DailySupplyListEmits {
  // 點擊編輯物品
  (event: 'edit', supply: DailySupply): void;
  // 點擊刪除物品
  (event: 'delete', supplyId: number): void;
  // 點擊調整庫存（開啟庫存調整對話框）
  (event: 'adjust-stock', supply: DailySupply): void;
}
```

**Slots**:

```typescript
interface DailySupplyListSlots {
  // 空狀態插槽（無物品時顯示）
  empty?: () => VNode;
  // 補貨提醒標籤插槽（可自訂樣式）
  'reorder-badge'?: (props: { supply: DailySupply }) => VNode;
}
```

**功能需求**:
- 顯示物品基本資訊（名稱、類別、品牌、規格、庫存）
- 標示「需要補充」（`currentStock <= reorderPoint`）
- 支援類別篩選（僅顯示指定類別）
- 空狀態提示（「此類別目前無物品」）

---

### 3. CategoryFilter（類別篩選元件）

**用途**: 類別篩選下拉選單或按鈕群組

**檔案路徑**: `src/components/CategoryFilter.vue`

**Props**:

```typescript
interface CategoryFilterProps {
  // 所有類別清單
  categories: Category[];
  // 目前選中的類別ID，undefined 表示「全部」
  modelValue?: number;
}
```

**Emits**:

```typescript
interface CategoryFilterEmits {
  // 類別變更（v-model）
  (event: 'update:modelValue', categoryId: number | undefined): void;
  // 新增自訂類別
  (event: 'add-category'): void;
}
```

**功能需求**:
- 顯示「全部」選項（值為 `undefined`）
- 顯示所有預設與自訂類別
- 提供「新增類別」按鈕或選項
- 視覺化目前選中狀態

---

### 4. StockAdjustment（庫存調整元件）

**用途**: 調整物品庫存（使用/補貨）的對話框或表單

**檔案路徑**: `src/components/StockAdjustment.vue`

**Props**:

```typescript
interface StockAdjustmentProps {
  // 要調整的物品
  supply: DailySupply;
  // 對話框顯示狀態
  visible: boolean;
}
```

**Emits**:

```typescript
interface StockAdjustmentEmits {
  // 確認調整（傳回調整類型與數量）
  (event: 'confirm', adjustment: StockAdjustmentData): void;
  // 取消調整
  (event: 'cancel'): void;
  // 關閉對話框
  (event: 'update:visible', visible: boolean): void;
}

interface StockAdjustmentData {
  type: 'use' | 'restock';  // 使用 | 補貨
  quantity: number;          // 調整數量（正整數）
}
```

**功能需求**:
- 顯示目前庫存與補貨點
- 選擇調整類型（使用/補貨）
- 輸入調整數量
- 驗證：使用時數量不可超過 `currentStock`（顯示錯誤並阻止）
- 補貨時無上限限制

---

## Composables 契約

### 1. useDailySupplies（日用品邏輯）

**檔案路徑**: `src/composables/useDailySupplies.ts`

**API**:

```typescript
export function useDailySupplies() {
  // === 狀態 ===
  const supplies = ref<DailySupply[]>([]);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  // === 方法 ===
  // 載入所有物品
  async function loadSupplies(): Promise<void>;
  
  // 依類別載入物品
  async function loadSuppliesByCategory(categoryId: number): Promise<void>;
  
  // 建立物品
  async function createSupply(input: CreateDailySupplyInput): Promise<number>;
  
  // 更新物品
  async function updateSupply(id: number, input: UpdateDailySupplyInput): Promise<void>;
  
  // 刪除物品
  async function deleteSupply(id: number): Promise<void>;
  
  // 調整庫存
  async function adjustStock(id: number, adjustment: StockAdjustmentData): Promise<void>;
  
  // 檢查是否需要補貨（衍生邏輯）
  function needsReorder(supply: DailySupply): boolean;
  
  // 檢查同名物品（用於警告）
  async function checkDuplicateName(name: string, excludeId?: number): Promise<boolean>;

  return {
    supplies,
    loading,
    error,
    loadSupplies,
    loadSuppliesByCategory,
    createSupply,
    updateSupply,
    deleteSupply,
    adjustStock,
    needsReorder,
    checkDuplicateName
  };
}
```

---

### 2. useCategories（類別邏輯）

**檔案路徑**: `src/composables/useCategories.ts`

**API**:

```typescript
export function useCategories() {
  // === 狀態 ===
  const categories = ref<Category[]>([]);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  // === 方法 ===
  // 載入所有類別
  async function loadCategories(): Promise<void>;
  
  // 初始化預設類別（首次啟動）
  async function initializeDefaultCategories(): Promise<void>;
  
  // 建立自訂類別
  async function createCategory(input: CreateCategoryInput): Promise<number>;
  
  // 更新類別
  async function updateCategory(id: number, input: Partial<CreateCategoryInput>): Promise<void>;
  
  // 刪除類別（需檢查是否有物品使用）
  async function deleteCategory(id: number): Promise<void>;
  
  // 檢查類別是否被使用
  async function isCategoryInUse(id: number): Promise<boolean>;

  return {
    categories,
    loading,
    error,
    loadCategories,
    initializeDefaultCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    isCategoryInUse
  };
}
```

---

### 3. useStockCalculation（庫存計算邏輯）

**檔案路徑**: `src/composables/useStockCalculation.ts`

**API**:

```typescript
export function useStockCalculation() {
  // 計算調整後的庫存
  function calculateAdjustedStock(
    currentStock: number,
    adjustment: StockAdjustmentData
  ): number;
  
  // 驗證庫存調整是否合法
  function validateStockAdjustment(
    currentStock: number,
    adjustment: StockAdjustmentData
  ): { valid: boolean; error?: string };
  
  // 計算建議補貨數量（基於補貨點與目前庫存）
  function suggestRestockQuantity(supply: DailySupply): number;

  return {
    calculateAdjustedStock,
    validateStockAdjustment,
    suggestRestockQuantity
  };
}
```

---

## Repository 契約

### DailySupplyRepository

**檔案路徑**: `src/db/dailySupplyRepository.ts`

**API**:

```typescript
export class DailySupplyRepository {
  // 取得所有物品
  async getAll(): Promise<DailySupply[]>;
  
  // 依 ID 取得物品
  async getById(id: number): Promise<DailySupply | undefined>;
  
  // 依類別取得物品
  async getByCategory(categoryId: number): Promise<DailySupply[]>;
  
  // 建立物品
  async create(input: CreateDailySupplyInput): Promise<number>;
  
  // 更新物品
  async update(id: number, changes: UpdateDailySupplyInput): Promise<void>;
  
  // 刪除物品
  async delete(id: number): Promise<void>;
  
  // 檢查同名物品
  async findByName(name: string): Promise<DailySupply[]>;
  
  // 取得需要補貨的物品
  async getSuppliesNeedingReorder(): Promise<DailySupply[]>;
}
```

---

### CategoryRepository

**檔案路徑**: `src/db/categoryRepository.ts`

**API**:

```typescript
export class CategoryRepository {
  // 取得所有類別
  async getAll(): Promise<Category[]>;
  
  // 依 ID 取得類別
  async getById(id: number): Promise<Category | undefined>;
  
  // 建立類別
  async create(input: CreateCategoryInput): Promise<number>;
  
  // 更新類別
  async update(id: number, changes: Partial<CreateCategoryInput>): Promise<void>;
  
  // 刪除類別
  async delete(id: number): Promise<void>;
  
  // 檢查類別名稱是否存在
  async existsByName(name: string): Promise<boolean>;
  
  // 批次建立（用於初始化預設類別）
  async bulkCreate(inputs: CreateCategoryInput[]): Promise<number[]>;
}
```

---

## 錯誤處理契約

### 標準錯誤格式

所有 Repository 與 Composable 錯誤應拋出標準化的錯誤物件：

```typescript
// src/types/error.ts
export class AppError extends Error {
  constructor(
    public code: string,           // 錯誤代碼，例如 'DUPLICATE_NAME'
    message: string,                // 使用者友善的錯誤訊息
    public originalError?: Error    // 原始錯誤（可選）
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// 常見錯誤代碼
export const ErrorCodes = {
  DUPLICATE_NAME: 'DUPLICATE_NAME',
  CATEGORY_IN_USE: 'CATEGORY_IN_USE',
  INVALID_STOCK_ADJUSTMENT: 'INVALID_STOCK_ADJUSTMENT',
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  DB_ERROR: 'DB_ERROR'
} as const;
```

---

## Store 契約（Pinia）

### DailySupplyStore

**檔案路徑**: `src/stores/dailySupplyStore.ts`

**State**:

```typescript
interface DailySupplyState {
  supplies: DailySupply[];
  selectedSupply: DailySupply | null;
  loading: boolean;
  error: Error | null;
}
```

**Getters**:

```typescript
interface DailySupplyGetters {
  // 取得需要補貨的物品
  suppliesNeedingReorder: (state: DailySupplyState) => DailySupply[];
  
  // 依類別篩選物品
  suppliesByCategory: (state: DailySupplyState) => (categoryId: number) => DailySupply[];
  
  // 統計資訊
  totalSupplies: (state: DailySupplyState) => number;
  totalNeedingReorder: (state: DailySupplyState) => number;
}
```

**Actions**:

```typescript
interface DailySupplyActions {
  loadSupplies(): Promise<void>;
  loadSupply(id: number): Promise<void>;
  createSupply(input: CreateDailySupplyInput): Promise<number>;
  updateSupply(id: number, input: UpdateDailySupplyInput): Promise<void>;
  deleteSupply(id: number): Promise<void>;
  adjustStock(id: number, adjustment: StockAdjustmentData): Promise<void>;
}
```

---

### CategoryStore

**檔案路徑**: `src/stores/categoryStore.ts`

**State**:

```typescript
interface CategoryState {
  categories: Category[];
  selectedCategoryId: number | undefined;  // undefined = 全部
  loading: boolean;
  error: Error | null;
}
```

**Getters**:

```typescript
interface CategoryGetters {
  // 預設類別
  defaultCategories: (state: CategoryState) => Category[];
  
  // 自訂類別
  customCategories: (state: CategoryState) => Category[];
  
  // 依 ID 取得類別
  getCategoryById: (state: CategoryState) => (id: number) => Category | undefined;
}
```

**Actions**:

```typescript
interface CategoryActions {
  loadCategories(): Promise<void>;
  initializeDefaults(): Promise<void>;
  createCategory(input: CreateCategoryInput): Promise<number>;
  updateCategory(id: number, input: Partial<CreateCategoryInput>): Promise<void>;
  deleteCategory(id: number): Promise<void>;
  setSelectedCategory(id: number | undefined): void;
}
```

---

## 總結

本契約定義確保：
1. **型別安全**：所有介面使用 TypeScript 定義（憲章原則 II）
2. **元件解耦**：清晰的 Props/Emits 契約
3. **邏輯重用**：Composables 提供可測試的業務邏輯
4. **資料存取分離**：Repository 層統一 IndexedDB 操作
5. **錯誤一致性**：標準化的錯誤處理

所有契約將在實作階段嚴格遵循，確保元件間的互操作性與可維護性。
