# 實作計畫：個人日用品庫存管理工具

**Branch**: `001-daily-supplies-inventory` | **Date**: 2025-12-23 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-daily-supplies-inventory/spec.md`

## Summary

本功能為純前端的個人日用品庫存管理工具，協助使用者記錄、追蹤與補貨日用品。系統採用 Vue 3 + TypeScript 開發，使用 IndexedDB 進行本地資料持久化。核心功能包含：
1. 新增與管理日用品資料（必填：名稱、類別、是否為消耗品）
2. 依類別查看與篩選庫存清單
3. 記錄物品使用與自動補貨提醒（當庫存低於補貨點時標示「需要補充」）

技術策略：使用 Pinia 管理狀態、IndexedDB 作為唯一資料儲存層、Composition API 實作可重用邏輯。

## Technical Context

**Language/Version**: TypeScript 5.x + Vue 3.3+（使用 Composition API 與 `<script setup>`）  
**Primary Dependencies**: 
  - Vue 3.3+（前端框架）
  - Pinia 2.x（狀態管理）
  - Vue Router 4.x（路由管理）
  - Vite 5.x（建置工具）
  - Dexie.js 3.x（IndexedDB 封裝庫，提供 Promise-based API）  
**Storage**: IndexedDB（瀏覽器端資料庫，符合憲章原則 III）  
**Testing**: Vitest（單元測試）、Playwright（E2E 測試，選填）  
**Target Platform**: 現代瀏覽器（Chrome、Firefox、Edge 最新兩版）桌面與平板裝置  
**Project Type**: Frontend-only Vue 3 SPA（Single Page Application）  
**Performance Goals**: 
  - 頁面初次載入 < 2 秒
  - 資料查詢（含類別篩選）< 500ms
  - IndexedDB 寫入 < 200ms
  - 支援至少 500 筆物品資料而不影響效能  
**Constraints**: 
  - 純前端運行，離線可用（offline-capable）
  - 無後端依賴，無 API 呼叫
  - 資料僅存於單一瀏覽器（無跨裝置同步）
  - TypeScript strict mode 必須啟用  
**Scale/Scope**: 
  - 單一使用者
  - 約 3-5 個主要 Vue 元件
  - 2 個實體（DailySupply、Category）
  - IndexedDB Schema 版本管理支援未來擴充

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Phase 0 Check（設計前）**:

- [x] **原則 I：前端單一架構**
  - ✅ 功能為純前端應用（Vue 3 SPA）
  - ✅ 無後端程式碼或 API 呼叫需求
  - ✅ 所有業務邏輯在瀏覽器端執行
  - ✅ 僅載入靜態資源（HTML/CSS/JS）

- [x] **原則 II：TypeScript 強型別**
  - ✅ 規格中要求所有資料模型使用 TypeScript interface/type（FR-011）
  - ✅ 禁止使用 `any` 型別
  - ✅ Technical Context 指定 TypeScript strict mode
  - ✅ 型別定義將集中於 `src/types/`

- [x] **原則 III：IndexedDB 資料持久化**
  - ✅ 規格明確要求使用 IndexedDB（FR-004）
  - ✅ 不使用 LocalStorage 或 SessionStorage 作為主要儲存
  - ✅ Technical Context 指定 Dexie.js 作為 IndexedDB 封裝
  - ✅ 所有資料存取透過統一的 db 層

- [x] **原則 IV：中文規格文件**
  - ✅ spec.md 全部以中文撰寫
  - ✅ plan.md 以中文撰寫
  - ✅ 需求、驗收標準、邊界情況均使用中文

**階段結論**: ✅ 所有憲章原則均符合，可進入 Phase 0 研究階段。

**Phase 1 Check（設計後）**: ✅ **所有憲章原則持續符合**

- [x] **原則 I：前端單一架構**
  - ✅ 專案結構確認為純前端 Vue 3 SPA
  - ✅ 無任何後端 API 或伺服器程式碼
  - ✅ 資料層完全基於 IndexedDB（瀏覽器端）
  - ✅ 所有業務邏輯在前端實現（Composables + Stores）

- [x] **原則 II：TypeScript 強型別**
  - ✅ data-model.md 定義所有實體為 TypeScript interface
  - ✅ component-contracts.md 定義所有元件 Props/Emits 型別
  - ✅ 無任何 `any` 型別使用
  - ✅ tsconfig.json 啟用 strict mode

- [x] **原則 III：IndexedDB 資料持久化**
  - ✅ 使用 Dexie.js 封裝 IndexedDB
  - ✅ 定義明確的 Schema 與版本管理
  - ✅ Repository 模式統一資料存取
  - ✅ 無使用 LocalStorage 或 SessionStorage 作為主要儲存

- [x] **原則 IV：中文規格文件**
  - ✅ plan.md 以中文撰寫
  - ✅ research.md 以中文撰寫
  - ✅ data-model.md 以中文撰寫
  - ✅ component-contracts.md 以中文撰寫
  - ✅ quickstart.md 以中文撰寫

**最終結論**: ✅ **設計完全符合專案憲章，可進入實作階段（/speckit.tasks）**

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

**結構決策**: 採用 Frontend-only Vue 3 SPA 結構（符合憲章原則 I）

```text
src/
├── components/           # Vue 元件
│   ├── DailySupplyForm.vue      # 新增/編輯物品表單元件
│   ├── DailySupplyList.vue      # 物品清單元件
│   ├── CategoryFilter.vue       # 類別篩選元件
│   └── StockAdjustment.vue      # 庫存調整元件（使用/補貨）
├── composables/          # 可重用邏輯 (Composition API)
│   ├── useDailySupplies.ts      # 物品 CRUD 邏輯
│   ├── useCategories.ts         # 類別管理邏輯
│   └── useStockCalculation.ts   # 補貨提醒計算邏輯
├── stores/               # Pinia stores
│   ├── dailySupplyStore.ts      # 物品狀態管理
│   └── categoryStore.ts         # 類別狀態管理
├── types/                # TypeScript 型別定義 (憲章原則 II)
│   ├── dailySupply.ts           # DailySupply interface
│   ├── category.ts              # Category interface
│   └── index.ts                 # 型別匯出
├── db/                   # IndexedDB 存取層 (憲章原則 III)
│   ├── schema.ts                # Dexie schema 定義
│   ├── dailySupplyRepository.ts # 物品資料存取
│   ├── categoryRepository.ts    # 類別資料存取
│   └── index.ts                 # DB 初始化與匯出
├── utils/                # 工具函式
│   ├── validation.ts            # 表單驗證邏輯
│   └── constants.ts             # 常數定義（預設類別等）
├── views/                # 路由頁面
│   ├── HomeView.vue             # 首頁（物品清單）
│   ├── AddSupplyView.vue        # 新增物品頁面
│   └── EditSupplyView.vue       # 編輯物品頁面
├── router/               # Vue Router 配置
│   └── index.ts                 # 路由定義
├── App.vue               # 根元件
└── main.ts               # 應用程式進入點

