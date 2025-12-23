# Implementation Plan: Tailwind CSS 樣式重構與表格式清單

**Branch**: `002-tailwind-table-redesign` | **Date**: 2025-12-23 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/002-tailwind-table-redesign/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

此功能將現有的日用品管理應用（daily-supplies-app）從內嵌 CSS 樣式重構為 Tailwind CSS utility-first 方法，並將物品清單的卡片式佈局改為表格式顯示，以提升資料密度與視覺一致性。技術方法包括：(1) 安裝 Tailwind CSS v3.x 及 PostCSS 工具鏈，(2) 移除所有 `.vue` 檔案中的 `<style scoped>` 區塊，(3) 將 DailySupplyList 元件的 grid 佈局改為 `<table>` 結構並使用 Tailwind classes，(4) 重構所有表單與對話框元件使用 Tailwind 樣式系統。

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode)  
**Primary Dependencies**: Vue 3.3+, Vite 5.x, Pinia 2.x, Dexie.js 3.x, Tailwind CSS 3.x (new), PostCSS 8.x (new), Autoprefixer 10.x (new)  
**Storage**: IndexedDB (via Dexie.js) - 不受此功能影響  
**Testing**: Vitest (現有)，手動驗收測試（樣式視覺驗證）  
**Target Platform**: 現代瀏覽器（Chrome/Firefox/Safari/Edge 最新兩個版本）  
**Project Type**: 前端單一專案（Vue 3 SPA）  
**Performance Goals**: 開發伺服器啟動時間不增加超過 1 秒，Tailwind JIT 編譯時間 < 100ms  
**Constraints**: 生產建置檔案大小不增加超過 50KB（Tailwind PurgeCSS 優化），視覺效果必須與原設計一致  
**Scale/Scope**: 4 個主要元件（DailySupplyList, DailySupplyForm, CategoryFilter, StockAdjustment），約 800 行現有 scoped CSS 需重構

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Initial Check (Before Phase 0)

- [x] **Principle I: 前端單一架構** - ✅ 此功能僅涉及前端樣式重構（Tailwind CSS 安裝與元件樣式修改），無任何後端程式碼或 API 呼叫
- [x] **Principle II: TypeScript 強型別** - ✅ 不涉及資料模型變更，現有型別定義（`DailySupply`, `Category`）維持不變，所有元件保持 TypeScript strict mode
- [x] **Principle III: IndexedDB 資料持久化** - ✅ 此功能為純 UI 重構，不影響現有 IndexedDB schema 或資料存取層（Dexie.js repositories）
- [x] **Principle IV: 中文規格文件** - ✅ spec.md 與 plan.md 均使用中文撰寫

**初始評估**: ✅ 所有憲章原則符合，無違反項目。

### Post-Design Check (After Phase 1)

- [x] **Principle I: 前端單一架構** - ✅ CONFIRMED - research.md, data-model.md, contracts/, quickstart.md 均確認僅涉及前端技術（Tailwind CSS + PostCSS），無後端依賴
- [x] **Principle II: TypeScript 強型別** - ✅ CONFIRMED - contracts/component-props.md 明確定義所有元件 props 與 emits 的 TypeScript interfaces，保持 strict mode 相容性
- [x] **Principle III: IndexedDB 資料持久化** - ✅ CONFIRMED - data-model.md 第一段明確聲明「無資料模型變更」，`DailySupply` 與 `Category` interfaces 保持不變
- [x] **Principle IV: 中文規格文件** - ✅ CONFIRMED - 所有規劃文件（research.md, data-model.md, contracts/, quickstart.md）均使用中文撰寫

**後設計評估**: ✅ 所有憲章原則通過二次驗證，無新增違反項目。設計階段產出的文件與契約均符合專案憲章要求。

## Project Structure

### Documentation (this feature)

