# Implementation Plan: 個人日用品庫存管理工具（自動追蹤消耗）

**Branch**: `003-supplies-auto-stock` | **Date**: 2025-12-24 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/003-supplies-auto-stock/spec.md`

## Summary

本功能實作「購買驅動」的庫存管理系統，使用者只需記錄購買行為（購買日期、數量、實際成本），系統自動根據時間推算消耗狀態。核心創新為「並行消耗模式」：多次購買視為累計總庫存，按時間統一消耗，無需手動記錄每日消耗量。

**技術方案**：
- 前端獨立運作（Vue 3 + TypeScript），無後端依賴
- IndexedDB (Dexie.js) 作為本地資料庫（Schema v3）
- 原生 JavaScript Date API 處理日期計算（零依賴）
- Composable 分層架構：Repository（資料存取）→ Composable（業務邏輯）→ Component（UI）
- 加權平均計算日實際成本：Σ(購買記錄實際成本) ÷ Σ(購買記錄可用天數）
- 優先級狀態判定系統（已用完 > 需要補充 > 即將用完 > 正常）

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: TypeScript 5.x (strict mode)  
**Primary Dependencies**: Vue 3.3+ (Composition API), Pinia 2.x, Dexie.js 3.x, Tailwind CSS 3.4.0  
**Storage**: IndexedDB (本地瀏覽器資料庫，透過 Dexie.js 封裝)  
**Testing**: Vitest (單元測試), Testing Library (元件測試)  
**Target Platform**: 現代瀏覽器（Chrome 90+, Firefox 88+, Edge 90+, Safari 14+）
**Project Type**: 前端單一專案（Vue 3 SPA）  
**Performance Goals**: 頁面載入 < 1 秒顯示庫存狀態（SC-002），分類篩選 < 500ms（SC-008），購買記錄 < 30 秒完成（SC-001）  
**Constraints**: 前端獨立運作（無後端），離線可用，IndexedDB 資料持久化，TypeScript 嚴格型別（禁用 any）  
**Scale/Scope**: 單一使用者，預估 < 100 個物品，每物品 < 20 筆購買記錄，< 10 個自訂分類

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Phase 0 Check (Before Research)**:
- ✅ Principle I: 前端單一架構 - 功能完全在瀏覽器端運作，無後端程式碼
- ✅ Principle II: TypeScript 強型別 - 所有資料模型以 interface 定義（禁用 any）
- ✅ Principle III: IndexedDB 資料持久化 - 資料持久化使用 IndexedDB（Dexie.js）
- ✅ Principle IV: 中文規格文件 - spec.md、plan.md、research.md 皆以中文撰寫

**Phase 1 Re-check (After Design)**:
- ✅ Principle I: 確認 - Repository、Composable、Component 架構皆為前端邏輯
- ✅ Principle II: 確認 - 13 個型別定義完成（data-model.md），無 any 使用
- ✅ Principle III: 確認 - Schema v3 設計完成，包含 DailySupply、PurchaseRecord、Category 三張表
- ✅ Principle IV: 確認 - 所有文件（research.md、data-model.md、contracts/*、quickstart.md）以中文撰寫

**無違反憲章原則，無需複雜度例外許可**

## Project Structure

### Documentation (this feature)

```text
specs/003-supplies-auto-stock/
├── plan.md              # ✅ This file (Phase 0-1 complete)
├── research.md          # ✅ Phase 0 output - 技術決策與研究
├── data-model.md        # ✅ Phase 1 output - 完整型別定義
├── quickstart.md        # ✅ Phase 1 output - 開發者快速上手
├── contracts/           # ✅ Phase 1 output - API 介面契約
│   ├── repository-contracts.md     # Repository 層介面
│   └── composable-contracts.md     # Composable 層介面
└── tasks.md             # ⏳ Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

**選擇**: Option 2 - Frontend-only Vue 3 project (符合憲章原則 I)