tests/
├── unit/                 # 單元測試
│   ├── composables/
│   ├── stores/
│   └── utils/
└── e2e/                  # E2E 測試（選填）
    └── dailySupply.spec.ts

public/                   # 靜態資源
index.html                # HTML 進入點
vite.config.ts            # Vite 配置
tsconfig.json             # TypeScript 配置（strict mode）
package.json              # 專案相依
vite.config.ts            # Vite 配置
tsconfig.json             # TypeScript 配置（strict mode）
package.json              # 專案相依
```

**結構決策**: 已確定採用 Frontend-only Vue 3 SPA 結構，完全符合憲章原則 I（前端單一架構）。所有目錄與檔案已在上方樹狀圖中明確定義，參考 [research.md](research.md) 的架構模式章節。

---

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

**無憲章違規** - 本專案完全符合所有憲章原則，無需複雜度追蹤。

所有技術選型（Vue 3、Pinia、Dexie.js、Repository Pattern）均為該領域的最佳實踐，且符合專案規模與需求。無額外複雜度或過度設計。

---

## 總結

### 已完成工作

**Phase 0: 研究**
- ✅ [research.md](research.md) - 所有技術決策已明確，無 NEEDS CLARIFICATION

**Phase 1: 設計**
- ✅ [data-model.md](data-model.md) - 完整的資料模型與驗證規則
- ✅ [contracts/component-contracts.md](contracts/component-contracts.md) - 元件、Composables、Repository 契約
- ✅ [quickstart.md](quickstart.md) - 開發者快速開始指南
- ✅ GitHub Copilot context 已更新（`.github/agents/copilot-instructions.md`）
- ✅ Constitution Check（設計後）通過

### 關鍵技術堆疊

- **前端框架**: Vue 3.3+ (Composition API + `<script setup>`)
- **狀態管理**: Pinia 2.x
- **資料持久化**: Dexie.js 3.x (IndexedDB)
- **建置工具**: Vite 5.x
- **測試框架**: Vitest
- **型別系統**: TypeScript 5.x (strict mode)

### 下一步

執行 `/speckit.tasks` 將設計轉換為可執行的任務清單，並開始實作。

**分支**: `001-daily-supplies-inventory`  
**規格**: [spec.md](spec.md)  
**計畫**: 本文件
