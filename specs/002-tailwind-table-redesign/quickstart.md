# Quick Start: Tailwind CSS 樣式重構

**Feature**: 002-tailwind-table-redesign  
**Date**: 2025-12-23  
**Audience**: 開發者（準備實作此功能）

## 概述

本指南幫助開發者快速設定 Tailwind CSS 環境並開始重構元件樣式。預計設定時間：**15 分鐘**。

---

## 前置需求

- [x] Node.js 16.x 或以上
- [x] 現有專案已執行 `npm install`
- [x] Git 分支已切換至 `002-tailwind-table-redesign`
- [x] 熟悉 Vue 3 Composition API 與 TypeScript

---

## Step 1: 安裝 Tailwind CSS (5 分鐘)

### 1.1 安裝依賴

```bash
cd daily-supplies-app
npm install -D tailwindcss@^3.4.0 postcss@^8.4.0 autoprefixer@^10.4.0
```

**預期輸出**:
```
added 3 packages in 15s
```

### 1.2 初始化配置檔

```bash
npx tailwindcss init -p
```

**產生檔案**:
- `tailwind.config.js` - Tailwind 配置
- `postcss.config.js` - PostCSS 配置

### 1.3 配置 Content Paths

編輯 `tailwind.config.js`：

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

**重點**: `content` 陣列告訴 Tailwind 掃描哪些檔案以生成 CSS。

---

## Step 2: 整合到專案 (3 分鐘)

### 2.1 建立 CSS 入口檔案

建立 `src/assets/main.css`（若已存在則替換內容）：

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

**說明**:
- `@tailwind base`: 重設預設樣式（Normalize.css）
- `@tailwind components`: Tailwind 的元件類別
- `@tailwind utilities`: 所有 utility classes（如 `px-4`, `bg-blue-500`）

### 2.2 引入到主檔案

編輯 `src/main.ts`，加入：

```typescript
import './assets/main.css'  // 在 Vue app 創建之前引入
```

完整範例：
```typescript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/main.css'  // ← 新增此行

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
```

---

## Step 3: 驗證安裝 (2 分鐘)

### 3.1 啟動開發伺服器

```bash
npm run dev
```

**預期輸出**:
```
VITE v5.x.x  ready in 500 ms
➜  Local:   http://localhost:5173/
```

### 3.2 測試 Tailwind Classes

暫時修改任一元件（如 `App.vue`）：

```vue
<template>
  <div class="text-red-500 font-bold text-2xl">
    Tailwind CSS 已成功安裝！
  </div>
</template>
```

**預期結果**: 文字顯示為紅色、粗體、大號字型。

### 3.3 驗證熱重載

修改 class（如改為 `text-blue-500`），儲存檔案。

**預期結果**: 瀏覽器即時更新為藍色，無需手動重新整理。

---

## Step 4: 理解重構模式 (5 分鐘)

### 4.1 基本轉換範例

**Before (Scoped CSS)**:
```vue
<template>
  <button class="primary-btn">儲存</button>
</template>

<style scoped>
.primary-btn {
  background-color: #3b82f6;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-weight: 500;
}
.primary-btn:hover {
  background-color: #1d4ed8;
}
</style>
```

**After (Tailwind)**:
```vue
<template>
  <button class="bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium">
    儲存
  </button>
</template>
<!-- No <style> block -->
```

### 4.2 條件樣式範例

**Before (Scoped CSS + Dynamic Class)**:
```vue
<template>
  <span :class="{ 'low-stock': needsRestock }">
    {{ stock }}
  </span>
</template>

<style scoped>
.low-stock {
  background-color: #fee2e2;
  color: #991b1b;
  padding: 0.25rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.75rem;
}
</style>
```

**After (Tailwind + Computed)**:
```vue
<script setup lang="ts">
import { computed } from 'vue'

const stockClasses = computed(() => ({
  'bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-semibold': needsRestock.value
}))
</script>

<template>
  <span :class="stockClasses">{{ stock }}</span>
</template>
```

