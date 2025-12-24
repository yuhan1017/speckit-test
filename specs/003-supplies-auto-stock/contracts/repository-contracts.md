# Repository Layer Contracts

**Purpose**: 定義資料存取層（DAL）的統一介面，所有 IndexedDB 操作必須透過 Repository 進行。

---

## DailySupplyRepository

**職責**：管理 DailySupply 實體的 CRUD 操作

```typescript
// contracts/DailySupplyRepository.ts
import type { DailySupply } from '@/types/dailySupply';

export interface DailySupplyRepository {
  /**
   * 取得所有日用品
   * @returns Promise<DailySupply[]>
   */
  getAll(): Promise<DailySupply[]>;

  /**
   * 根據 ID 取得單一日用品
   * @param id - 日用品 ID
   * @returns Promise<DailySupply | undefined>
   */
  getById(id: number): Promise<DailySupply | undefined>;

  /**
   * 根據分類 ID 取得日用品清單
   * @param categoryId - 分類 ID
   * @returns Promise<DailySupply[]>
   */
  getByCategory(categoryId: number): Promise<DailySupply[]>;

  /**
   * 新增日用品
   * @param supply - 日用品資料（不含 id）
   * @returns Promise<number> - 新增成功後的 ID
   */
  create(supply: Omit<DailySupply, 'id' | 'createdAt' | 'updatedAt'>): Promise<number>;

  /**
   * 更新日用品
   * @param id - 日用品 ID
   * @param updates - 要更新的欄位
   * @returns Promise<void>
   */
  update(id: number, updates: Partial<Omit<DailySupply, 'id' | 'createdAt'>>): Promise<void>;

  /**
   * 刪除日用品（級聯刪除關聯的購買記錄）
   * @param id - 日用品 ID
   * @returns Promise<void>
   */
  delete(id: number): Promise<void>;

  /**
   * 批次查詢（支援過濾條件）
   * @param filters - 過濾條件
   * @returns Promise<DailySupply[]>
   */
  query(filters: {
    categoryId?: number;
    isConsumable?: boolean;
    searchKeyword?: string;
  }): Promise<DailySupply[]>;
}
```

---

## PurchaseRecordRepository

**職責**：管理 PurchaseRecord 實體的 CRUD 操作

```typescript
// contracts/PurchaseRecordRepository.ts
import type { PurchaseRecord } from '@/types/purchaseRecord';

export interface PurchaseRecordRepository {
  /**
   * 取得所有購買記錄
   * @returns Promise<PurchaseRecord[]>
   */
  getAll(): Promise<PurchaseRecord[]>;

  /**
   * 根據 ID 取得單一購買記錄
   * @param id - 購買記錄 ID
   * @returns Promise<PurchaseRecord | undefined>
   */
  getById(id: number): Promise<PurchaseRecord | undefined>;

  /**
   * 取得特定日用品的所有購買記錄（按日期排序）
   * @param dailySupplyId - 日用品 ID
   * @param sortOrder - 排序方式（'asc' | 'desc'，預設 'asc'）
   * @returns Promise<PurchaseRecord[]>
   */
  getByDailySupply(dailySupplyId: number, sortOrder?: 'asc' | 'desc'): Promise<PurchaseRecord[]>;

  /**
   * 取得特定日用品的最早購買記錄
   * @param dailySupplyId - 日用品 ID
   * @returns Promise<PurchaseRecord | undefined>
   */
  getEarliestByDailySupply(dailySupplyId: number): Promise<PurchaseRecord | undefined>;

  /**
   * 取得特定日用品的最近購買記錄
   * @param dailySupplyId - 日用品 ID
   * @returns Promise<PurchaseRecord | undefined>
   */
  getLatestByDailySupply(dailySupplyId: number): Promise<PurchaseRecord | undefined>;

  /**
   * 新增購買記錄
   * @param record - 購買記錄資料（不含 id、createdAt）
   * @returns Promise<number> - 新增成功後的 ID
   */
  create(record: Omit<PurchaseRecord, 'id' | 'createdAt'>): Promise<number>;

  /**
   * 更新購買記錄
   * @param id - 購買記錄 ID
   * @param updates - 要更新的欄位
   * @returns Promise<void>
   */
  update(id: number, updates: Partial<Omit<PurchaseRecord, 'id' | 'dailySupplyId' | 'createdAt'>>): Promise<void>;

  /**
   * 刪除購買記錄
   * @param id - 購買記錄 ID
   * @returns Promise<void>
   */
  delete(id: number): Promise<void>;

  /**
   * 批次刪除特定日用品的所有購買記錄（用於級聯刪除）
   * @param dailySupplyId - 日用品 ID
   * @returns Promise<void>
   */
  deleteByDailySupply(dailySupplyId: number): Promise<void>;
}
```

---

## CategoryRepository

**職責**：管理 Category 實體的 CRUD 操作

