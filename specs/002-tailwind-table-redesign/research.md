# Research: Tailwind CSS 樣式重構與表格式清單

**Feature**: 002-tailwind-table-redesign  
**Date**: 2025-12-23  
**Purpose**: 解決 Technical Context 中的技術決策點，確立 Tailwind CSS 整合最佳實踐與表格設計模式

## Phase 0: Technical Research Findings

### 1. Tailwind CSS 與 Vite 整合方式

**Decision**: 使用 PostCSS 插件方法整合 Tailwind CSS 到 Vite 專案

**Rationale**:
- Vite 原生支援 PostCSS，無需額外配置載入器
- Tailwind CSS v3.x 使用 JIT（Just-In-Time）引擎，編譯速度快（< 100ms）
- 符合 Vite 的最佳實踐（官方推薦方法）
- 支援熱模組替換（HMR），開發體驗佳

**Alternatives Considered**:
- **CDN 方式**: 放棄，因無法使用 PurgeCSS 優化檔案大小，且不支援自訂配置
- **UnoCSS**: 放棄，雖然效能更高，但 Tailwind 生態系更成熟，文件更完善，學習曲線較低
- **手動 CSS Modules**: 放棄，違反「移除所有 scoped styles」的需求，且無法統一樣式系統

**Implementation Steps**:
1. 安裝依賴：`npm install -D tailwindcss postcss autoprefixer`
2. 初始化配置：`npx tailwindcss init -p` 生成 `tailwind.config.js` 與 `postcss.config.js`
3. 配置 content paths：`content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}']`
4. 建立 `src/assets/main.css`，加入 Tailwind directives：
   ```css
   @tailwind base;
   @tailwind components;
   @tailwind utilities;
   ```
5. 在 `main.ts` 引入：`import './assets/main.css'`

---

### 2. Vue 3 元件樣式遷移策略

**Decision**: 採用「漸進式移除 scoped styles，逐元件重構」方法

**Rationale**:
- 符合規格的 3 個優先級（P1 設定基礎 → P2 核心清單 → P3 表單對話框）
- 每個元件獨立重構，降低回歸風險
- 保持功能性測試通過，確保無功能退化
- 使用 Tailwind 的 utility-first 方法避免命名衝突

**Alternatives Considered**:
- **一次性移除所有 scoped styles**: 放棄，風險太高，難以除錯
- **保留部分 scoped styles**: 放棄，違反「統一使用 Tailwind」的需求
- **建立共用 CSS 類別**: 放棄，與 utility-first 理念衝突

**Migration Pattern** (per component):
```vue
<!-- BEFORE -->
<template>
  <div class="supply-card">...</div>
</template>
<style scoped>
.supply-card {
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
}
</style>

<!-- AFTER -->
<template>
  <div class="p-4 border border-gray-300 rounded-lg">...</div>
</template>
<!-- No <style> block -->
```

**Component Priority**:
1. **DailySupplyList.vue** (P2): 卡片 → 表格，最複雜的佈局變更
2. **DailySupplyForm.vue** (P3): 最多 scoped CSS (359 lines)
3. **StockAdjustment.vue** (P3): 對話框樣式
4. **CategoryFilter.vue** (P3): 最簡單，下拉選單樣式

---

### 3. 表格式清單設計模式

**Decision**: 使用 Tailwind 的 `<table>` utilities 搭配 responsive design 模式

**Rationale**:
- HTML `<table>` 語意化，適合結構化資料展示
- Tailwind 提供完整的 table utilities (`table-auto`, `border-collapse`, `divide-y`)
- 支援 hover 效果與條件樣式（低庫存標籤）
- 響應式設計可透過 `hidden md:table-cell` 實作

**Alternatives Considered**:
- **CSS Grid 模擬表格**: 放棄，語意化不如原生 `<table>`，且規格明確要求使用 table
- **無樣式表格 + 自訂 CSS**: 放棄，違反「統一使用 Tailwind」需求
- **第三方表格庫（如 TanStack Table）**: 放棄，過度設計，規格僅需簡單表格

**Table Structure**:
```vue
<table class="min-w-full table-auto border-collapse border border-gray-300">
  <thead class="bg-gray-100">
    <tr>
      <th class="border border-gray-300 px-4 py-2 text-left">名稱</th>
      <th class="border border-gray-300 px-4 py-2 text-left">類別</th>
      <!-- 其他欄位 -->
    </tr>
  </thead>
  <tbody class="divide-y divide-gray-200">
    <tr class="hover:bg-gray-50">
      <td class="border border-gray-300 px-4 py-2">衛生紙</td>
      <!-- 其他欄位 -->
    </tr>
  </tbody>
</table>
```

**Responsive Strategy**:
- Desktop (≥768px): 顯示所有欄位
- Mobile (<768px): 隱藏次要欄位（品牌、規格），使用 `hidden md:table-cell`
- 考慮在極小螢幕 (<640px) 改為堆疊式卡片（使用 `sm:hidden` + `block sm:table`）

---

### 4. Tailwind 效能優化

**Decision**: 使用 Tailwind v3 的 JIT 引擎 + PurgeCSS 自動優化

**Rationale**:
- JIT 引擎僅生成實際使用的 CSS classes，開發與生產一致
- PurgeCSS 自動掃描 `content` 路徑，移除未使用的樣式
- 預期生產檔案增加 < 50KB（符合 SC-007 成功標準）
- 無需手動配置，Tailwind 預設啟用