### 4.3 響應式設計範例

**Before (Scoped CSS + Media Query)**:
```vue
<style scoped>
.column {
  display: none;
}
@media (min-width: 768px) {
  .column {
    display: table-cell;
  }
}
</style>
```

**After (Tailwind Responsive Classes)**:
```vue
<th class="hidden md:table-cell">品牌</th>
```

**說明**:
- `hidden`: 預設隱藏（mobile）
- `md:table-cell`: ≥768px 時顯示為 table-cell

---

## Step 5: 開發工作流程

### 5.1 推薦的重構順序

1. **CategoryFilter.vue** (最簡單)
   - 僅一個 `<select>` 元素
   - 估計時間：15 分鐘

2. **StockAdjustment.vue** (中等)
   - 對話框結構，使用 Tailwind modal pattern
   - 估計時間：30 分鐘

3. **DailySupplyForm.vue** (較複雜)
   - 多個表單欄位，驗證錯誤樣式
   - 估計時間：60 分鐘

4. **DailySupplyList.vue** (最複雜)
   - 卡片 → 表格重構，響應式設計
   - 估計時間：90 分鐘

### 5.2 重構檢查清單（每個元件）

- [ ] 移除 `<style scoped>` 或 `<style>` 區塊
- [ ] 將所有 CSS classes 轉換為 Tailwind utilities
- [ ] 動態樣式改用 computed properties
- [ ] 測試所有互動功能（按鈕、表單、對話框）
- [ ] 在不同螢幕尺寸測試響應式設計
- [ ] 確認無 TypeScript 錯誤（`npm run type-check`）
- [ ] 視覺對比原設計（確保一致性）

### 5.3 常用 Tailwind Classes 速查

**Layout**:
- `flex`, `grid`, `table`, `block`, `hidden`
- `w-full`, `h-full`, `max-w-2xl`, `min-w-full`
- `p-4`, `px-4`, `py-2`, `m-4`, `mb-4`

**Typography**:
- `text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl`
- `font-normal`, `font-medium`, `font-semibold`, `font-bold`
- `text-gray-700`, `text-red-600`, `text-blue-500`

**Borders & Backgrounds**:
- `border`, `border-gray-300`, `border-red-500`
- `bg-white`, `bg-gray-100`, `bg-blue-500`
- `rounded`, `rounded-md`, `rounded-lg`, `rounded-full`

**Interactive States**:
- `hover:bg-gray-50`, `focus:ring-2`, `focus:border-blue-500`
- `transition-colors`, `transition-opacity`

**Responsive**:
- `sm:hidden`, `md:table-cell`, `lg:px-8`
- Mobile-first: 預設樣式是 mobile，用前綴覆寫更大螢幕

---

## Step 6: 除錯技巧

### 6.1 Tailwind 樣式未生效

**症狀**: 加了 `class="text-red-500"` 但文字不是紅色

**檢查清單**:
1. `tailwind.config.js` 的 `content` 路徑是否正確？
2. `main.css` 是否包含 `@tailwind` directives？
3. `main.ts` 是否引入 `./assets/main.css`？
4. 開發伺服器是否重新啟動過？（有時需要重啟）
5. 瀏覽器 DevTools 中是否看到 CSS 載入？

**解決方法**:
```bash
# 清除快取並重新啟動
rm -rf node_modules/.vite
npm run dev
```

### 6.2 樣式衝突

**症狀**: Tailwind class 與舊的 scoped CSS 衝突

**解決方法**:
1. 確保已完全移除 `<style scoped>` 區塊
2. 檢查是否有全域 CSS（如 `assets/` 中的其他檔案）
3. 使用 `!important` 修飾符（不推薦，應找出根本原因）：
   ```vue
   <div class="!text-red-500">強制紅色</div>
   ```