```typescript
// contracts/CategoryRepository.ts
import type { Category } from '@/types/category';

export interface CategoryRepository {
  /**
   * 取得所有分類
   * @returns Promise<Category[]>
   */
  getAll(): Promise<Category[]>;

  /**
   * 根據 ID 取得單一分類
   * @param id - 分類 ID
   * @returns Promise<Category | undefined>
   */
  getById(id: number): Promise<Category | undefined>;

  /**
   * 根據名稱取得分類（用於檢查重複）
   * @param name - 分類名稱
   * @returns Promise<Category | undefined>
   */
  getByName(name: string): Promise<Category | undefined>;

  /**
   * 取得所有預設分類
   * @returns Promise<Category[]>
   */
  getDefaultCategories(): Promise<Category[]>;

  /**
   * 新增分類
   * @param category - 分類資料（不含 id、createdAt）
   * @returns Promise<number> - 新增成功後的 ID
   */
  create(category: Omit<Category, 'id' | 'createdAt'>): Promise<number>;

  /**
   * 更新分類
   * @param id - 分類 ID
   * @param updates - 要更新的欄位
   * @returns Promise<void>
   */
  update(id: number, updates: Partial<Omit<Category, 'id' | 'isDefault' | 'createdAt'>>): Promise<void>;

  /**
   * 刪除分類（僅限非預設分類，且該分類下無日用品）
   * @param id - 分類 ID
   * @returns Promise<void>
   * @throws Error - 若為預設分類或分類下有日用品
   */
  delete(id: number): Promise<void>;

  /**
   * 檢查分類是否可刪除
   * @param id - 分類 ID
   * @returns Promise<{ canDelete: boolean; reason?: string }>
   */
  canDelete(id: number): Promise<{ canDelete: boolean; reason?: string }>;
}
```

---

## 實作注意事項

### 錯誤處理

所有 Repository 方法必須：
1. 捕獲 IndexedDB 錯誤並轉換為有意義的錯誤訊息
2. 驗證輸入參數（如 ID > 0）
3. 處理並發操作衝突

```typescript
// 錯誤處理範例
class DailySupplyRepositoryImpl implements DailySupplyRepository {
  async delete(id: number): Promise<void> {
    if (id <= 0) {
      throw new Error('Invalid ID: must be greater than 0');
    }

    try {
      // 1. 檢查是否存在
      const exists = await db.dailySupplies.get(id);
      if (!exists) {
        throw new Error(`DailySupply with ID ${id} not found`);
      }

      // 2. 級聯刪除購買記錄
      await db.purchaseRecords.where('dailySupplyId').equals(id).delete();

      // 3. 刪除日用品
      await db.dailySupplies.delete(id);
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to delete DailySupply: ${error.message}`);
      }
      throw error;
    }
  }
}
```

### 事務處理

涉及多表操作時，使用 Dexie 事務確保原子性：

```typescript
async create(supply: Omit<DailySupply, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
  return await db.transaction('rw', [db.dailySupplies, db.categories], async () => {
    // 驗證分類存在
    const category = await db.categories.get(supply.categoryId);
    if (!category) {
      throw new Error(`Category with ID ${supply.categoryId} not found`);
    }

    // 新增日用品
    const id = await db.dailySupplies.add({
      ...supply,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    return id;
  });
}
```

### 索引優化

查詢時優先使用已建立索引的欄位：

```typescript
async getByCategory(categoryId: number): Promise<DailySupply[]> {
  // ✅ 使用索引查詢（快）
  return await db.dailySupplies.where('categoryId').equals(categoryId).toArray();

  // ❌ 避免全表掃描（慢）
  // const all = await db.dailySupplies.toArray();
  // return all.filter(s => s.categoryId === categoryId);
}
```

---

## 測試合約範例

```typescript
// tests/contracts/DailySupplyRepository.test.ts
describe('DailySupplyRepository', () => {
  let repository: DailySupplyRepository;

  beforeEach(async () => {
    repository = new DailySupplyRepositoryImpl();
    // 清空資料庫
    await db.dailySupplies.clear();
  });

  describe('create', () => {
    it('should create a new daily supply and return ID', async () => {
      const input = {
        name: '牙膏',
        categoryId: 1,
        isConsumable: true,
        budget: 150,
        usageDays: 90
      };

      const id = await repository.create(input);

      expect(id).toBeGreaterThan(0);
      
      const created = await repository.getById(id);
      expect(created).toBeDefined();
      expect(created!.name).toBe('牙膏');
      expect(created!.createdAt).toBeInstanceOf(Date);
    });

    it('should throw error if category does not exist', async () => {
      const input = {
        name: '牙膏',
        categoryId: 999,  // 不存在的分類
        isConsumable: true,
        budget: 150,
        usageDays: 90
      };

      await expect(repository.create(input)).rejects.toThrow('Category with ID 999 not found');
    });
  });

  describe('delete', () => {
    it('should cascade delete purchase records', async () => {
      const supplyId = await repository.create({
        name: '牙膏',
        categoryId: 1,
        isConsumable: true,
        budget: 150,
        usageDays: 90
      });

      await db.purchaseRecords.add({
        dailySupplyId: supplyId,
        purchaseDate: new Date(),
        quantity: 1,
        actualCost: 120,
        createdAt: new Date()
      });

      await repository.delete(supplyId);

      const purchases = await db.purchaseRecords.where('dailySupplyId').equals(supplyId).toArray();
      expect(purchases).toHaveLength(0);
    });
  });
});
```

---

## Contract Validation Checklist

- [ ] 所有方法有明確型別定義（參數與回傳值）
- [ ] 所有非同步方法回傳 `Promise<T>`
- [ ] 錯誤處理有明確文件說明（`@throws`）
- [ ] 級聯操作有明確說明（如 `delete` 會刪除關聯記錄）
- [ ] 查詢方法使用索引欄位
- [ ] 複雜查詢提供過濾參數型別
- [ ] 批次操作使用事務確保原子性
