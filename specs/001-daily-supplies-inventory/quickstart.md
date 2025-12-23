# 快速開始：個人日用品庫存管理工具

**功能**: [spec.md](spec.md) | **實作計畫**: [plan.md](plan.md)  
**建立日期**: 2025-12-23

## 概述

本文件提供開發者快速建立與運行本專案的完整指南，包含環境設定、專案初始化、開發流程與部署步驟。

---

## 前置需求

### 必要環境

- **Node.js**: >= 18.x（建議使用 20.x LTS）
- **npm** 或 **pnpm**: >= 9.x（pnpm 建議用於更快的安裝速度）
- **現代瀏覽器**: Chrome/Firefox/Edge 最新兩版（開發與測試用）
- **Git**: 版本控制（建議 >= 2.30）

### 開發工具（建議）

- **VS Code**: 推薦的程式碼編輯器
- **VS Code 擴充套件**:
  - Volar (Vue Language Features)
  - TypeScript Vue Plugin (Volar)
  - ESLint
  - Prettier - Code formatter

---

## 專案初始化

### 步驟 1：建立 Vue 3 + TypeScript 專案

使用 Vite 官方模板初始化專案：

```bash
# 使用 npm
npm create vite@latest daily-supplies-inventory -- --template vue-ts

# 或使用 pnpm（建議）
pnpm create vite daily-supplies-inventory --template vue-ts

# 進入專案目錄
cd daily-supplies-inventory
```

### 步驟 2：安裝核心依賴

```bash
# 安裝 Vue 3 生態系依賴
pnpm add vue-router@4 pinia@2

# 安裝 IndexedDB 封裝庫
pnpm add dexie@3

# 安裝開發依賴
pnpm add -D @types/node
pnpm add -D vitest @vue/test-utils happy-dom
pnpm add -D eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
pnpm add -D prettier eslint-config-prettier eslint-plugin-vue
```

### 步驟 3：配置 TypeScript Strict Mode

編輯 `tsconfig.json`，啟用 strict mode（符合憲章原則 II）：

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",

    /* Linting - STRICT MODE */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    
    /* Path Alias */
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*.ts", "src/**/*.d.ts", "src/**/*.tsx", "src/**/*.vue"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### 步驟 4：配置 Vite Path Alias

編輯 `vite.config.ts`：

```typescript
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  test: {
    environment: 'happy-dom'
  }
});
```

### 步驟 5：建立專案目錄結構

根據 [plan.md](plan.md) 建立目錄結構：

```bash
mkdir -p src/{components,composables,stores,types,db,utils,views,router}
mkdir -p tests/{unit,e2e}
```

---

## 核心實作順序

### 階段 1：資料層（IndexedDB + Types）

**優先級**: P1 - 基礎設施

1. **定義 TypeScript 型別**（`src/types/`）
   - 建立 `dailySupply.ts`（參考 [data-model.md](data-model.md)）
   - 建立 `category.ts`
   - 建立 `index.ts`（統一匯出）

2. **建立 IndexedDB Schema**（`src/db/schema.ts`）
   ```typescript
   import Dexie, { Table } from 'dexie';
   import type { DailySupply, Category } from '@/types';

   export class AppDatabase extends Dexie {
     dailySupplies!: Table<DailySupply, number>;
     categories!: Table<Category, number>;

     constructor() {
       super('DailySuppliesDB');
       this.version(1).stores({
         dailySupplies: '++id, name, categoryId, currentStock, reorderPoint, createdAt',
         categories: '++id, &name, isDefault'
       });
     }
   }

   export const db = new AppDatabase();
   ```

3. **實作 Repository 層**（`src/db/`）
   - `dailySupplyRepository.ts`（參考 [component-contracts.md](contracts/component-contracts.md)）
   - `categoryRepository.ts`

**驗證**: 在瀏覽器 DevTools → Application → IndexedDB 檢查資料庫是否建立成功

---

### 階段 2：狀態管理（Pinia Stores）

**優先級**: P1 - 基礎設施

1. **建立 Pinia Instance**（`src/main.ts`）
   ```typescript
   import { createApp } from 'vue';
   import { createPinia } from 'pinia';
   import App from './App.vue';

   const app = createApp(App);
   const pinia = createPinia();

   app.use(pinia);
   app.mount('#app');
   ```

2. **實作 Store**（`src/stores/`）
   - `dailySupplyStore.ts`（參考 [component-contracts.md](contracts/component-contracts.md)）
   - `categoryStore.ts`

**驗證**: 在 Vue DevTools → Pinia 檢查 stores 是否正常運作

---

### 階段 3：Composables（業務邏輯）

**優先級**: P1 - 核心功能

1. **實作 Composables**（`src/composables/`）
   - `useDailySupplies.ts`
   - `useCategories.ts`
   - `useStockCalculation.ts`

2. **實作工具函式**（`src/utils/`）
   - `validation.ts`（表單驗證規則）
   - `constants.ts`（預設類別、預設值）

**驗證**: 撰寫單元測試（`tests/unit/composables/`）

---

### 階段 4：路由設定（Vue Router）

**優先級**: P2 - 頁面架構

1. **建立路由配置**（`src/router/index.ts`）
   ```typescript
   import { createRouter, createWebHistory } from 'vue-router';

   const router = createRouter({
     history: createWebHistory(import.meta.env.BASE_URL),
     routes: [
       {
         path: '/',
         name: 'home',
         component: () => import('@/views/HomeView.vue')
       },
       {
         path: '/add',
         name: 'add-supply',
         component: () => import('@/views/AddSupplyView.vue')
       },
       {
         path: '/edit/:id',
         name: 'edit-supply',
         component: () => import('@/views/EditSupplyView.vue')
       }
     ]
   });

   export default router;
   ```

