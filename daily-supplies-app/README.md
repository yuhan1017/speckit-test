# 個人日用品庫存管理工具

個人日用品庫存管理工具，協助使用者記錄、追蹤與補貨日用品，避免斷貨或過度囤積。

## 功能特色

### ✅ User Story 1: 新增與管理日用品資料 (P1)
- 新增日用品（必填：名稱、類別、是否為消耗品）
- 選填資訊：品牌、規格、購買日期、備註、初始庫存、補貨點
- 編輯與刪除物品
- 同名物品警告提示
- 表單即時驗證

### ✅ User Story 2: 依類別查看與篩選 (P2)
- 類別篩選功能（衛浴用品、清潔用品、食品、其他）
- 「全部」選項顯示所有類別
- 空狀態提示（無物品時）

### ✅ User Story 3: 記錄使用與補貨提醒 (P3)
- 庫存調整功能（使用/補充）
- 自動補貨提醒（庫存 ≤ 補貨點）
- 防止超額扣減驗證
- 調整後庫存預覽

## 技術棧

- **前端框架**: Vue 3.3+ (Composition API + `<script setup>`)
- **狀態管理**: Pinia 2.x
- **路由**: Vue Router 4.x
- **資料持久化**: IndexedDB (Dexie.js 3.x)
- **建置工具**: Vite 5.x
- **語言**: TypeScript 5.x (strict mode)

## 快速開始

### 1. 安裝依賴

```bash
cd daily-supplies-app
npm install
```

### 2. 啟動開發伺服器

```bash
npm run dev
```

開發伺服器將在 http://localhost:5173/ 啟動

### 3. 建置生產版本

```bash
npm run build
```

### 4. 預覽生產版本

```bash
npm run preview
```

## 使用指南

### 新增物品
1. 點擊「新增物品」按鈕
2. 填寫必填欄位：名稱、類別、是否為消耗品
3. 選填：品牌、規格、購買日期、備註、初始庫存、補貨點
4. 點擊「新增」按鈕儲存

### 類別篩選
- 使用頁面上方的類別下拉選單
- 選擇「全部」顯示所有物品
- 選擇特定類別僅顯示該類別物品

### 庫存調整
1. 在物品卡片上點擊「調整庫存」按鈕
2. 輸入調整數量
3. 系統會顯示調整後庫存預覽
4. 點擊「確認」完成調整

## 專案憲章

本專案遵循以下核心原則：

1. **前端單一架構**: 純前端應用，無後端依賴，離線可用
2. **TypeScript 強型別**: 所有程式碼使用 TypeScript strict mode，禁止 `any`
3. **IndexedDB 資料持久化**: 唯一資料儲存層，不使用 LocalStorage
4. **中文規格文件**: 所有文件與註解均以中文撰寫

## 相關文件

- [功能規格](../specs/001-daily-supplies-inventory/spec.md)
- [實作計畫](../specs/001-daily-supplies-inventory/plan.md)
- [資料模型](../specs/001-daily-supplies-inventory/data-model.md)
- [任務清單](../specs/001-daily-supplies-inventory/tasks.md)
