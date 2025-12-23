# 功能規格：Tailwind CSS 樣式重構與表格式清單

**功能分支**: `002-tailwind-table-redesign`  
**建立日期**: 2025-12-23  
**狀態**: 草稿  
**使用者描述**: "我想都用 Tailwind CSS 來撰寫樣式，且在畫面的設計上面請幫我改成用 table 而不是寫成像卡片的樣式"

## 使用者情境與測試 *(必填)*

### 使用者故事 1 - 安裝與配置 Tailwind CSS (優先級: P1)

使用者需要在現有的 Vue 3 專案中整合 Tailwind CSS，移除所有內嵌的 `<style>` 區塊，統一使用 Tailwind 的 utility classes 來撰寫樣式。這是基礎架構改造，為後續的 UI 改進奠定基礎。

**優先級理由**: Tailwind CSS 是整個重構的基礎設施。必須先完成安裝與配置，後續所有元件才能使用 Tailwind 的 utility classes。沒有這個基礎，無法進行任何 UI 改造。

**獨立測試**: 安裝 Tailwind CSS 後，將一個簡單元件（如按鈕）的 `<style>` 改為 Tailwind classes（`bg-blue-500 hover:bg-blue-700 text-white`），驗證樣式正常顯示且熱重載運作。

**驗收情境**:

1. **Given** Vue 3 專案已存在, **When** 執行 `npm install tailwindcss postcss autoprefixer` 並配置 `tailwind.config.js`, **Then** Tailwind CSS 成功整合且開發伺服器正常啟動
2. **Given** Tailwind 已配置, **When** 在元件中使用 `class="text-red-500"`, **Then** 文字顯示為紅色且樣式正確套用
3. **Given** 專案已安裝 Tailwind, **When** 修改 Tailwind classes 並儲存, **Then** 瀏覽器即時熱重載更新樣式
4. **Given** 所有元件已移除 `<style scoped>`, **When** 檢查專案, **Then** 所有樣式皆使用 Tailwind utility classes 且無內嵌 CSS

---

### 使用者故事 2 - 將物品清單改為表格式顯示 (優先級: P2)

使用者需要在首頁（HomeView）將物品清單從卡片式（grid）改為表格式（table）顯示，提供更緊湊、更易掃描的資料呈現方式，適合管理大量物品。

**優先級理由**: 表格式是此次 UI 改造的核心需求，能大幅提升資料密度與可讀性。依賴 P1 的 Tailwind 基礎，但本身可獨立交付價值（使用者能以表格方式查看所有物品）。

**獨立測試**: 在 HomeView 中，將 DailySupplyList 元件的卡片式佈局改為 `<table>` 結構，使用 Tailwind 的 table classes（`table-auto`, `border-collapse`），驗證所有物品以表格行列顯示，且欄位對齊正確。

**驗收情境**:

1. **Given** 使用者進入首頁, **When** 有多筆物品資料, **Then** 物品以表格（`<table>`）形式顯示，包含表頭（名稱、類別、品牌、規格、庫存、補貨點、操作）
2. **Given** 表格顯示物品, **When** 物品庫存低於補貨點, **Then** 該行顯示紅色「需要補充」標籤於庫存欄位
3. **Given** 表格有多行資料, **When** 滑鼠懸停於某一行, **Then** 該行背景色改變（hover 效果）以提升可讀性
4. **Given** 使用者查看表格, **When** 點擊「編輯」或「刪除」按鈕, **Then** 按鈕位於操作欄位，功能正常運作
5. **Given** 沒有物品資料, **When** 使用者查看首頁, **Then** 表格顯示「目前無物品」的空狀態訊息

---

### 使用者故事 3 - 重構表單與對話框樣式 (優先級: P3)

使用者需要將所有表單（DailySupplyForm）與對話框（StockAdjustment）的樣式改為 Tailwind classes，確保整個應用程式的視覺一致性，並移除所有 `<style scoped>` 區塊。