2. **在 main.ts 註冊路由**
   ```typescript
   import router from './router';
   app.use(router);
   ```

---

### 階段 5：元件開發（Vue Components）

**優先級**: P1-P3 依功能優先級

**實作順序**（對應使用者故事）:

1. **P1: 新增與管理日用品資料**
   - `DailySupplyForm.vue`（表單元件）
   - `DailySupplyList.vue`（清單元件）
   - `AddSupplyView.vue`（新增頁面）
   - `EditSupplyView.vue`（編輯頁面）

2. **P2: 依類別查看與篩選**
   - `CategoryFilter.vue`（篩選元件）
   - 整合至 `HomeView.vue`

3. **P3: 記錄物品使用與補貨提醒**
   - `StockAdjustment.vue`（庫存調整元件）

**元件開發範本**:

```vue
<!-- src/components/DailySupplyForm.vue -->
<script setup lang="ts">
import { ref, computed } from 'vue';
import type { CreateDailySupplyInput } from '@/types';
import { useDailySupplies } from '@/composables/useDailySupplies';

interface Props {
  mode: 'create' | 'edit';
}

const props = defineProps<Props>();
const emit = defineEmits<{
  submit: [value: CreateDailySupplyInput];
  cancel: [];
}>();

const { checkDuplicateName } = useDailySupplies();

// 表單資料
const form = ref<CreateDailySupplyInput>({
  name: '',
  categoryId: 0,
  isConsumable: true,
  currentStock: 0,
  reorderPoint: 1
});

// 驗證邏輯
// ...
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <!-- 表單欄位 -->
  </form>
</template>
```

---

## 開發流程

### 啟動開發伺服器

```bash
pnpm dev
```

預設於 http://localhost:5173 啟動

### 執行測試

```bash
# 單元測試
pnpm test

# 單元測試 + coverage
pnpm test:coverage
```

### 程式碼檢查與格式化

```bash
# ESLint 檢查
pnpm lint

# Prettier 格式化
pnpm format
```

### 建置生產版本

```bash
pnpm build

# 預覽建置結果
pnpm preview
```

---

## 資料初始化

### 首次啟動自動初始化預設類別

在 `App.vue` 或 `main.ts` 中執行初始化：

```typescript
// src/App.vue
<script setup lang="ts">
import { onMounted } from 'vue';
import { useCategories } from '@/composables/useCategories';

const { initializeDefaultCategories } = useCategories();

onMounted(async () => {
  // 首次啟動時初始化預設類別
  await initializeDefaultCategories();
});
</script>
```

**預設類別**（參考 [data-model.md](data-model.md)）:
- 衛浴用品 🚿
- 清潔用品 🧹
- 食品 🍽️
- 其他 📦

---

## 測試策略

### 單元測試範例（Vitest）

```typescript
// tests/unit/composables/useStockCalculation.test.ts
import { describe, it, expect } from 'vitest';
import { useStockCalculation } from '@/composables/useStockCalculation';

describe('useStockCalculation', () => {
  const { needsReorder } = useStockCalculation();

  it('should return true when stock is below reorder point', () => {
    const supply = {
      currentStock: 1,
      reorderPoint: 2
    };
    expect(needsReorder(supply)).toBe(true);
  });

  it('should return false when stock is above reorder point', () => {
    const supply = {
      currentStock: 5,
      reorderPoint: 2
    };
    expect(needsReorder(supply)).toBe(false);
  });
});
```

---

## 部署

### 建置靜態檔案

```bash
pnpm build
```

輸出至 `dist/` 目錄

### 部署選項

**純前端應用（符合憲章原則 I），可部署至**:

1. **GitHub Pages**
   ```bash
   # 設定 vite.config.ts 中的 base
   export default defineConfig({
     base: '/daily-supplies-inventory/'
   });
   ```

2. **Netlify / Vercel**
   - 直接連接 Git repository
   - 自動建置與部署
   - 支援 SPA 路由（需配置 redirects）

3. **靜態檔案伺服器**
   - 將 `dist/` 內容上傳至任何靜態伺服器
   - 確保設定 SPA fallback（所有路由回傳 index.html）

---

## 常見問題

### Q1: IndexedDB 資料在哪裡？

A: 儲存於瀏覽器的本地儲存空間，可在 DevTools → Application → IndexedDB 中查看。**注意**：清除瀏覽器資料會刪除 IndexedDB。

### Q2: 如何備份資料？

A: 此版本不包含匯出功能（範圍外）。未來可實作 JSON 匯出/匯入功能。

### Q3: TypeScript 報錯 "Property does not exist"？

A: 確認已啟用 strict mode 且所有型別定義完整。檢查 `tsconfig.json` 中的 `paths` 設定是否正確。

### Q4: Vite 建置錯誤？

A: 檢查 Node.js 版本是否 >= 18.x，清除 `node_modules` 並重新安裝。

---

## 下一步

1. 完成資料層實作（Types + IndexedDB + Repository）
2. 實作 Pinia Stores 與 Composables
3. 開發 UI 元件（優先 P1 使用者故事）
4. 撰寫單元測試
5. 整合與 E2E 測試（選填）
6. 部署至生產環境

**參考文件**:
- [spec.md](spec.md) - 功能規格
- [plan.md](plan.md) - 實作計畫
- [data-model.md](data-model.md) - 資料模型
- [contracts/component-contracts.md](contracts/component-contracts.md) - 元件契約
- [research.md](research.md) - 技術研究

---

**祝開發順利！** 🚀
