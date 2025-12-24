<template>
  <div class="daily-supply-form p-6 bg-white rounded-lg shadow-sm">
    <h2 class="text-2xl font-bold mb-6 text-gray-800">
      {{ mode === 'create' ? '新增日用品' : '編輯日用品' }}
    </h2>

    <form @submit.prevent="handleSubmit" class="space-y-6">
      <!-- 基本資訊 -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- 品項名稱 (必填) -->
        <div>
          <label for="name" class="block text-sm font-medium text-gray-700 mb-1">
            品項名稱 <span class="text-red-600">*</span>
          </label>
          <input
            id="name"
            v-model="formData.name"
            type="text"
            placeholder="例如：牙膏"
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :class="{ 'border-red-500': errors.name }"
          />
          <p v-if="errors.name" class="mt-1 text-xs text-red-600">{{ errors.name }}</p>
        </div>

        <!-- 分類 (必填) -->
        <div>
          <label for="categoryId" class="block text-sm font-medium text-gray-700 mb-1">
            分類 <span class="text-red-600">*</span>
          </label>
          <div class="flex gap-2">
            <select
              id="categoryId"
              v-model.number="formData.categoryId"
              class="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              :class="{ 'border-red-500': errors.categoryId }"
            >
              <option :value="undefined">請選擇分類</option>
              <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                {{ cat.name }}
              </option>
            </select>
            <button
              type="button"
              @click="showAddCategoryDialog = true"
              class="px-3 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
              title="新增分類"
            >
              +
            </button>
          </div>
          <p v-if="errors.categoryId" class="mt-1 text-xs text-red-600">{{ errors.categoryId }}</p>
        </div>
      </div>

      <!-- 消耗品與數值 -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- 是否為消耗品 (必填) -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            是否為消耗品 <span class="text-red-600">*</span>
          </label>
          <div class="flex gap-4 items-center h-10">
            <label class="flex items-center gap-1.5 cursor-pointer">
              <input type="radio" v-model="formData.isConsumable" :value="true" class="cursor-pointer" />
              <span>是</span>
            </label>
            <label class="flex items-center gap-1.5 cursor-pointer">
              <input type="radio" v-model="formData.isConsumable" :value="false" class="cursor-pointer" />
              <span>否</span>
            </label>
          </div>
        </div>

        <!-- 預算 (必填) -->
        <div>
          <label for="budget" class="block text-sm font-medium text-gray-700 mb-1">
            預算 <span class="text-red-600">*</span>
          </label>
          <input
            id="budget"
            v-model.number="formData.budget"
            type="number"
            min="0"
            step="0.01"
            placeholder="例如：100"
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :class="{ 'border-red-500': errors.budget }"
          />
          <p v-if="errors.budget" class="mt-1 text-xs text-red-600">{{ errors.budget }}</p>
        </div>

        <!-- 使用天數 (必填) -->
        <div>
          <label for="usageDays" class="block text-sm font-medium text-gray-700 mb-1">
            使用天數 <span class="text-red-600">*</span>
          </label>
          <input
            id="usageDays"
            v-model.number="formData.usageDays"
            type="number"
            min="1"
            step="1"
            placeholder="例如：30"
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :class="{ 'border-red-500': errors.usageDays }"
          />
          <p v-if="errors.usageDays" class="mt-1 text-xs text-red-600">{{ errors.usageDays }}</p>
        </div>
      </div>

      <!-- 品牌與規格 -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- 品牌 (選填) -->
        <div>
          <label for="brand" class="block text-sm font-medium text-gray-700 mb-1">
            品牌
          </label>
          <input
            id="brand"
            v-model="formData.brand"
            type="text"
            placeholder="例如：高露潔"
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <!-- 規格 (選填) -->
        <div>
          <label for="spec" class="block text-sm font-medium text-gray-700 mb-1">
            規格
          </label>
          <input
            id="spec"
            v-model="formData.spec"
            type="text"
            placeholder="例如：120g"
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      <!-- 備註 -->
      <div>
        <label for="notes" class="block text-sm font-medium text-gray-700 mb-1">
          備註
        </label>
        <textarea
          id="notes"
          v-model="formData.notes"
          rows="3"
          placeholder="例如：薄荷口味"
          class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
        ></textarea>
      </div>

      <!-- 計算結果預覽 (僅顯示) -->
      <div v-if="formData.budget > 0 && formData.usageDays > 0" class="p-4 bg-blue-50 rounded-md">
        <p class="text-sm text-gray-700">
          <span class="font-medium">每日預算：</span>
          {{ dailyBudget.toFixed(2) }} 元/天
        </p>
      </div>

      <!-- 按鈕 -->
      <div class="flex gap-3 justify-end">
        <button
          type="button"
          @click="$emit('cancel')"
          class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
        >
          取消
        </button>
        <button
          type="submit"
          :disabled="!isValid || submitting"
          class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {{ mode === 'create' ? '新增' : '儲存' }}
        </button>
      </div>
    </form>

    <!-- 新增分類對話框 -->
    <div v-if="showAddCategoryDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 class="text-xl font-bold mb-4">新增分類</h3>
        <div class="space-y-4">
          <div>
            <label for="newCategoryName" class="block text-sm font-medium text-gray-700 mb-1">
              分類名稱 <span class="text-red-600">*</span>
            </label>
            <input
              id="newCategoryName"
              v-model="newCategoryName"
              type="text"
              placeholder="例如：清潔用品"
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label for="newCategoryDesc" class="block text-sm font-medium text-gray-700 mb-1">
              說明
            </label>
            <input
              id="newCategoryDesc"
              v-model="newCategoryDesc"
              type="text"
              placeholder="例如：家居清潔相關物品"
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div class="flex gap-3 justify-end">
            <button
              type="button"
              @click="cancelAddCategory"
              class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
            >
              取消
            </button>
            <button
              type="button"
              @click="handleAddCategory"
              :disabled="!newCategoryName.trim()"
              class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              新增
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import type { DailySupply } from '@/types';
import type { CreateDailySupplyInput, UpdateDailySupplyInput } from '@/types/forms/dailySupplyForm';
import { useCategoryStore } from '@/stores/categoryStore';
import { useCategories } from '@/composables/useCategories';
import { useDailySupplies } from '@/composables/useDailySupplies';
import { validateNonEmptyString, validatePositiveNumber, validatePositiveInteger } from '@/utils/validation';

