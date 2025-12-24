---
description: "Task list for 個人日用品庫存管理工具（自動追蹤消耗）"
---

# Tasks: 個人日用品庫存管理工具（自動追蹤消耗）

**Input**: Design documents from `/specs/003-supplies-auto-stock/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅

**Tests**: Tests are NOT required for this feature (focus on rapid implementation)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and IndexedDB schema setup

- [X] T001 Create TypeScript type definitions directory structure (src/types/, src/types/forms/, src/types/filters/, src/types/guards/)
- [X] T002 [P] Create Category type in src/types/category.ts with Category interface and DEFAULT_CATEGORIES constant
- [X] T003 [P] Create DailySupply type in src/types/dailySupply.ts with DailySupply and DailySupplyValidation interfaces
- [X] T004 [P] Create PurchaseRecord type in src/types/purchaseRecord.ts with PurchaseRecord and PurchaseRecordValidation interfaces
- [X] T005 [P] Create StockMetrics type in src/types/stockMetrics.ts with StockStatus type, StockMetrics interface, and StatusDeterminationRules
- [X] T006 [P] Create form input types in src/types/forms/dailySupplyForm.ts with CreateDailySupplyInput, UpdateDailySupplyInput, and DEFAULT_DAILY_SUPPLY_INPUT
- [X] T007 [P] Create form input types in src/types/forms/purchaseRecordForm.ts with CreatePurchaseRecordInput and DEFAULT_PURCHASE_RECORD_INPUT
- [X] T008 [P] Create filter types in src/types/filters/dailySupplyFilters.ts with DailySupplyFilters and SortOptions interfaces
- [X] T009 [P] Create type guards in src/types/guards/typeGuards.ts with isDailySupply() and isPurchaseRecord() functions
- [X] T010 Create Dexie.js schema in src/db/schema.ts with dailySupplies, purchaseRecords, categories tables (Schema v3)
- [X] T011 Create IndexedDB directory structure (src/db/, src/db/repository/, src/db/migrations/)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T012 [P] Implement DailySupplyRepository in src/db/repository/dailySupplyRepository.ts (getAll, getById, getByCategory, create, update, delete, query methods)
- [X] T013 [P] Implement PurchaseRecordRepository in src/db/repository/purchaseRecordRepository.ts (getAll, getById, getByDailySupplyId, create, update, delete methods)
- [X] T014 [P] Implement CategoryRepository in src/db/repository/categoryRepository.ts (getAll, getById, create, delete, initializeDefaults methods)
- [X] T015 [P] Create date calculation utilities in src/utils/dateCalculation.ts (daysBetween, getTodayMidnight, isFutureDate functions using native Date API)
- [X] T016 [P] Create validation utilities in src/utils/validation.ts (validatePositiveNumber, validatePositiveInteger, validateNonEmptyString, validateDate functions)
- [X] T017 Implement useStockCalculation composable in src/composables/useStockCalculation.ts (calculateMetrics, calculateBatchMetrics, calculateDailyActualCost, determineStatus methods per FR-011 to FR-016, FR-021)
- [X] T018 Create Pinia dailySupplyStore in src/stores/dailySupplyStore.ts (state for supplies list, loading, error)
- [X] T019 Create Pinia categoryStore in src/stores/categoryStore.ts (state for categories list, loading, initialize DEFAULT_CATEGORIES)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - 購買日用品並自動追蹤庫存 (Priority: P1) 🎯 MVP

**Goal**: 使用者購買日用品後，只需記錄購買行為（購買日期、數量、實際成本），系統自動計算剩餘可用天數與消耗狀態

**Independent Test**: 新增日用品「牙膏」（使用天數 90 天），記錄購買（購買數量 1），系統顯示「剩餘可用天數 90 天」且狀態為「正常」。隔天系統自動更新為「剩餘 89 天」。

### Implementation for User Story 1

- [X] T020 [P] [US1] Extend DailySupply type in src/types/dailySupply.ts with DailySupplyWithMetrics interface (supply + metrics + category + purchases)
- [X] T021 [US1] Implement usePurchaseRecords composable in src/composables/usePurchaseRecords.ts (CRUD operations, integration with PurchaseRecordRepository per FR-006 to FR-010)
- [X] T022 [US1] Implement useDailySupplies composable in src/composables/useDailySupplies.ts (CRUD operations, integrate with useStockCalculation, compute suppliesWithMetrics per FR-005, FR-015, FR-016)
- [X] T023 [P] [US1] Create PurchaseDialog component in src/components/PurchaseDialog.vue (form with purchaseDate, quantity, actualCost fields, pre-fill today's date and quantity=1 per FR-007, validation per FR-008)
- [X] T024 [P] [US1] Create StatusBadge component in src/components/StatusBadge.vue (visual badge for normal/running-low/need-restock/depleted states per FR-021 priority rules)
- [X] T025 [US1] Implement useFormValidation composable in src/composables/useFormValidation.ts (validate purchase form: quantity > 0, actualCost > 0, date warning for future dates per FR-008, FR-024)
- [X] T026 [US1] Integrate PurchaseDialog with usePurchaseRecords in src/components/PurchaseDialog.vue (save purchase, update metrics, display success/error messages)
- [X] T027 [US1] Create main view in src/views/DailySuppliesView.vue (display sample daily supply item with purchase button, test end-to-end purchase flow with metric calculation)

**Checkpoint**: At this point, User Story 1 should be fully functional - users can record purchases and see auto-calculated stock status

---

## Phase 4: User Story 2 - 檢視清單與補貨提醒 (Priority: P2)

**Goal**: 使用者可在清單中快速檢視所有日用品的庫存狀態，系統以視覺標示提醒即將用完或需要補充的物品

**Independent Test**: 開啟清單頁面，看到所有日用品的「剩餘可用天數」與「狀態標籤」（正常／即將用完／需要補充），可依分類篩選，點擊購買

### Implementation for User Story 2

- [X] T028 [P] [US2] Implement useStatusBadge composable in src/composables/useStatusBadge.ts (return badge color, text, icon based on StockStatus per FR-021)
- [X] T029 [P] [US2] Create CategoryFilter component in src/components/CategoryFilter.vue (dropdown for all categories, emit selected categoryId per FR-018, FR-019)
- [X] T030 [US2] Extend useDailySupplies composable in src/composables/useDailySupplies.ts (add filters state, filteredSupplies computed property, setFilters method per FR-019)
- [X] T031 [US2] Create DailySupplyList component in src/components/DailySupplyList.vue (table with columns: name, category, remainingDays, remainingPercentage, lastPurchaseDate, status badge, purchase button per FR-017, FR-020)
- [X] T032 [US2] Integrate StatusBadge into DailySupplyList rows in src/components/DailySupplyList.vue (show correct badge per status priority rules, display negative days with warning icon and gray subtext per Edge Case)
- [X] T033 [US2] Integrate CategoryFilter into DailySuppliesView in src/views/DailySuppliesView.vue (connect filter to useDailySupplies, display filteredSupplies in DailySupplyList)
- [X] T034 [US2] Add restock alert summary in src/components/DailySupplyList.vue (display count of items with need-restock or depleted status at top per FR-022)
- [X] T035 [US2] Integrate PurchaseDialog trigger from DailySupplyList rows in src/components/DailySupplyList.vue (click purchase button opens dialog with pre-filled dailySupplyId per FR-020)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - full list view with filtering and visual status alerts

---

## Phase 5: User Story 3 - 新增與編輯日用品資料 (Priority: P3)

**Goal**: 使用者可新增日用品基本資料（名稱、分類、使用天數、預算等），或編輯現有物品的資訊

**Independent Test**: 點擊「新增日用品」，填寫必填欄位（品項名稱、分類、使用天數、預算），儲存後在清單中看到新物品。編輯時可修改資料並更新。

### Implementation for User Story 3

- [X] T036 [P] [US3] Create DailySupplyForm component in src/components/DailySupplyForm.vue (form fields: name, categoryId dropdown, isConsumable checkbox, budget, usageDays, brand, spec, notes per FR-001)
- [X] T037 [US3] Implement form validation in DailySupplyForm in src/components/DailySupplyForm.vue (validate: name required, categoryId > 0, budget > 0, usageDays > 0 and integer per FR-023, FR-024, FR-025, FR-026)
- [X] T038 [US3] Integrate DailySupplyForm with useDailySupplies for create operation in src/components/DailySupplyForm.vue (call create method, calculate dailyBudget automatically per FR-005, reset form on success)
- [X] T039 [US3] Add create mode to DailySupplyForm in src/views/DailySuppliesView.vue (show form in dialog/modal, trigger from "新增日用品" button)
- [X] T040 [US3] Add edit mode to DailySupplyForm in src/components/DailySupplyForm.vue (pre-fill form with existing data, call update method from useDailySupplies per FR-002)
- [X] T041 [US3] Add edit trigger in DailySupplyList rows in src/components/DailySupplyList.vue (edit button opens DailySupplyForm in edit mode)
- [X] T042 [US3] Implement delete confirmation in DailySupplyList in src/components/DailySupplyList.vue (confirm dialog before calling delete method from useDailySupplies per FR-003)
- [X] T043 [US3] Add category management in DailySupplyForm in src/components/DailySupplyForm.vue (integrate with useCategories composable, allow adding custom category per FR-004)
- [X] T044 [US3] Implement useCategories composable in src/composables/useCategories.ts (CRUD operations for categories, integration with CategoryRepository)

**Checkpoint**: All user stories should now be independently functional - full CRUD for daily supplies with purchase tracking and list management

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Edge case handling, validation improvements, and user experience enhancements

- [X] T045 [P] Implement negative days display logic in StatusBadge component in src/components/StatusBadge.vue (show "已用完 ⚠️" in red bold, display negative value with gray subtext "(超出 X 天)" per Edge Case)
- [X] T046 [P] Add empty state handling in DailySupplyList component in src/components/DailySupplyList.vue (show "目前無物品，請點擊『新增日用品』開始使用" when list empty per Edge Case)
- [X] T047 [P] Add category filter no-results handling in DailySupplyList component in src/components/DailySupplyList.vue (show "此分類目前無物品" when filter returns empty per Edge Case)
- [X] T048 [P] Add future date validation warning in PurchaseDialog component in src/components/PurchaseDialog.vue (show yellow prompt "您填寫的是未來日期(YYYY-MM-DD),請確認" but allow save per Edge Case, FR-008)
- [X] T049 Implement multi-purchase accumulation logic verification in useStockCalculation in src/composables/useStockCalculation.ts (ensure parallel consumption model: totalDays = Σ(usageDays × quantity), consumedDays = today - earliest purchase, remainingDays = total - consumed per Edge Case, FR-016)
- [X] T050 [P] Add recalculation on historical purchase edit/delete in usePurchaseRecords in src/composables/usePurchaseRecords.ts (trigger metric recalculation for affected DailySupply per Edge Case)
- [X] T051 [P] Implement status priority conflict resolution in useStockCalculation in src/composables/useStockCalculation.ts (ensure priority-based determination: depleted > need-restock > running-low > normal, only show highest priority per Edge Case, FR-021)
- [X] T052 [P] Add depleted items alert banner in src/views/DailySuppliesView.vue (display "有 X 項物品已超出預期使用天數" at top when items have remainingDays < 0 per Edge Case)
- [X] T053 [P] Verify real-time updates in useDailySupplies in src/composables/useDailySupplies.ts (ensure metrics recalculate on every page load/operation without manual refresh per FR-015)
- [X] T054 [P] Add input sanitization in validation utilities in src/utils/validation.ts (prevent XSS, trim whitespace, handle edge cases for all form inputs)
- [X] T055 [P] Implement performance optimization for batch metric calculation in useStockCalculation in src/composables/useStockCalculation.ts (ensure <1s for page load per SC-002, <500ms for filtering per SC-008)
- [ ] T056 Verify all Success Criteria implementation (SC-001 to SC-008): 30s purchase flow, 1s page load, 5s alert identification, <1 day calculation accuracy, 0% manual consumption input, first-time user success, multi-purchase accuracy, 500ms filtering
- [ ] T057 Run quickstart.md validation scenarios (test setup, CRUD operations, filtering, stock calculation, validation examples)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion (T001-T011) - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion (T012-T019)
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all user stories being complete (T020-T044)

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
  - Requires: Types (T001-T009), Repositories (T012-T014), useStockCalculation (T017), Stores (T018-T019)
  - Delivers: Core purchase tracking with auto-consumption calculation
  
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Integrates with US1 but independently testable
  - Requires: All foundational tasks (T012-T019)
  - Integrates: Uses DailySupplyWithMetrics from US1 (T020), useDailySupplies from US1 (T022), StatusBadge from US1 (T024)
  - Delivers: List view with filtering and visual alerts
  
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Integrates with US1/US2 but independently testable
  - Requires: All foundational tasks (T012-T019)
  - Integrates: Uses useDailySupplies from US1 (T022), triggers from DailySupplyList in US2 (T031)
  - Delivers: Full CRUD for daily supplies

### Within Each User Story

**User Story 1 (P1)**:
1. T020 (extend types) can run immediately after Phase 2
2. T021, T022 (composables) depend on T020
3. T023, T024, T025 (components) marked [P] can run in parallel after T020
4. T026 (integration) depends on T021, T023, T025
5. T027 (view) depends on all previous US1 tasks

**User Story 2 (P2)**:
1. T028, T029 (components) marked [P] can run in parallel after Phase 2
2. T030 (extend composable) can run after Phase 2 (extends T022 from US1)
3. T031 (DailySupplyList) depends on T028, T029
4. T032-T035 (integrations) run sequentially after T031

**User Story 3 (P3)**:
1. T036 (form component) can run after Phase 2
2. T037-T038 (validation and integration) run sequentially after T036
3. T039-T042 (create/edit/delete modes) run after T038
4. T043-T044 (category management) marked independent, can run in parallel

### Parallel Opportunities

- **Phase 1 (Setup)**: T002-T009 (all type definitions) can run in parallel
- **Phase 2 (Foundational)**: T012-T014 (repositories), T015-T016 (utilities) can run in parallel
- **User Story 1**: T023, T024, T025 (components) can run in parallel
- **User Story 2**: T028, T029 (components) can run in parallel
- **Polish Phase**: T045-T048 (UI polish), T049-T055 (logic improvements) can run in parallel

---

## Parallel Example: User Story 1

```bash
# After Phase 2 complete, launch these together:
Task: "Extend DailySupply type with DailySupplyWithMetrics (T020)"
# Wait for T020, then launch in parallel:
Task: "Create PurchaseDialog component (T023)"
Task: "Create StatusBadge component (T024)"
Task: "Implement useFormValidation composable (T025)"