```text
src/
├── components/          # Vue 元件
│   ├── DailySupplyList.vue         # 日用品清單表格（FR-017）
│   ├── DailySupplyForm.vue         # 新增/編輯表單（FR-001, FR-002）
│   ├── PurchaseDialog.vue          # 購買記錄對話框（FR-006）
│   ├── StatusBadge.vue             # 狀態標籤元件（FR-021）
│   └── CategoryFilter.vue          # 分類篩選器（FR-019）
│
├── composables/         # 可重用邏輯 (Composition API)
│   ├── useStockCalculation.ts      # 庫存計算邏輯（FR-011 ~ FR-016）
│   ├── useDailySupplies.ts         # 日用品 CRUD + 狀態管理
│   ├── usePurchaseRecords.ts       # 購買記錄 CRUD
│   ├── useCategories.ts            # 分類管理
│   ├── useStatusBadge.ts           # 狀態標籤配置（UI 邏輯）
│   └── useFormValidation.ts        # 表單驗證（FR-023 ~ FR-026）
│
├── stores/              # Pinia stores (全局狀態管理)
│   ├── dailySupplyStore.ts         # 日用品狀態
│   └── categoryStore.ts            # 分類狀態
│
├── types/               # TypeScript 型別定義 (憲章原則 II)
│   ├── dailySupply.ts              # DailySupply, DailySupplyWithMetrics
│   ├── purchaseRecord.ts           # PurchaseRecord
│   ├── category.ts                 # Category, DEFAULT_CATEGORIES
│   ├── stockMetrics.ts             # StockMetrics, StockStatus
│   ├── forms/
│   │   ├── dailySupplyForm.ts      # CreateDailySupplyInput, UpdateDailySupplyInput
│   │   └── purchaseRecordForm.ts   # CreatePurchaseRecordInput
│   ├── filters/
│   │   └── dailySupplyFilters.ts   # DailySupplyFilters, SortOptions
│   └── guards/
│       └── typeGuards.ts           # isDailySupply(), isPurchaseRecord()
│
├── db/                  # IndexedDB 存取層 (憲章原則 III)
│   ├── schema.ts                   # Dexie.js schema v3 定義
│   ├── repository/
│   │   ├── dailySupplyRepository.ts      # DailySupply CRUD
│   │   ├── purchaseRecordRepository.ts   # PurchaseRecord CRUD
│   │   └── categoryRepository.ts         # Category CRUD
│   └── migrations/
│       └── v3Migration.ts          # Schema v2 → v3 遷移腳本
│
├── utils/               # 工具函式
│   ├── dateCalculation.ts          # 日期計算工具（原生 Date API）
│   └── validation.ts               # 表單驗證工具
│
└── views/               # 路由頁面
    ├── DailySuppliesView.vue       # 主要頁面（清單 + 操作）
    └── PurchaseHistoryView.vue     # 購買歷史頁面（可選）

tests/
├── unit/                # 單元測試（Repository + Composable）
│   ├── db/
│   │   └── repository/
│   │       ├── dailySupplyRepository.test.ts
│   │       ├── purchaseRecordRepository.test.ts
│   │       └── categoryRepository.test.ts
│   ├── composables/
│   │   ├── useStockCalculation.test.ts
│   │   └── useDailySupplies.test.ts
│   └── utils/
│       ├── dateCalculation.test.ts
│       └── validation.test.ts
│
└── integration/         # 整合測試（元件測試）
    ├── DailySupplyList.test.ts
    ├── DailySupplyForm.test.ts
    └── PurchaseDialog.test.ts
```

**Structure Decision**: 

採用 Option 2（Frontend-only Vue 3 project）架構，完全符合憲章原則 I（前端單一架構）。專案結構遵循以下設計：

1. **分層架構**：Repository（資料存取）→ Composable（業務邏輯）→ Component（UI）
2. **型別優先**：所有實體、表單、過濾條件均有明確型別定義（憲章原則 II）
3. **IndexedDB 中心化**：所有資料持久化透過 Dexie.js 統一管理（憲章原則 III）
4. **可測試性**：每層獨立測試，Repository 與 Composable 有完整單元測試
5. **零外部依賴**：日期計算使用原生 Date API，無需額外日期庫

## Complexity Tracking

**無違反憲章原則，無需複雜度例外許可**

本專案完全遵守憲章四大原則：
- ✅ 前端單一架構：無後端程式碼，完全在瀏覽器端運作
- ✅ TypeScript 強型別：13 個型別定義，無使用 any
- ✅ IndexedDB 資料持久化：統一透過 Dexie.js 存取，Schema v3
- ✅ 中文規格文件：所有規格、計畫、研究文件以中文撰寫

技術選擇理由均已記錄於 [research.md](./research.md)，無額外複雜度引入。