**優先級理由**: 雖然重要，但表單與對話框的樣式重構不影響核心資料展示功能。可在 P1、P2 完成後，作為最終潤色階段，確保整體 UI 一致性。

**獨立測試**: 開啟新增物品頁面（AddSupplyView），驗證表單欄位使用 Tailwind 的 `input`, `label`, `button` classes 樣式，且所有 `<style scoped>` 區塊已移除，樣式與原設計相符。

**驗收情境**:

1. **Given** 使用者開啟新增物品頁面, **When** 查看表單, **Then** 所有 input、select、textarea 欄位使用 Tailwind classes（如 `border-gray-300 rounded-md`）且樣式一致
2. **Given** 表單有驗證錯誤, **When** 欄位驗證失敗, **Then** 錯誤訊息使用 Tailwind 的 `text-red-600` class 顯示
3. **Given** 使用者點擊「調整庫存」, **When** 對話框開啟, **Then** 對話框使用 Tailwind 的 modal 樣式（`fixed inset-0 bg-gray-500 bg-opacity-75`）
4. **Given** 所有元件已重構, **When** 檢查專案程式碼, **Then** 無任何 `.vue` 檔案包含 `<style scoped>` 或 `<style>` 區塊

---

### 邊界情況

- **超長文字溢出**: 當物品名稱、品牌或規格過長時，表格欄位如何處理？（使用 `truncate` class 截斷並顯示省略號）
- **空資料狀態**: 當沒有任何物品時，表格如何顯示？（顯示「目前無物品」的 empty state，使用 `text-gray-500` 置中顯示）
- **響應式設計**: 表格在小螢幕（手機）如何顯示？（考慮使用 Tailwind 的 `hidden md:table-cell` 隱藏次要欄位，或改為堆疊式卡片）
- **大量資料載入**: 當有數百筆物品時，表格效能如何？（Tailwind 本身不影響效能，但可考慮虛擬滾動或分頁）
- **樣式衝突**: 移除 scoped styles 後，是否會有全域樣式汙染？（使用 Tailwind 的 utility-first 方法避免衝突）

## 功能需求 *(必填)*

### 功能性需求

- **FR-001**: 系統 MUST 安裝 Tailwind CSS v3.x 及其依賴（postcss, autoprefixer）
- **FR-002**: 系統 MUST 配置 `tailwind.config.js` 以掃描所有 `.vue` 檔案（`content: ['./src/**/*.{vue,js,ts}']`）
- **FR-003**: 系統 MUST 移除所有 `.vue` 檔案中的 `<style scoped>` 和 `<style>` 區塊
- **FR-004**: 系統 MUST 將 DailySupplyList 元件從卡片式佈局改為 `<table>` 結構
- **FR-005**: 表格 MUST 包含以下欄位：名稱、類別、品牌、規格、庫存、補貨點、操作（編輯/刪除/調整庫存）
- **FR-006**: 表格 MUST 使用 Tailwind 的 table classes（`table-auto`, `border-collapse`, `border`, `text-left`）
- **FR-007**: 表格行 MUST 支援 hover 效果（`hover:bg-gray-50`）
- **FR-008**: 當庫存低於或等於補貨點時，MUST 在庫存欄位顯示紅色「需要補充」標籤（`bg-red-100 text-red-800`）
- **FR-009**: 所有表單輸入欄位 MUST 使用 Tailwind 的 form classes（`border-gray-300 rounded-md shadow-sm`）
- **FR-010**: 所有按鈕 MUST 使用 Tailwind 的 button classes（`bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 rounded`）
- **FR-011**: 對話框（StockAdjustment）MUST 使用 Tailwind 的 modal 樣式（`fixed inset-0 z-50`）
- **FR-012**: 空狀態訊息 MUST 使用 Tailwind 的文字樣式（`text-gray-500 text-center py-8`）
- **FR-013**: 類別篩選（CategoryFilter）MUST 使用 Tailwind 的 select 樣式（`border-gray-300 rounded-md`）
- **FR-014**: 系統 MUST 保持原有功能完整性（新增、編輯、刪除、篩選、庫存調整）
- **FR-015**: 表格欄位文字過長時 MUST 使用 `truncate` class 截斷並顯示省略號

