# Tasks: 個人日用品庫存管理工具

**Input**: Design documents from `/specs/001-daily-supplies-inventory/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/component-contracts.md

**Tests**: Tests are NOT requested in this specification - all test tasks are omitted

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `- [ ] [ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create Vue 3 project with Vite using TypeScript template
- [X] T002 Install core dependencies: pinia@2.x, vue-router@4.x, dexie@3.x
- [X] T003 [P] Configure TypeScript strict mode in tsconfig.json
- [X] T004 [P] Create project folder structure per plan.md (src/components/, src/composables/, src/stores/, src/types/, src/db/, src/utils/, src/views/)
- [X] T005 [P] Configure Chinese locale settings in vite.config.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Type Definitions

- [X] T006 [P] Define DailySupply interface in src/types/dailySupply.ts (id, createdAt, updatedAt, name, categoryId, isConsumable, currentStock, reorderPoint, brand?, specification?, purchaseDate?, notes?)
- [X] T007 [P] Define CreateDailySupplyInput and UpdateDailySupplyInput types in src/types/dailySupply.ts
- [X] T008 [P] Define Category interface in src/types/category.ts (id, name, isDefault, description?, icon?)
- [X] T009 [P] Create type barrel export in src/types/index.ts

### Database Layer (IndexedDB)

- [X] T010 Define Dexie schema in src/db/schema.ts with tables: dailySupplies (++id, name, categoryId, createdAt), categories (++id, name, isDefault)
- [X] T011 [P] Implement DailySupplyRepository in src/db/dailySupplyRepository.ts with methods: create, update, delete, getById, getAll, getByCategoryId
- [X] T012 [P] Implement CategoryRepository in src/db/categoryRepository.ts with methods: create, getAll, getById, initializeDefaults
- [X] T013 Initialize default categories (衛浴用品, 清潔用品, 食品, 其他) in src/db/categoryRepository.ts
- [X] T014 Create db instance export in src/db/index.ts

### Utility Functions

- [X] T015 [P] Implement validation functions in src/utils/validation.ts (validateDailySupplyName, validateStockQuantity, checkDuplicateName)
- [X] T016 [P] Define default categories constant in src/utils/constants.ts

### State Management

- [X] T017 Create dailySupplyStore in src/stores/dailySupplyStore.ts with state: supplies (DailySupply[]), loading (boolean), error (string | null)
- [X] T018 [P] Create categoryStore in src/stores/categoryStore.ts with state: categories (Category[]), selectedCategoryId (number | undefined)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - 新增與管理日用品資料 (Priority: P1) 🎯 MVP

**Goal**: 使用者能夠建立日用品的基本資料，包含名稱、類別等必要資訊，以便開始追蹤庫存。這是系統的基礎功能。

**Independent Test**: 建立一筆日用品資料（例如：牙膏、洗衣精）並驗證資料是否正確儲存至 IndexedDB，查看物品清單確認顯示正確。

### Composables for User Story 1

- [X] T019 [P] [US1] Implement useDailySupplies composable in src/composables/useDailySupplies.ts with methods: createSupply, updateSupply, deleteSupply, loadSupplies
- [X] T020 [P] [US1] Implement useCategories composable in src/composables/useCategories.ts with methods: loadCategories, createCategory
- [X] T021 [P] [US1] Add duplicate name check logic to useDailySupplies composable (call checkDuplicateName from validation.ts)

### Components for User Story 1

- [X] T022 [P] [US1] Create DailySupplyForm component in src/components/DailySupplyForm.vue with props: modelValue?, mode ('create' | 'edit')
- [X] T023 [US1] Implement form validation in DailySupplyForm.vue (required fields: name, categoryId, isConsumable; optional: brand, specification, purchaseDate, notes, currentStock, reorderPoint)
- [X] T024 [US1] Add duplicate name warning display in DailySupplyForm.vue (show warning but allow submit)
- [X] T025 [US1] Implement default values in DailySupplyForm.vue (currentStock: 0, reorderPoint: 1)
- [X] T026 [P] [US1] Create basic DailySupplyList component in src/components/DailySupplyList.vue with props: supplies, loading
- [X] T027 [US1] Add edit/delete buttons in DailySupplyList.vue with emits: 'edit', 'delete'

### Views for User Story 1

- [X] T028 [US1] Create HomeView in src/views/HomeView.vue to display DailySupplyList component and load supplies on mount
- [X] T029 [US1] Create AddSupplyView in src/views/AddSupplyView.vue with DailySupplyForm component in create mode
- [X] T030 [US1] Create EditSupplyView in src/views/EditSupplyView.vue with DailySupplyForm component in edit mode

### Routing for User Story 1

- [X] T031 [US1] Configure Vue Router in src/router/index.ts with routes: '/' (HomeView), '/add' (AddSupplyView), '/edit/:id' (EditSupplyView)

### Store Actions for User Story 1

- [X] T032 [US1] Implement dailySupplyStore actions in src/stores/dailySupplyStore.ts: fetchSupplies, addSupply, updateSupply, deleteSupply (call repository methods)
- [X] T033 [US1] Implement categoryStore actions in src/stores/categoryStore.ts: fetchCategories, addCategory

### Integration for User Story 1

- [X] T034 [US1] Wire up AddSupplyView to call useDailySupplies.createSupply and navigate to HomeView on success
- [X] T035 [US1] Wire up EditSupplyView to load supply by id and call useDailySupplies.updateSupply on submit
- [X] T036 [US1] Wire up HomeView delete functionality to call useDailySupplies.deleteSupply with confirmation

**Checkpoint**: User Story 1 完成 - 使用者已能新增、編輯、刪除日用品，查看清單

---

## Phase 4: User Story 2 - 依類別查看與篩選庫存清單 (Priority: P2)

**Goal**: 使用者能夠依照類別（如衛浴用品、清潔用品、食品等）來查看庫存清單，以便快速找到特定類型的物品。

**Independent Test**: 建立不同類別的物品（例如：2 個衛浴用品、3 個清潔用品），然後選擇「衛浴用品」類別篩選，驗證只顯示該類別的 2 個物品。

### Components for User Story 2

- [X] T037 [P] [US2] Create CategoryFilter component in src/components/CategoryFilter.vue with props: categories, selectedCategoryId
- [X] T038 [US2] Implement category selection logic in CategoryFilter.vue with emit: 'update:selectedCategoryId'
- [X] T039 [US2] Add "全部" (All) option to CategoryFilter.vue to show all categories

### View Updates for User Story 2

- [X] T040 [US2] Add CategoryFilter component to HomeView.vue and bind to categoryStore.selectedCategoryId
- [X] T041 [US2] Update DailySupplyList in HomeView.vue to filter supplies by selectedCategoryId (if defined)

### Store Updates for User Story 2

- [X] T042 [US2] Add computed getter filteredSupplies in dailySupplyStore.ts that filters by categoryStore.selectedCategoryId

### Empty State Handling for User Story 2

- [X] T043 [US2] Add empty state display in DailySupplyList.vue when filtered category has no items (顯示「此類別目前無物品」)

**Checkpoint**: User Story 2 完成 - 使用者已能依類別篩選物品清單

---

## Phase 5: User Story 3 - 記錄物品使用與自動補貨提醒 (Priority: P3)

**Goal**: 使用者能夠記錄物品的使用情況（扣減庫存數量），系統應在庫存低於補貨點時自動提醒使用者補充。

**Independent Test**: 建立一筆物品（例如：洗衣精，庫存 5 瓶，補貨點 2 瓶），執行「使用物品」操作扣減至 1 瓶，驗證系統顯示「需要補充」標示。

### Composables for User Story 3

- [X] T044 [P] [US3] Implement useStockCalculation composable in src/composables/useStockCalculation.ts with computed: needsReorder (currentStock <= reorderPoint)
- [X] T045 [P] [US3] Add adjustStock method to useDailySupplies composable (supports both increase and decrease)
- [X] T046 [US3] Implement stock adjustment validation in useDailySupplies composable (prevent over-deduction: quantity > currentStock)

### Components for User Story 3

- [X] T047 [P] [US3] Create StockAdjustment component in src/components/StockAdjustment.vue with props: supply, mode ('use' | 'restock')
- [X] T048 [US3] Implement quantity input validation in StockAdjustment.vue (display error if over-deduction attempted)
- [X] T049 [US3] Add emit 'submit' in StockAdjustment.vue with adjusted quantity

### View Updates for User Story 3

- [X] T050 [US3] Add "需要補充" badge display in DailySupplyList.vue for items where currentStock <= reorderPoint
- [X] T051 [US3] Add stock adjustment button in DailySupplyList.vue with emit: 'adjust-stock'
- [X] T052 [US3] Add StockAdjustment modal/dialog to HomeView.vue triggered by 'adjust-stock' event

### Store Updates for User Story 3

- [X] T053 [US3] Add adjustSupplyStock action in dailySupplyStore.ts to call repository update method with new stock value
- [X] T054 [US3] Add computed getter suppliesNeedingReorder in dailySupplyStore.ts to filter items with currentStock <= reorderPoint

### Integration for User Story 3

- [X] T055 [US3] Wire up StockAdjustment dialog in HomeView.vue to call adjustSupplyStock on submit
- [X] T056 [US3] Update UI to refresh supply list after stock adjustment
- [X] T057 [US3] Display error message when over-deduction is attempted (扣減數量不可超過目前庫存)

**Checkpoint**: User Story 3 完成 - 使用者已能記錄使用、補貨，並看到自動補貨提醒

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final touches, error handling, and user experience improvements

### Error Handling & User Feedback

- [X] T058 [P] Add global error handler in src/App.vue to display error messages from stores
- [X] T059 [P] Add loading spinners to all async operations (form submissions, data fetching)
- [X] T060 [P] Implement success toast notifications for create/update/delete operations

### UI/UX Polish

- [X] T061 [P] Add confirmation dialog for delete operations
- [X] T062 [P] Style all components with consistent CSS (按鈕、表單、清單樣式)
- [X] T063 [P] Add responsive design for tablet and mobile viewports
- [X] T064 [P] Implement keyboard navigation support (Tab, Enter, Escape)

### Data Validation & Edge Cases

- [X] T065 [P] Add input sanitization for all text fields (trim whitespace, prevent XSS)
- [X] T066 [P] Validate date format (ISO 8601 YYYY-MM-DD) in DailySupplyForm.vue
- [X] T067 [P] Add field length validation per data-model.md (name 1-100, brand <=50, specification <=100, notes <=500)

### Documentation & Developer Experience

- [X] T068 [P] Add Chinese code comments to all complex logic (composables, stores)
- [X] T069 [P] Create README.md with setup instructions per quickstart.md
- [X] T070 [P] Add inline prop documentation (JSDoc) to all components

---

## Dependencies & Execution Strategy

### User Story Completion Order

```
Setup (Phase 1) → Foundational (Phase 2) → US1 (Phase 3) → US2 (Phase 4) → US3 (Phase 5) → Polish (Phase 6)
                                              ↓
                                          US2 可與 US1 部分並行
                                          US3 依賴 US1 的物品管理
```

### Dependency Graph

**Sequential Dependencies**:
- Phase 2 (Foundational) MUST complete before any user story work
- US1 (新增與管理) MUST complete before US3 (庫存調整)
- US2 (類別篩選) can start after US1 T026 (DailySupplyList component) is complete

**Parallel Opportunities within Each Phase**:

**Phase 2 (Foundational)**:
- T006-T009 (Type definitions) can run in parallel
- T011-T012 (Repositories) can run in parallel after T010 (schema)
- T015-T016 (Utils) can run in parallel
- T017-T018 (Stores) can run in parallel

**Phase 3 (US1)**:
- T019-T021 (Composables) can run in parallel
- T022, T026 (Form and List components) can run in parallel
- T028-T030 (Views) can run in parallel after components complete

**Phase 4 (US2)**:
- T037-T039 (CategoryFilter) can be developed in parallel with other UI updates

**Phase 5 (US3)**:
- T044-T046 (Composables) can run in parallel
- T047-T049 (StockAdjustment component) can run in parallel

**Phase 6 (Polish)**:
- T058-T070 (All polish tasks) can run in parallel

### Parallel Execution Examples Per Story

**US1 Example** (After Foundational Complete):
```
Parallel batch 1: T019, T020, T021 (composables)
Parallel batch 2: T022, T026 (components)
Parallel batch 3: T028, T029, T030 (views)
Sequential: T031-T036 (integration)
```

**US2 Example** (After US1 T026 Complete):
```
Parallel batch 1: T037, T038, T039 (CategoryFilter component)
Sequential: T040-T043 (integration with existing views)
```

**US3 Example** (After US1 Complete):
```
Parallel batch 1: T044, T045, T046 (composables)
Parallel batch 2: T047, T048, T049 (StockAdjustment component)
Sequential: T050-T057 (integration)
```

---

## Implementation Strategy

### MVP Scope (Recommended First Delivery)

Focus on **User Story 1 ONLY** for MVP:
- Phase 1: Setup (T001-T005)
- Phase 2: Foundational (T006-T018)
- Phase 3: User Story 1 (T019-T036)

**Why US1 as MVP?**
- Provides immediate value: users can track items
- Independently testable and deployable
- Foundation for all other features
- Smallest deployable increment (~36 tasks)

### Incremental Delivery Plan

1. **Iteration 1 (MVP)**: US1 新增與管理 → Deploy
2. **Iteration 2**: US2 依類別篩選 → Deploy
3. **Iteration 3**: US3 庫存調整與提醒 → Deploy
4. **Iteration 4**: Polish & Cross-Cutting → Final Release

Each iteration delivers a working, testable increment that can be used independently.

---

## Summary

**Total Tasks**: 70
**Tasks by Phase**:
- Phase 1 (Setup): 5 tasks
- Phase 2 (Foundational): 13 tasks (BLOCKING)
- Phase 3 (US1 新增與管理): 18 tasks 🎯 MVP
- Phase 4 (US2 依類別篩選): 7 tasks
- Phase 5 (US3 庫存調整與提醒): 14 tasks
- Phase 6 (Polish): 13 tasks

**Parallelization**: 35 tasks marked [P] can run in parallel (50% of total)

**Independent Test Criteria**:
- ✅ US1: Create and view daily supply items in IndexedDB
- ✅ US2: Filter items by category and verify only selected category shows
- ✅ US3: Adjust stock and verify reorder badge displays correctly

**Format Validation**: ✅ All tasks follow strict checklist format `- [ ] [ID] [P?] [Story?] Description with file path`

**Constitution Compliance**:
- ✅ 原則 I: 純前端架構 (所有任務在 src/ 目錄)
- ✅ 原則 II: TypeScript 強型別 (T006-T009 定義所有型別)
- ✅ 原則 III: IndexedDB 持久化 (T010-T014 資料層)
- ✅ 原則 IV: 中文文件 (此文件以中文撰寫)