**Alternatives Considered**:
- **手動配置 PurgeCSS**: 放棄，Tailwind v3 已內建且更準確
- **僅使用部分 Tailwind 模組**: 放棄，過早優化，且增加配置複雜度
- **使用 CDN 版本**: 放棄，檔案過大（~3MB），無法客製化

**Performance Targets**:
- **開發環境**: 
  - 首次啟動時間增加 < 1s（JIT 初始掃描）
  - 熱重載時間 < 100ms（JIT 增量編譯）
- **生產環境**:
  - 最終 CSS 檔案 < 50KB (gzip < 10KB)
  - 建置時間增加 < 5s（PostCSS 處理）

**Monitoring**:
```bash
# 開發環境啟動時間
time npm run dev

# 生產建置分析
npm run build
ls -lh dist/assets/*.css  # 檢查 CSS 檔案大小
```

---

### 5. 表單與對話框樣式最佳實踐

**Decision**: 使用 Tailwind 官方推薦的 form 與 modal patterns

**Rationale**:
- Tailwind 提供 `@tailwindcss/forms` 插件（選用），但可用 utility classes 達成
- Modal 使用 `fixed inset-0 z-50` + `bg-opacity-75` 實作遮罩
- 表單驗證錯誤使用條件 class binding：`:class="{ 'border-red-500': hasError }"`

**Alternatives Considered**:
- **使用 @tailwindcss/forms 插件**: 考慮但暫不採用，先用 utilities 實作，若樣式複雜再引入
- **使用 Headless UI**: 放棄，過度設計，現有對話框功能簡單
- **自訂 CSS 變數**: 放棄，違反 utility-first 原則

**Form Field Pattern**:
```vue
<div class="mb-4">
  <label class="block text-sm font-medium text-gray-700 mb-2">
    物品名稱
  </label>
  <input
    type="text"
    class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
    :class="{ 'border-red-500': errors.name }"
  />
  <p v-if="errors.name" class="mt-1 text-sm text-red-600">
    {{ errors.name }}
  </p>
</div>
```

**Modal Pattern**:
```vue
<Teleport to="body">
  <div v-if="isOpen" class="fixed inset-0 z-50 overflow-y-auto">
    <!-- Backdrop -->
    <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
    
    <!-- Modal content -->
    <div class="flex min-h-full items-center justify-center p-4">
      <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <!-- Modal body -->
      </div>
    </div>
  </div>
</Teleport>
```

---

### 6. 低庫存標籤與條件樣式

**Decision**: 使用 computed property + Tailwind utility classes 實作條件樣式

**Rationale**:
- 符合 Vue 3 Composition API 最佳實踐
- 保持模板簡潔，邏輯集中於 script
- Tailwind 的 `bg-red-100 text-red-800` 提供語意化的警告色

**Alternatives Considered**:
- **直接在模板中寫條件**: 放棄，程式碼可讀性差
- **使用動態 class binding**: 採用，但透過 computed property 包裝
- **CSS 變數 + 動態樣式**: 放棄，違反 utility-first 原則

**Implementation**:
```vue
<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ supply: DailySupply }>()

const needsRestock = computed(() => 
  props.supply.currentStock <= props.supply.reorderPoint
)

const stockClasses = computed(() => ({
  'bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-semibold': needsRestock.value
}))
</script>

<template>
  <td class="border border-gray-300 px-4 py-2">
    <span :class="stockClasses">
      {{ supply.currentStock }}
      <span v-if="needsRestock" class="ml-1">需要補充</span>
    </span>
  </td>
</template>
```

---

### 7. 空狀態與邊界情況處理

**Decision**: 使用 Tailwind typography utilities + 條件渲染處理邊界情況

**Rationale**:
- 空狀態使用 `text-gray-500 text-center py-8` 提供友善訊息
- 超長文字使用 `truncate` class 防止佈局破壞
- 表格容器使用 `overflow-x-auto` 支援水平滾動

**Alternatives Considered**:
- **固定欄位寬度**: 放棄，響應式設計需彈性寬度
- **省略號工具提示**: 未來考慮，目前僅使用 CSS `truncate`
- **虛擬滾動**: 範圍外，規格未要求

**Edge Case Patterns**:

**Empty State**:
```vue
<div v-if="supplies.length === 0" class="text-center py-8 text-gray-500">
  目前無物品，請點擊「新增物品」開始使用
</div>
```

**Long Text Truncation**:
```vue
<td class="border border-gray-300 px-4 py-2 max-w-xs truncate" :title="supply.name">
  {{ supply.name }}
</td>
```

**Responsive Table Container**:
```vue
<div class="overflow-x-auto">
  <table class="min-w-full table-auto">
    <!-- table content -->
  </table>
</div>
```

---

## Research Summary

所有 Technical Context 中的技術決策點已解決，無 [NEEDS CLARIFICATION] 項目。主要研究成果：

1. **Tailwind 整合**: PostCSS 方法 + Vite 原生支援
2. **遷移策略**: 漸進式重構，優先級 P1 → P2 → P3
3. **表格設計**: 原生 `<table>` + Tailwind utilities，支援響應式
4. **效能優化**: JIT 引擎 + PurgeCSS，預期 < 50KB 增量
5. **表單樣式**: Utility classes 實作，必要時考慮 @tailwindcss/forms 插件
6. **條件樣式**: Computed properties + class binding
7. **邊界處理**: 空狀態、truncate、overflow-x-auto

**下一步**: 進入 Phase 1 - 設計階段，產出 data-model.md、contracts/、quickstart.md
