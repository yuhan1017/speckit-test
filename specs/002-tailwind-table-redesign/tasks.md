# Tasks: Tailwind CSS 樣式重構與表格式清單

**Branch**: `002-tailwind-table-redesign`  
**Input**: Design documents from `/specs/002-tailwind-table-redesign/`  
**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/component-props.md](contracts/component-props.md), [quickstart.md](quickstart.md)

**Tests**: 此功能規格未要求自動化測試，僅需手動驗收測試（視覺驗證）

**Organization**: Tasks 按使用者故事分組，以實現獨立實作與測試

## Format: `- [ ] [ID] [P?] [Story] Description`

- **[P]**: 可平行執行（不同檔案，無依賴關係）
- **[Story]**: 所屬使用者故事（US1, US2, US3）
- 描述中包含確切的檔案路徑

## Path Conventions

此專案為前端單一專案（Vue 3 SPA）：
- 專案根目錄：`daily-supplies-app/`
- 源碼目錄：`daily-supplies-app/src/`
- 元件目錄：`daily-supplies-app/src/components/`
- 視圖目錄：`daily-supplies-app/src/views/`

---

## Phase 1: Setup (Tailwind CSS 基礎設施)

**Purpose**: 安裝與配置 Tailwind CSS，建立樣式系統基礎

- [X] T001 在 daily-supplies-app/ 目錄安裝 Tailwind CSS 依賴：`npm install -D tailwindcss@^3.4.0 postcss@^8.4.0 autoprefixer@^10.4.0`
- [X] T002 初始化 Tailwind 配置檔：執行 `npx tailwindcss init -p` 生成 tailwind.config.js 與 postcss.config.js
- [X] T003 [P] 配置 tailwind.config.js 的 content paths：`['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}']`
- [X] T004 [P] 建立 daily-supplies-app/src/assets/main.css 並加入 Tailwind directives（@tailwind base/components/utilities）
- [X] T005 修改 daily-supplies-app/src/main.ts 引入 './assets/main.css'
- [X] T006 啟動開發伺服器驗證 Tailwind 正常運作：測試 `class="text-red-500"` 顯示紅色文字

**Checkpoint**: Tailwind CSS 基礎設施完成，可開始元件重構

---

## Phase 2: 使用者故事 1 - 安裝與配置 Tailwind CSS (優先級: P1) 🎯 基礎

**Goal**: 確保 Tailwind CSS 完整整合，提供簡單驗證範例

**Independent Test**: 修改任一元件使用 Tailwind classes（如 `bg-blue-500 hover:bg-blue-700 text-white`），驗證樣式正常顯示且熱重載運作

### Implementation for User Story 1

- [X] T007 [US1] 在 daily-supplies-app/src/App.vue 移除 `<style>` 區塊（若存在）
- [X] T008 [US1] 在 daily-supplies-app/src/App.vue 使用 Tailwind classes 重構容器樣式（替換原有的 scoped CSS）
- [X] T009 [US1] 驗證 Tailwind JIT 熱重載：修改 class 並確認瀏覽器即時更新
- [X] T010 [US1] 執行 `npm run build` 驗證生產建置成功且無錯誤

**Checkpoint**: Tailwind CSS 已完全整合，熱重載正常，可進行大規模元件重構

---

## Phase 3: 使用者故事 2 - 將物品清單改為表格式顯示 (優先級: P2) 🎯 核心功能

**Goal**: 將 DailySupplyList 元件從卡片式佈局改為表格式顯示，使用 Tailwind table utilities

**Independent Test**: 在 HomeView 中，驗證物品以 `<table>` 形式顯示，包含 7 個欄位（名稱、類別、品牌、規格、庫存、補貨點、操作），且低庫存物品顯示紅色標籤

### Implementation for User Story 2

- [X] T011 [US2] 重構 daily-supplies-app/src/components/DailySupplyList.vue 模板：將 grid 佈局改為 `<table>` 結構
- [X] T012 [US2] 在 DailySupplyList.vue 新增表頭：包含名稱、類別、品牌、規格、庫存、補貨點、操作欄位
- [X] T013 [US2] 使用 Tailwind table classes：`min-w-full table-auto border-collapse border border-gray-300`
- [X] T014 [US2] 新增表格行樣式：`hover:bg-gray-50 transition-colors`，表格儲存格樣式：`border border-gray-300 px-4 py-2`
- [X] T015 [US2] 實作低庫存條件樣式：computed property 判斷 `currentStock <= reorderPoint`，套用 `bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-semibold`
- [X] T016 [US2] 新增「需要補充」標籤於低庫存物品的庫存欄位
- [X] T017 [US2] 實作響應式設計：品牌、規格欄位使用 `hidden md:table-cell`（desktop only）
- [X] T018 [US2] 實作表格容器水平滾動：外層包裹 `<div class="overflow-x-auto">`
- [X] T019 [US2] 移除 DailySupplyList.vue 的 `<style scoped>` 區塊（所有卡片式樣式）
- [X] T020 [US2] 實作空狀態訊息：當 supplies.length === 0 時，顯示「目前無物品」（`text-gray-500 text-center py-8`）
- [X] T021 [US2] 新增超長文字處理：名稱、品牌、規格欄位使用 `max-w-xs truncate` 並加上 `:title` 屬性顯示完整內容
- [X] T022 [US2] 重構 daily-supplies-app/src/views/HomeView.vue：移除 `<style scoped>`，使用 Tailwind layout utilities
- [X] T023 [US2] 測試表格互動功能：驗證編輯、刪除、調整庫存按鈕位於操作欄位且功能正常

