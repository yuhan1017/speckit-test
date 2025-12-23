<!--
SYNC IMPACT REPORT (Constitution Update)
========================================
Version Change: INITIAL → 1.0.0
Change Type: MAJOR (Initial constitution establishment)
Date: 2025-12-23

Principles Defined:
- I. 前端單一架構 (Frontend-Only Architecture)
- II. TypeScript 強型別 (TypeScript Strong Typing)
- III. IndexedDB 資料持久化 (IndexedDB Data Persistence)
- IV. 中文規格文件 (Chinese Documentation)

Templates Status:
✅ plan-template.md - Validated (frontend-specific context noted)
✅ spec-template.md - Validated (compatible with principles)
✅ tasks-template.md - Validated (test-optional approach maintained)

Follow-up Items:
- None (all placeholders resolved)

Commit Message:
docs: establish constitution v1.0.0 (frontend-only Vue3/TS project governance)
-->

# SpecKit 專案憲章
<!-- 前端專案管理系統 -->

## 核心原則

### I. 前端單一架構
本專案為單一使用者的前端專案管理系統，MUST 遵守以下規則：
- 僅使用前端技術（Vue 3 + TypeScript），禁止包含任何後端程式碼
- 所有功能 MUST 在瀏覽器端獨立運行，不依賴外部伺服器
- 資料處理、狀態管理、業務邏輯 MUST 完全在前端實現
- 網路請求僅限於靜態資源載入，禁止 API 呼叫

**理由**：確保專案作為純前端應用的簡潔性與可移植性，降低部署複雜度。

### II. TypeScript 強型別
所有程式碼 MUST 採用 TypeScript 並遵守嚴格型別規範：
- 所有資料模型 MUST 以 `interface` 或 `type` 明確定義
- 嚴格禁止使用 `any` 型別（除非有明確且文件化的理由）
- 函式參數與回傳值 MUST 明確標註型別
- 使用 TypeScript 編譯器的 `strict` 模式
- 自定義型別 MUST 集中管理於 `src/types/` 目錄

**理由**：強型別能在編譯期捕獲錯誤，提升程式碼可維護性與重構信心，減少執行時期錯誤。

### III. IndexedDB 資料持久化
專案資料儲存 MUST 統一使用 IndexedDB：
- 所有需持久化的資料 MUST 僅儲存於瀏覽器的 IndexedDB
- 禁止使用 LocalStorage 或 SessionStorage 作為主要資料儲存
- 資料存取 MUST 透過統一的資料存取層（DAL）進行
- 資料模型變更 MUST 包含遷移策略（版本管理）
- 資料操作 MUST 處理非同步特性（async/await）

**理由**：IndexedDB 提供結構化、大容量、索引化的本地資料庫能力，適合複雜前端應用的資料管理需求。

### IV. 中文規格文件
所有專案規格文件 MUST 使用中文撰寫：
- 需求規格（spec.md）MUST 以中文描述
- 實作計畫（plan.md）MUST 以中文撰寫
- 任務清單（tasks.md）MUST 以中文編寫
- 技術文件、API 說明 MUST 提供中文版本
- 程式碼註解建議使用中文，特別是複雜邏輯說明

**理由**：確保團隊成員能以母語精確理解需求與設計，減少溝通成本與誤解。

## 技術規範

### Vue 3 開發標準
- 使用 Composition API 作為主要開發模式
- 元件 MUST 使用 `<script setup lang="ts">` 語法
- 狀態管理採用 Pinia（禁止使用 Vuex）
- 元件 MUST 保持單一職責，避免超過 300 行
- 共用邏輯 MUST 抽取為 Composables（`src/composables/`）

### 專案結構要求
- 採用單一專案結構（非 monorepo）
- 目錄組織：
  ```
  src/
  ├── components/     # Vue 元件
  ├── composables/    # 可重用邏輯
  ├── stores/         # Pinia stores
  ├── types/          # TypeScript 型別定義
  ├── utils/          # 工具函式
  └── db/             # IndexedDB 存取層
  ```
- 測試檔案與源碼同目錄或集中於 `tests/`

### 品質標準
- ESLint + Prettier MUST 配置並在 commit 前執行
- TypeScript 編譯 MUST 無錯誤與警告
- 關鍵業務邏輯 SHOULD 包含單元測試
- IndexedDB 操作 MUST 包含錯誤處理與降級方案

## 開發流程

### 功能開發週期
1. **規格撰寫**（中文）：明確定義使用者情境與驗收標準
2. **設計階段**：定義 TypeScript 型別、IndexedDB Schema、元件結構
3. **實作階段**：遵循憲章原則進行開發
4. **測試驗證**：功能測試、型別檢查、IndexedDB 資料完整性驗證
5. **文件更新**：更新中文技術文件與使用說明

### 程式碼審查重點
- TypeScript 型別定義是否完整且禁用 `any`
- IndexedDB 操作是否透過統一存取層
- Vue 3 Composition API 使用是否符合最佳實踐
- 中文文件是否清晰完整

## 治理規範

### 憲章效力
- 本憲章優先於所有其他開發慣例與建議
- 任何與憲章衝突的程式碼 MUST 重構或提出修憲申請
- 所有功能開發 MUST 在開始前檢查憲章合規性

### 修憲程序
- 修憲提案 MUST 包含：變更理由、影響範圍、遷移計畫
- 版本號遵循語意化版本：
  - MAJOR：移除或重新定義核心原則（如改為全端架構）
  - MINOR：新增原則或擴展規範（如新增測試要求）
  - PATCH：文字修正、澄清說明、格式調整
- 修憲後 MUST 更新所有相依範本與文件

### 合規性審查
- 每個 PR MUST 自我檢查是否符合四大核心原則
- 複雜度增加 MUST 提供書面理由
- 技術債 MUST 在 tasks.md 中明確標記並排程處理

**版本**: 1.0.0 | **批准日期**: 2025-12-23 | **最後修訂**: 2025-12-23