### 關鍵實體

- **DailySupply（日用品）**: 顯示於表格的主要資料實體，包含名稱、類別、品牌、規格、庫存、補貨點等欄位
- **Category（類別）**: 用於表格的類別欄位，顯示類別名稱
- **Table Row（表格行）**: 每一行代表一個 DailySupply，包含所有欄位與操作按鈕

## 成功標準 *(必填)*

### 可衡量成果

- **SC-001**: 所有 `.vue` 檔案中不存在 `<style>` 或 `<style scoped>` 區塊（可透過 `grep -r "<style" src/` 驗證）
- **SC-002**: 首頁物品清單使用 `<table>` 元素顯示（可在瀏覽器 DevTools 中檢查 DOM 結構）
- **SC-003**: 表格包含至少 7 個欄位（名稱、類別、品牌、規格、庫存、補貨點、操作），且表頭清楚標示
- **SC-004**: 使用者可在表格中一次查看至少 10 筆物品資料而不需滾動（提升資料密度）
- **SC-005**: 所有互動功能（編輯、刪除、調整庫存、篩選）在重構後仍正常運作，無功能退化
- **SC-006**: 開發伺服器啟動時間不增加超過 1 秒（Tailwind JIT 模式效能驗證）
- **SC-007**: 生產建置檔案大小不增加超過 50KB（Tailwind PurgeCSS 驗證）
- **SC-008**: 視覺一致性：所有按鈕、輸入欄位、標籤使用統一的 Tailwind classes，顏色與間距一致

## 假設與依賴

### 假設

- 專案目前使用 Vite 作為建置工具，支援 PostCSS 整合
- 現有的 Vue 3 元件結構不需大幅修改，僅替換樣式實作
- 使用者已熟悉基本的 Tailwind CSS utility classes
- 不需要支援 IE11 或其他舊版瀏覽器（Tailwind CSS 3.x 要求）

### 依賴

- Tailwind CSS v3.x 套件
- PostCSS 與 Autoprefixer
- Vite 的 PostCSS 插件支援

## 範圍外項目

- **深色模式**: 本次重構不包含深色模式支援（可作為未來功能）
- **表格排序**: 不實作點擊表頭排序功能（可作為未來增強）
- **表格分頁**: 不實作分頁功能（使用虛擬滾動或無限滾動屬範圍外）
- **匯出 CSV**: 不實作表格資料匯出功能
- **自訂 Tailwind 主題**: 使用 Tailwind 預設主題，不自訂品牌色或字型
- **響應式表格進階處理**: 小螢幕優化僅使用基本的 `hidden` classes，不實作複雜的響應式表格模式
- **動畫效果**: 不使用 Tailwind 的 transition/animation utilities 實作進階動畫

## 技術限制

- 必須與現有的 IndexedDB（Dexie.js）資料層相容
- 必須保持 TypeScript strict mode 通過
- 必須符合專案憲章的前端單一架構原則
- 不可引入額外的 CSS 框架（如 Bootstrap、Material UI）

## 驗收標準摘要

**核心驗收標準**:

1. ✅ Tailwind CSS 已安裝且配置正確（`tailwind.config.js` 存在）
2. ✅ 所有 `.vue` 檔案不包含 `<style>` 區塊
3. ✅ HomeView 使用 `<table>` 顯示物品清單
4. ✅ 表格包含 7 個欄位且表頭清楚
5. ✅ 「需要補充」標籤正確顯示於低庫存物品
6. ✅ 所有表單與對話框使用 Tailwind classes
7. ✅ 所有原有功能（CRUD + 篩選 + 庫存調整）正常運作
8. ✅ 建置檔案大小符合預期（< +50KB）
