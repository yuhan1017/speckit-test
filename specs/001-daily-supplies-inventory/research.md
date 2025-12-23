# 技術研究：個人日用品庫存管理工具

**功能**: [spec.md](spec.md) | **實作計畫**: [plan.md](plan.md)  
**研究日期**: 2025-12-23

## 研究概述

本文件記錄技術選型與最佳實踐研究結果，確保所有技術決策均有明確理由與替代方案評估。

## 技術決策

### 決策 1：前端框架 - Vue 3 with Composition API

**選擇**: Vue 3.3+ 使用 Composition API 與 `<script setup>` 語法

**理由**:
- 符合憲章原則 I（前端單一架構），Vue 3 為成熟的純前端 SPA 框架
- Composition API 提供更好的程式碼組織與重用性，適合中小型專案
- `<script setup>` 語法簡潔，減少樣板程式碼
- TypeScript 支援完整，符合憲章原則 II
- 生態系完善（Pinia、Vue Router、Vite）

**替代方案考量**:
- React + Hooks: 學習曲線較陡，生態系更大但對此專案過度設計
- Svelte: 編譯時優化優秀但生態系較小，IndexedDB 整合資源較少
- Vanilla JS + TypeScript: 完全控制但需自行實現響應式與路由，開發效率低

**最佳實踐**:
- 所有元件使用 `<script setup lang="ts">` 語法
- 優先使用 Composition API 而非 Options API
- 共用邏輯抽取為 composables（`src/composables/`）
- 元件保持單一職責，避免超過 300 行

---

### 決策 2：狀態管理 - Pinia

**選擇**: Pinia 2.x 作為狀態管理解決方案

**理由**:
- Vue 3 官方推薦的狀態管理庫（取代 Vuex）
- TypeScript 支援優秀，型別推斷完整
- API 簡潔直觀，學習曲線平緩
- 支援模組化與 Composition API 風格
- 輕量級（~1KB gzipped）

**替代方案考量**:
- Vuex 4: 官方已建議遷移至 Pinia，API 較繁瑣
- 自行管理狀態（ref + provide/inject）: 小型專案可行但缺乏 DevTools 支援與結構化
- Zustand/Jotai: React 生態系，不適用於 Vue

**最佳實踐**:
- 為每個實體建立獨立 store（`dailySupplyStore`、`categoryStore`）
- Store 僅處理狀態邏輯，資料存取委派給 repository 層
- 使用 `storeToRefs` 解構響應式屬性
- Actions 處理非同步操作（IndexedDB 呼叫）

---

### 決策 3：IndexedDB 封裝 - Dexie.js

**選擇**: Dexie.js 3.x 作為 IndexedDB 封裝庫

**理由**:
- 提供 Promise-based API，避免原生 IndexedDB 的 callback hell
- TypeScript 支援完整，型別安全
- 簡化 Schema 定義與版本管理
- 支援複雜查詢（where、filter、orderBy）
- 活躍維護，文件完整

**替代方案考量**:
- 原生 IndexedDB API: 學習曲線陡峭，程式碼冗長，容易出錯
- LocalForage: API 簡單但功能有限，不支援複雜查詢
- idb (Jake Archibald): 輕量但功能較基礎，缺少 Schema 管理

**最佳實踐**:
- 定義明確的 Schema 版本管理策略（`src/db/schema.ts`）
- 每個實體使用獨立 Repository 模式（`dailySupplyRepository.ts`）
- 所有資料存取透過 Repository，避免直接操作 Dexie instance
- 處理 IndexedDB 錯誤（QuotaExceededError、InvalidStateError）

**Schema 設計**:
```typescript
// 版本 1
db.version(1).stores({
  dailySupplies: '++id, name, category, isConsumable, currentStock, reorderPoint',
  categories: '++id, name, isDefault'
});
```

---

### 決策 4：建置工具 - Vite

**選擇**: Vite 5.x 作為建置與開發伺服器工具

**理由**:
- Vue 3 官方推薦，整合無縫
- 快速的冷啟動與熱模組替換（HMR）
- 原生 ESM 支援，建置速度快
- TypeScript 與 Vue SFC 支援內建
- 配置簡單，預設值合理

**替代方案考量**:
- Webpack: 配置複雜，建置速度較慢
- Rollup: 適合函式庫打包但開發體驗不如 Vite
- Parcel: 零配置但客製化能力較弱

**最佳實踐**:
- 使用 `create-vite` 初始化專案（Vue + TypeScript 模板）
- 配置 TypeScript strict mode（`tsconfig.json`）
- 生產建置啟用程式碼分割與 tree-shaking
- 配置 alias 簡化 import 路徑（`@/` → `src/`）

---

### 決策 5：測試框架 - Vitest（單元測試）

**選擇**: Vitest 作為單元測試框架