// Props
interface Props {
  mode: 'create' | 'edit';
  initialData?: DailySupply;
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'create'
});

// Emits
interface Emits {
  (event: 'submit', data: CreateDailySupplyInput | UpdateDailySupplyInput): void;
  (event: 'cancel'): void;
}

const emit = defineEmits<Emits>();

// Composables
const categoryStore = useCategoryStore();
const { createCategory } = useCategories();
const { createSupply, updateSupply } = useDailySupplies();

// State
const formData = reactive<CreateDailySupplyInput>({
  name: '',
  categoryId: 0,
  isConsumable: true,
  budget: 0,
  usageDays: 0,
  brand: undefined,
  spec: undefined,
  notes: undefined
});

const errors = reactive<Record<string, string>>({});
const submitting = ref(false);

// 新增分類對話框
const showAddCategoryDialog = ref(false);
const newCategoryName = ref('');
const newCategoryDesc = ref('');

// Computed
const categories = computed(() => categoryStore.categories);

const dailyBudget = computed(() => {
  if (formData.budget > 0 && formData.usageDays > 0) {
    return formData.budget / formData.usageDays;
  }
  return 0;
});

const isValid = computed(() => {
  return (
    formData.name.trim().length > 0 &&
    formData.categoryId > 0 &&
    formData.budget > 0 &&
    formData.usageDays > 0 &&
    Number.isInteger(formData.usageDays) &&
    Object.keys(errors).length === 0
  );
});

// Methods - Validation
function validateField(field: keyof CreateDailySupplyInput) {
  switch (field) {
    case 'name':
      if (!validateNonEmptyString(formData.name)) {
        errors.name = '品項名稱不能為空';
      } else if (formData.name.length > 100) {
        errors.name = '品項名稱不能超過100字';
      } else {
        delete errors.name;
      }
      break;
    
    case 'categoryId':
      if (!formData.categoryId || formData.categoryId <= 0) {
        errors.categoryId = '請選擇分類';
      } else {
        delete errors.categoryId;
      }
      break;
    
    case 'budget':
      if (!validatePositiveNumber(formData.budget)) {
        errors.budget = '預算必須大於 0';
      } else {
        delete errors.budget;
      }
      break;
    
    case 'usageDays':
      if (!validatePositiveInteger(formData.usageDays)) {
        errors.usageDays = '使用天數必須為大於 0 的整數';
      } else {
        delete errors.usageDays;
      }
      break;
  }
}

// Methods - Form handling
async function handleSubmit() {
  // Validate all required fields
  validateField('name');
  validateField('categoryId');
  validateField('budget');
  validateField('usageDays');

  if (!isValid.value) {
    return;
  }

  submitting.value = true;

  try {
    const submitData = {
      ...formData,
      brand: formData.brand?.trim() || undefined,
      spec: formData.spec?.trim() || undefined,
      notes: formData.notes?.trim() || undefined
    };

    if (props.mode === 'create') {
      const id = await createSupply(submitData);
      if (id) {
        emit('submit', submitData);
      }
    } else if (props.initialData?.id) {
      const success = await updateSupply(props.initialData.id, submitData);
      if (success) {
        emit('submit', submitData);
      }
    }
  } finally {
    submitting.value = false;
  }
}

// Methods - Category management
async function handleAddCategory() {
  if (!newCategoryName.value.trim()) {
    return;
  }

  const id = await createCategory({
    name: newCategoryName.value.trim(),
    description: newCategoryDesc.value.trim() || undefined,
    isDefault: false
  });

  if (id) {
    // 重新載入分類
    await categoryStore.fetchCategories();
    
    // 自動選擇新增的分類
    formData.categoryId = id;
    
    // 關閉對話框並重置表單
    cancelAddCategory();
  }
}

function cancelAddCategory() {
  showAddCategoryDialog.value = false;
  newCategoryName.value = '';
  newCategoryDesc.value = '';
}

// Lifecycle
onMounted(async () => {
  // 載入分類
  await categoryStore.fetchCategories();

  // 編輯模式：填入現有資料
  if (props.mode === 'edit' && props.initialData) {
    Object.assign(formData, {
      name: props.initialData.name,
      categoryId: props.initialData.categoryId,
      isConsumable: props.initialData.isConsumable,
      budget: props.initialData.budget,
      usageDays: props.initialData.usageDays,
      brand: props.initialData.brand,
      spec: props.initialData.spec,
      notes: props.initialData.notes
    });
  }
});
</script>

<style scoped>
.daily-supply-form {
  max-width: 900px;
  margin: 0 auto;
}
</style>