# Meanwhile, also after T020:
Task: "Implement usePurchaseRecords composable (T021)"
Task: "Implement useDailySupplies composable (T022)"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T011) - ~13 types and schema files
2. Complete Phase 2: Foundational (T012-T019) - ~8 core infrastructure files
3. Complete Phase 3: User Story 1 (T020-T027) - ~8 files for purchase tracking
4. **STOP and VALIDATE**: Test purchase flow end-to-end
   - Add daily supply manually
   - Record purchase with date, quantity, actual cost
   - Verify metrics calculate correctly (remaining days, status)
   - Verify status updates automatically next day
5. Deploy/demo if ready (~29 files total)

### Incremental Delivery

1. **Foundation** (T001-T019): Complete Setup + Foundational → ~21 files → Foundation ready
2. **MVP** (T020-T027): Add User Story 1 → ~8 files → Test independently → Deploy/Demo (purchase tracking works!)
3. **Enhancement 1** (T028-T035): Add User Story 2 → ~8 files → Test independently → Deploy/Demo (list view with alerts works!)
4. **Enhancement 2** (T036-T044): Add User Story 3 → ~9 files → Test independently → Deploy/Demo (full CRUD works!)
5. **Polish** (T045-T057): Edge cases + validation → ~13 improvements → Final validation → Production ready