```text
specs/002-tailwind-table-redesign/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (Tailwind best practices, table design patterns)
├── data-model.md        # Phase 1 output (UI component structure, no DB changes)
├── quickstart.md        # Phase 1 output (Tailwind setup guide for developers)
├── contracts/           # Phase 1 output (Component prop interfaces, style contracts)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
daily-supplies-app/
├── src/
│   ├── components/      # Vue 元件 (重構目標：移除所有 <style scoped>)
│   │   ├── DailySupplyList.vue        # 重構：卡片 → 表格，使用 Tailwind table classes
│   │   ├── DailySupplyForm.vue        # 重構：移除 359 行 scoped CSS，使用 Tailwind form utilities
│   │   ├── CategoryFilter.vue         # 重構：使用 Tailwind select styles
│   │   └── StockAdjustment.vue        # 重構：使用 Tailwind modal utilities
│   ├── composables/     # 可重用邏輯 (不受影響)
│   ├── stores/          # Pinia stores (不受影響)
│   ├── types/           # TypeScript 型別定義 (不受影響)
│   ├── utils/           # 工具函式 (不受影響)
│   ├── db/              # IndexedDB 存取層 (不受影響)
│   ├── views/           # 路由頁面 (可能需微調佈局)
│   │   ├── HomeView.vue               # 重構：使用 Tailwind layout utilities
│   │   ├── AddSupplyView.vue          # 重構：移除 scoped styles
│   │   └── EditSupplyView.vue         # 重構：移除 scoped styles
│   ├── router/          # Vue Router 配置 (不受影響)
│   ├── assets/          # 靜態資源
│   │   └── main.css                   # 新增：Tailwind directives (@tailwind base/components/utilities)
│   ├── App.vue                        # 重構：移除 scoped styles
│   └── main.ts                        # 修改：import './assets/main.css'
├── tailwind.config.js   # 新增：Tailwind 配置 (content paths, theme)
├── postcss.config.js    # 新增：PostCSS 配置 (tailwindcss, autoprefixer plugins)
├── package.json         # 修改：新增 tailwindcss, postcss, autoprefixer 依賴
└── vite.config.ts       # 檢查：確保 PostCSS 插件已啟用 (Vite 預設支援)

tests/
├── unit/                # 單元測試 (不受影響，僅測試邏輯)
└── integration/         # 整合測試 (可能需調整 CSS selector)
```

**Structure Decision**: 此功能採用「前端單一專案」結構（符合憲章原則 I），所有變更集中於 `daily-supplies-app/` 目錄內的 Vue 元件與配置檔。主要修改點為：(1) 根目錄新增 Tailwind/PostCSS 配置檔，(2) `src/components/` 內 4 個元件移除 scoped CSS 並重構為 Tailwind classes，(3) `src/assets/main.css` 新增 Tailwind directives。不涉及 `db/`, `stores/`, `types/` 等資料層目錄。

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

N/A - 無憲章違反項目。


## Planning Summary

### Phase 0: Research (Completed )

**Output**: [research.md](research.md)

**Key Findings**:
1. **Tailwind Integration**: PostCSS ��k + Vite ��ͤ䴩�AJIT �������ѧֳt�sĶ�]< 100ms�^
2. **Migration Strategy**: ���i�����c�A�u���� P1 (��¦�]�I)  P2 (�֤߲M��)  P3 (�����ܮ�)
3. **Table Design**: ��� <table> + Tailwind utilities�A�䴩�T�����]hidden md:table-cell�^
4. **Performance**: JIT + PurgeCSS �w���Ͳ��ɮ׼W�q < 50KB
5. **Form/Modal Patterns**: Utility classes ��@�A����˦��ϥ� computed properties
6. **Edge Cases**: �Ū��A�B�W����r truncate�Boverflow-x-auto �����u��

**Resolved Clarifications**: �Ҧ� Technical Context �����޳N�M���I�w�ѨM�A�L [NEEDS CLARIFICATION] ���ءC

---

### Phase 1: Design (Completed )

**Outputs**:
- [data-model.md](data-model.md) - UI ���󵲺c�P�˦��t�ά[�c
- [contracts/component-props.md](contracts/component-props.md) - ���� props �����P�˦�����
- [quickstart.md](quickstart.md) - �}�o�ֳ̧t�W����n�]15 �����]�w�^