**理由**:
- Vite 原生整合，配置簡單
- API 相容 Jest，學習曲線平緩
- 支援 TypeScript 與 Vue 元件測試
- 快速執行（利用 Vite 的轉換管線）
- 內建 coverage 報告

**替代方案考量**:
- Jest: 需額外配置 ESM 與 TypeScript，速度較慢
- Mocha + Chai: 組合靈活但需自行整合多個工具
- 無測試: 不符合品質標準

**最佳實踐**:
- 測試 composables 的業務邏輯（`useDailySupplies`、`useStockCalculation`）
- 測試 utils 函式（validation、constants）
- Mock IndexedDB 操作（使用 fake-indexeddb）
- 測試覆蓋率目標：核心邏輯 > 80%

---

### 決策 6：UI 框架 - 無（原生 CSS + 簡單組件庫）

**選擇**: 不使用大型 UI 框架，採用輕量級方案

**理由**:
- 專案規模小（3-5 個主要元件），不需重量級 UI 框架
- 避免學習成本與打包體積增加
- 自訂樣式更靈活，符合專案需求
- 可選用輕量級工具（如 Headless UI、VueUse）

**替代方案考量**:
- Vuetify: 功能完整但體積大（~200KB），對小專案過度設計
- Element Plus: 適合中後台但樣式偏企業風格
- Naive UI: 輕量但仍增加不必要的複雜度

**最佳實踐**:
- 使用 CSS 變數定義設計系統（顏色、間距、字型）
- 採用 BEM 或 scoped CSS 避免樣式衝突
- 可選用 VueUse 提供的實用 composables（useLocalStorage、useDebounce）
- 響應式設計採用 CSS Grid / Flexbox

---

## 架構模式

### Repository Pattern（資料存取層）

**決策**: 採用 Repository 模式封裝 IndexedDB 存取

**理由**:
- 分離資料存取邏輯與業務邏輯
- 便於測試（可 Mock Repository）
- 統一錯誤處理與資料驗證
- 符合 SOLID 原則（單一職責、依賴反轉）

**實作範例**:
```typescript
// src/db/dailySupplyRepository.ts
export class DailySupplyRepository {
  async getAll(): Promise<DailySupply[]> { /* ... */ }
  async getById(id: number): Promise<DailySupply | undefined> { /* ... */ }
  async create(supply: Omit<DailySupply, 'id'>): Promise<number> { /* ... */ }
  async update(id: number, changes: Partial<DailySupply>): Promise<void> { /* ... */ }
  async delete(id: number): Promise<void> { /* ... */ }
  async getByCategory(categoryId: number): Promise<DailySupply[]> { /* ... */ }
}
```

---

### Composables Pattern（邏輯重用）

**決策**: 使用 Composables 封裝可重用邏輯

**理由**:
- Composition API 的核心優勢
- 提升程式碼重用性與可測試性
- 清晰的依賴關係
- 避免 mixin 的命名衝突問題

**實作範例**:
```typescript
// src/composables/useDailySupplies.ts
export function useDailySupplies() {
  const dailySupplyStore = useDailySupplyStore();
  
  const createSupply = async (data: CreateDailySupplyInput) => {
    // 驗證邏輯
    // 呼叫 store action
  };
  
  const needsReorder = (supply: DailySupply): boolean => {
    return supply.currentStock <= supply.reorderPoint;
  };
  
  return {
    createSupply,
    needsReorder,
    // ...
  };
}
```

---

## 非功能性考量

### 效能優化

- **Lazy Loading**: 路由使用動態 import（`() => import('./views/AddSupplyView.vue')`）
- **IndexedDB 索引**: 對常查詢欄位建立索引（category、currentStock）
- **虛擬滾動**: 若物品數量超過 100 筆，考慮使用 vue-virtual-scroller
- **Debounce**: 搜尋/篩選輸入使用 debounce 減少查詢頻率

### 錯誤處理

- **IndexedDB 錯誤**: 捕獲並顯示使用者友善訊息（「儲存失敗，請重試」）
- **表單驗證**: 即時驗證 + 提交前統一驗證
- **全域錯誤處理**: 使用 Vue 的 `app.config.errorHandler`

### 可維護性

- **TypeScript Strict Mode**: 啟用所有嚴格檢查
- **ESLint + Prettier**: 統一程式碼風格
- **元件文件**: 使用 JSDoc 註解說明 props 與 emits
- **Commit 規範**: 採用 Conventional Commits

---

## 未解決問題與後續研究

**無** - 所有技術決策均已明確，無 NEEDS CLARIFICATION 項目。

---

## 總結

所有技術選型均基於專案需求（前端單一架構、TypeScript 強型別、IndexedDB 持久化）與憲章原則進行評估。選擇的技術堆疊成熟穩定，生態系完善，適合快速開發與長期維護。