Each phase adds value without breaking previous functionality.

### Parallel Team Strategy

With multiple developers:

1. **Week 1**: Team completes Setup + Foundational together (T001-T019)
2. **Week 2**: Once Foundational is done:
   - Developer A: User Story 1 (T020-T027) - Core purchase tracking
   - Developer B: User Story 2 (T028-T035) - List view
   - Developer C: User Story 3 (T036-T044) - CRUD operations
3. **Week 3**: Team completes Polish together (T045-T057)
4. Stories complete and integrate independently, minimal merge conflicts

---

## Task Summary

- **Total Tasks**: 57
- **Phase 1 (Setup)**: 11 tasks (T001-T011)
- **Phase 2 (Foundational)**: 8 tasks (T012-T019) - BLOCKING
- **Phase 3 (User Story 1 - P1)**: 8 tasks (T020-T027) - MVP
- **Phase 4 (User Story 2 - P2)**: 8 tasks (T028-T035)
- **Phase 5 (User Story 3 - P3)**: 9 tasks (T036-T044)
- **Phase 6 (Polish)**: 13 tasks (T045-T057)

**Parallel Tasks**: 21 tasks marked [P] can run in parallel within their phase

**Independent Test Criteria**:
- **US1**: Purchase → Auto-calculate metrics → Status updates daily
- **US2**: Filter by category → Visual status badges → Click purchase button
- **US3**: Create item → Edit item → Delete item with confirmation

**Suggested MVP Scope**: Phase 1 + Phase 2 + Phase 3 (User Story 1) = 27 tasks

---

## Notes

- [P] tasks = different files, no dependencies within phase
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- No tests included per feature specification (focus on rapid implementation)
- All file paths use src/ prefix (frontend-only Vue 3 project structure)
- IndexedDB schema v3 with 3 tables (dailySupplies, purchaseRecords, categories)
- 13 TypeScript type definitions ensure type safety (no `any` usage)
- Parallel consumption model for multi-purchase accumulation
- Priority-based status determination (4 levels)
- Stop at any checkpoint to validate story independently before proceeding