### 6.3 效能問題

**症狀**: 開發伺服器啟動變慢

**檢查**:
```bash
# 查看 Tailwind 掃描範圍
cat tailwind.config.js | grep content
```

**優化**: 避免掃描 `node_modules/`:
```javascript
content: [
  "./src/**/*.{vue,js,ts}",  // ✅ Good
  "./**/*.{vue,js,ts}",       // ❌ Bad (包含 node_modules)
]
```

---

## Step 7: 建置與驗證

### 7.1 生產建置

```bash
npm run build
```

**預期輸出**:
```
✓ building for production...
dist/assets/index-abc123.css   45.67 kB │ gzip: 8.23 kB
```

**驗證點**:
- CSS 檔案大小應 < 50KB（符合 SC-007）
- 無 TypeScript 錯誤
- 無建置警告

### 7.2 檔案大小分析

```bash
ls -lh dist/assets/*.css
```

**預期**: 
- 開發模式：~3MB（包含所有 Tailwind classes）
- 生產模式：~50KB（PurgeCSS 已移除未使用的 classes）

### 7.3 預覽生產版本

```bash
npm run preview
```

在瀏覽器中測試所有功能，確保：
- 所有樣式正確顯示
- 無 console 錯誤
- 互動功能正常

---

## 常見問題 FAQ

### Q1: 我需要安裝 @tailwindcss/forms 插件嗎？

**A**: 目前不需要。規格中的表單樣式可用基本 utilities 實作。若未來需要更複雜的表單控制項（如自訂 checkbox、radio），再考慮引入。

### Q2: 如何自訂顏色或字型？

**A**: 在 `tailwind.config.js` 的 `theme.extend` 中定義：

```javascript
theme: {
  extend: {
    colors: {
      'brand-blue': '#1e40af',
    },
    fontFamily: {
      'sans': ['Noto Sans TC', 'sans-serif'],
    },
  },
}
```

### Q3: 可以混用 Tailwind 與 scoped CSS 嗎？

**A**: 技術上可以，但違反規格要求（FR-003: MUST 移除所有 scoped styles）。應完全遷移至 Tailwind。

### Q4: Tailwind 的學習曲線陡峭嗎？

**A**: 初期需記憶 class 名稱，但：
- VS Code 安裝 "Tailwind CSS IntelliSense" 擴充套件可自動補全
- 官方文件有完整的速查表：https://tailwindcss.com/docs
- 常用 classes 約 50 個，重複使用率高

### Q5: 如何處理非常長的 class 字串？

**A**: 使用 computed properties 或抽取為變數：

```vue
<script setup lang="ts">
const buttonClasses = "bg-blue-500 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-md transition-colors"
</script>

<template>
  <button :class="buttonClasses">儲存</button>
</template>
```

---

## 參考資源

- **Tailwind CSS 官方文件**: https://tailwindcss.com/docs
- **Tailwind Cheat Sheet**: https://nerdcave.com/tailwind-cheat-sheet
- **Tailwind Play（線上測試）**: https://play.tailwindcss.com
- **VS Code 擴充套件**: "Tailwind CSS IntelliSense" by Tailwind Labs
- **專案憲章**: `.specify/memory/constitution.md`（確保符合原則）

---

## 下一步

完成本 Quick Start 後，應：

1. ✅ Tailwind CSS 環境已設定完成
2. ✅ 理解基本的重構模式
3. ✅ 知道如何除錯常見問題
4. → 開始實作：從 CategoryFilter.vue 開始重構
5. → 閱讀 `contracts/component-props.md` 確保 props 相容性
6. → 參考 `data-model.md` 了解元件視覺結構

**預估完成時間**: 
- P1 (Tailwind 設定): 已完成
- P2 (表格重構): 2-3 小時
- P3 (表單重構): 3-4 小時
- 總計：5-7 小時（單人開發）

**Ready to code!** 🚀