**Key Deliverables**:
1. **Component Visual Structures**: 4 �Ӥ��󪺪���B����B��ܮص�ı���c�w�q
2. **Style Architecture**: Tailwind �t�m�ɡB��m�t�ΡB���Z�W�d�Btypography scale
3. **Responsive Strategy**: 3 ���_�I�]mobile < 640px, tablet  640px, desktop  768px�^
4. **Props Compatibility**: �Ҧ����� TypeScript interfaces �O�����ܡA�T�O�P�{�� composables/stores �ۮe
5. **Developer Guide**: 7 �B�J�ֳt�]�w�y�{�A�]�t�����ޥ��P�`�����D FAQ

**Design Validation**:
-  �L��Ƽҫ��ܧ�]DailySupply, Category interfaces �������ܡ^
-  �L IndexedDB schema �ܧ�
-  �Ҧ����� props/emits �O�� TypeScript strict mode �ۮe
-  ��ı�@�P�ʳz�L�Τ@�� Tailwind classes �P��m�t�νT�O

---

### Phase 2: Planning Complete (Current Phase)

**Status**:  Implementation plan ready for /speckit.tasks command

**Planning Artifacts Generated**:
| Document | Purpose | Status |
|----------|---------|--------|
| [plan.md](plan.md) | Implementation plan (this file) |  Complete |
| [research.md](research.md) | Technical research findings |  Complete |
| [data-model.md](data-model.md) | UI component structure |  Complete |
| [contracts/component-props.md](contracts/component-props.md) | Component interfaces & style contract |  Complete |
| [quickstart.md](quickstart.md) | Developer setup guide |  Complete |

**Constitution Compliance**:
-  Principle I (�e�ݳ�@�[�c): Confirmed - �ȫe�ݧ޳N�A�L��ݨ̿�
-  Principle II (TypeScript �j���O): Confirmed - �Ҧ� interfaces ���T�w�q�Astrict mode �ۮe
-  Principle III (IndexedDB ��ƫ��[��): Confirmed - �L��Ƽh�ܧ�
-  Principle IV (����W����): Confirmed - �Ҧ����ϥΤ��弶�g

**Ready for Implementation**:
-  All technical unknowns resolved
-  Design contracts established
-  Developer setup guide available
-  Constitution gates passed (2x validation)
-  Agent context updated (GitHub Copilot)

**Next Command**: /speckit.tasks - Generate detailed task breakdown (NOT part of /speckit.plan)

---

### Implementation Readiness Checklist

- [x] Feature specification validated ([spec.md](spec.md))
- [x] Technical research completed (no NEEDS CLARIFICATION)
- [x] UI component structures defined
- [x] Component prop interfaces documented
- [x] Responsive design strategy established
- [x] Performance targets defined (<50KB, <1s startup)
- [x] Migration patterns documented (scoped CSS  Tailwind)
- [x] Edge cases identified and resolved
- [x] Constitution compliance verified (2 phases)
- [x] Agent context updated
- [x] Developer quick start guide available

**Estimated Implementation Effort**: 5-7 hours (single developer)
- P1 (Tailwind setup): 15 minutes
- P2 (Table redesign): 2-3 hours
- P3 (Form/modal refactor): 3-4 hours

**Feature Branch**:  02-tailwind-table-redesign  
**Blocking Dependencies**: None (all dependencies available in npm registry)

---

## Command Completion Report

**Command**: /speckit.plan  
**Feature**: 002-tailwind-table-redesign  
**Branch**:  02-tailwind-table-redesign  
**Status**:  **COMPLETED**

**Generated Artifacts**:
1.  specs/002-tailwind-table-redesign/plan.md (this file)
2.  specs/002-tailwind-table-redesign/research.md
3.  specs/002-tailwind-table-redesign/data-model.md
4.  specs/002-tailwind-table-redesign/contracts/component-props.md
5.  specs/002-tailwind-table-redesign/quickstart.md
6.  .github/agents/copilot-instructions.md (updated)

**Summary**:
- Phase 0 (Research): 7 technical decisions documented, all clarifications resolved
- Phase 1 (Design): 4 component structures defined, props compatibility ensured
- Constitution Check: All 4 principles passed (2x validation)
- Implementation ready: Developer can proceed with /speckit.tasks command

**No blocking issues. Ready for task breakdown phase.**