**Checkpoint**: 物品清單已改為表格式顯示，所有欄位正確對齊，響應式設計運作正常

---

## Phase 4: 使用者故事 3 - 重構表單與對話框樣式 (優先級: P3)

**Goal**: 將所有表單與對話框元件改用 Tailwind classes，移除所有 `<style scoped>` 區塊

**Independent Test**: 開啟新增物品頁面，驗證表單欄位使用 Tailwind 樣式，且無 `<style>` 區塊

### Implementation for User Story 3

#### CategoryFilter 元件（最簡單）

- [X] T024 [P] [US3] 重構 daily-supplies-app/src/components/CategoryFilter.vue：移除 `<style scoped>` 區塊
- [X] T025 [P] [US3] 在 CategoryFilter.vue 使用 Tailwind select 樣式：`px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`

#### StockAdjustment 對話框元件（中等複雜度）

- [X] T026 [P] [US3] 重構 daily-supplies-app/src/components/StockAdjustment.vue 對話框結構：使用 Tailwind modal pattern
- [X] T027 [P] [US3] 在 StockAdjustment.vue 實作背景遮罩：`fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity z-40`
- [X] T028 [P] [US3] 在 StockAdjustment.vue 實作對話框內容：`fixed inset-0 z-50 overflow-y-auto`，內容使用 `relative bg-white rounded-lg shadow-xl max-w-md w-full p-6`
- [X] T029 [P] [US3] 在 StockAdjustment.vue 新增對話框標題樣式：`text-lg font-semibold text-gray-900 mb-4`
- [X] T030 [P] [US3] 在 StockAdjustment.vue 新增輸入欄位樣式：`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500`
- [X] T031 [P] [US3] 移除 StockAdjustment.vue 的 `<style scoped>` 區塊

#### DailySupplyForm 表單元件（最複雜，359 行 scoped CSS）

- [X] T032 [US3] 重構 daily-supplies-app/src/components/DailySupplyForm.vue 表單容器：`max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md`
- [X] T033 [US3] 在 DailySupplyForm.vue 重構欄位群組：每個欄位使用 `mb-4` 間距
- [X] T034 [US3] 在 DailySupplyForm.vue 重構 label 樣式：`block text-sm font-medium text-gray-700 mb-2`
- [X] T035 [US3] 在 DailySupplyForm.vue 重構 input/select 欄位樣式：`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`
- [X] T036 [US3] 在 DailySupplyForm.vue 實作錯誤狀態條件樣式：`:class="{ 'border-red-500': errors[field] }"`
- [X] T037 [US3] 在 DailySupplyForm.vue 重構錯誤訊息樣式：`mt-1 text-sm text-red-600`
- [X] T038 [US3] 在 DailySupplyForm.vue 重構按鈕群組：`flex justify-end space-x-3 mt-6`
- [X] T039 [US3] 在 DailySupplyForm.vue 重構主要按鈕樣式：`bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors`
- [X] T040 [US3] 在 DailySupplyForm.vue 重構次要按鈕樣式：`bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-md font-medium transition-colors`
- [X] T041 [US3] 移除 DailySupplyForm.vue 的 `<style scoped>` 區塊（359 行）

#### View 層級元件

- [X] T042 [P] [US3] 重構 daily-supplies-app/src/views/AddSupplyView.vue：移除 `<style scoped>`，使用 Tailwind layout utilities
- [X] T043 [P] [US3] 重構 daily-supplies-app/src/views/EditSupplyView.vue：移除 `<style scoped>`，使用 Tailwind layout utilities

**Checkpoint**: 所有表單與對話框已使用 Tailwind classes，視覺一致性確保

---

## Phase 5: Polish & 驗證

**Purpose**: 最終潤色、效能優化與全面驗收測試

### 程式碼清理與驗證

- [X] T044 [P] 執行 `grep -r "<style" daily-supplies-app/src/` 驗證無任何 `.vue` 檔案包含 `<style>` 區塊
- [X] T045 [P] 執行 `npm run type-check` 確保 TypeScript strict mode 無錯誤
- [X] T046 [P] 執行 `npm run build` 驗證生產建置成功
- [X] T047 檢查建置檔案大小：`ls -lh daily-supplies-app/dist/assets/*.css`，確認 CSS < 50KB

### 效能測試

- [ ] T048 測量開發伺服器啟動時間：`time npm run dev`，確認增加 < 1 秒
- [ ] T049 測試熱重載效能：修改 Tailwind class 並測量瀏覽器更新時間 < 100ms
- [ ] T050 測試大量資料載入：新增 50 筆物品資料，驗證表格渲染流暢

### 視覺與功能驗收測試

- [ ] T051 視覺驗證：所有按鈕使用統一的 Tailwind classes，顏色與間距一致
- [ ] T052 視覺驗證：表格包含 7 個欄位（名稱、類別、品牌、規格、庫存、補貨點、操作），表頭清楚
- [ ] T053 視覺驗證：低庫存物品顯示紅色「需要補充」標籤（`bg-red-100 text-red-800`）
- [ ] T054 視覺驗證：表格 hover 效果正常（`hover:bg-gray-50`）
- [ ] T055 功能驗證：新增物品功能正常（表單提交、驗證錯誤顯示）
- [ ] T056 功能驗證：編輯物品功能正常（資料回填、更新成功）
- [ ] T057 功能驗證：刪除物品功能正常（確認對話框、刪除成功）
- [ ] T058 功能驗證：調整庫存功能正常（對話框開啟、數量調整、更新成功）
- [ ] T059 功能驗證：類別篩選功能正常（下拉選單、篩選結果正確）
- [ ] T060 響應式驗證：Mobile (<640px) - 品牌、規格欄位隱藏
- [ ] T061 響應式驗證：Tablet (≥640px) - 補貨點欄位顯示
- [ ] T062 響應式驗證：Desktop (≥768px) - 所有欄位顯示
- [ ] T063 邊界情況驗證：空資料狀態顯示「目前無物品」訊息
- [ ] T064 邊界情況驗證：超長文字使用 `truncate` class 截斷並顯示省略號
- [ ] T065 邊界情況驗證：表格水平滾動正常（`overflow-x-auto`）

### 文件更新

- [ ] T066 [P] 更新 daily-supplies-app/README.md：新增 Tailwind CSS 依賴說明
- [ ] T067 [P] 建立 daily-supplies-app/docs/STYLING.md：記錄 Tailwind classes 使用規範（色彩系統、間距 scale、typography scale）

**Checkpoint**: 所有驗收標準通過，功能完整無退化

---

## Dependencies (User Story Completion Order)

此功能的使用者故事有明確的依賴順序，必須按以下順序完成：

```mermaid
graph TD
    Setup[Phase 1: Setup<br/>Tailwind 基礎設施] --> US1[Phase 2: US1<br/>安裝與配置驗證]
    US1 --> US2[Phase 3: US2<br/>表格式清單]
    US1 --> US3[Phase 4: US3<br/>表單對話框]
    US2 --> Polish[Phase 5: Polish<br/>驗證與潤色]
    US3 --> Polish
```

**Critical Path**: Setup → US1 → US2 → US3 → Polish

**Parallel Opportunities**:
- Phase 1: T003 與 T004 可平行執行（不同檔案）
- Phase 4: T024-T025 (CategoryFilter) 與 T026-T031 (StockAdjustment) 可平行執行
- Phase 4: T042 與 T043 (View 層級) 可平行執行
- Phase 5: T044, T045, T046, T066, T067 可平行執行（程式碼驗證與文件更新）

---

## Implementation Strategy

### MVP Scope (Minimum Viable Product)

建議的 MVP 範圍為 **Phase 1 + Phase 2 + Phase 3（US1 + US2）**：
- Tailwind CSS 基礎設施完成
- 表格式清單正常顯示
- 低庫存標籤與響應式設計運作

此 MVP 已提供核心價值：使用者可以用表格方式查看所有物品，資料密度大幅提升。

### Incremental Delivery

1. **Sprint 1** (15 minutes): Phase 1 Setup - Tailwind 基礎設施
2. **Sprint 2** (2-3 hours): Phase 2 US1 + Phase 3 US2 - 表格式清單
3. **Sprint 3** (3-4 hours): Phase 4 US3 - 表單對話框重構
4. **Sprint 4** (1 hour): Phase 5 Polish - 驗證與潤色

**Total Estimated Effort**: 5-7 hours (single developer)

---

## Task Summary

| Phase | Task Count | Parallelizable | Estimated Time |
|-------|------------|----------------|----------------|
| Phase 1: Setup | 6 | 2 | 15 minutes |
| Phase 2: US1 (基礎) | 4 | 0 | 30 minutes |
| Phase 3: US2 (表格) | 13 | 0 | 2-3 hours |
| Phase 4: US3 (表單) | 20 | 6 | 3-4 hours |
| Phase 5: Polish | 22 | 5 | 1 hour |
| **Total** | **65** | **13** | **5-7 hours** |

**Parallel Execution Potential**: 13 tasks (20%) can run in parallel, reducing overall timeline.

**Constitution Compliance**: ✅ All tasks符合專案憲章（前端單一架構、TypeScript 強型別、IndexedDB 不受影響）

**Ready for Implementation**: ✅ 所有技術未知數已解決，設計契約已建立，開發者可直接開始執行任務。
