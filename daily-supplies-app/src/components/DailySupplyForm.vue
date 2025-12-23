<template>
  <form @submit.prevent="handleSubmit" class="max-w-5xl mx-auto p-5">
    <h2 class="mb-6 text-2xl font-semibold text-gray-800">
      {{ mode === 'create' ? '新增日用品' : '編輯日用品' }}
    </h2>
    
    <!-- Grid 佈局：手機單欄，平板兩欄，桌面三欄 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      <!-- 名稱 (必填) -->
      <div>
        <label for="name" class="block mb-1 font-medium text-gray-600">
          名稱 <span class="text-red-600">*</span>
        </label>
        <input 
          id="name" 
          v-model="formData.name" 
          type="text" 
          placeholder="例如：牙膏"
          @blur="validateName"
          class="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          :class="{ 'border-red-600': errors.name }"
        />
        <p v-if="errors.name" class="mt-1 text-xs text-red-600">{{ errors.name }}</p>
        <p v-if="duplicateWarning" class="mt-1 text-xs text-amber-600">{{ duplicateWarning }}</p>
      </div>

      <!-- 類別 (必填) -->
      <div>
        <label for="categoryId" class="block mb-1 font-medium text-gray-600">
          類別 <span class="text-red-600">*</span>
        </label>
        <select 
          id="categoryId" 
          v-model.number="formData.categoryId"
          class="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          :class="{ 'border-red-600': errors.categoryId }"
        >
          <option :value="undefined">請選擇類別</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">
            {{ cat.name }}
          </option>
        </select>
        <p v-if="errors.categoryId" class="mt-1 text-xs text-red-600">{{ errors.categoryId }}</p>
      </div>

      <!-- 是否為消耗品 (必填) -->
      <div>
        <label class="block mb-1 font-medium text-gray-600">
          是否為消耗品 <span class="text-red-600">*</span>
        </label>
        <div class="flex gap-5 h-[38px] items-center">
          <label class="flex items-center gap-1.5 font-normal cursor-pointer">
            <input type="radio" v-model="formData.isConsumable" :value="true" class="cursor-pointer" />
            是
          </label>
          <label class="flex items-center gap-1.5 font-normal cursor-pointer">
            <input type="radio" v-model="formData.isConsumable" :value="false" class="cursor-pointer" />
            否
          </label>
        </div>
      </div>
    </div>

    <!-- Grid 佈局：庫存、預算、購買日期 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      <!-- 庫存 (選填) -->
      <div>
        <label for="currentStock" class="block mb-1 font-medium text-gray-600">庫存</label>
        <input 
          id="currentStock" 
          v-model.number="formData.currentStock" 
          type="number" 
          min="0"
          placeholder="預設為 0"
          class="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          :class="{ 'border-red-600': errors.currentStock }"
        />
        <p v-if="errors.currentStock" class="mt-1 text-xs text-red-600">{{ errors.currentStock }}</p>
      </div>

      <!-- 預算 (選填) -->
      <div>
        <label for="budget" class="block mb-1 font-medium text-gray-600">預算</label>
        <input 
          id="budget" 
          v-model.number="formData.budget" 
          type="number" 
          min="0"
          step="0.01"
          placeholder="例如：100.50"
          class="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          :class="{ 'border-red-600': errors.budget }"
        />
        <p v-if="errors.budget" class="mt-1 text-xs text-red-600">{{ errors.budget }}</p>
      </div>

      <!-- 購買日期 (選填) -->
      <div>
        <label for="purchaseDate" class="block mb-1 font-medium text-gray-600">購買日期</label>
        <input 
          id="purchaseDate" 
          v-model="formData.purchaseDate" 
          type="date"
          class="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          :class="{ 'border-red-600': errors.purchaseDate }"
        />
        <p v-if="errors.purchaseDate" class="mt-1 text-xs text-red-600">{{ errors.purchaseDate }}</p>
      </div>
    </div>

    <!-- Grid 佈局：品牌、規格 (兩欄) -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <!-- 品牌 (選填) -->
      <div>
        <label for="brand" class="block mb-1 font-medium text-gray-600">品牌</label>
        <input 
          id="brand" 
          v-model="formData.brand" 
          type="text" 
          placeholder="例如：高露潔"
          class="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          :class="{ 'border-red-600': errors.brand }"
        />
        <p v-if="errors.brand" class="mt-1 text-xs text-red-600">{{ errors.brand }}</p>
      </div>

      <!-- 規格 (選填) -->
      <div>
        <label for="specification" class="block mb-1 font-medium text-gray-600">規格</label>
        <input 
          id="specification" 
          v-model="formData.specification" 
          type="text" 
          placeholder="例如：120g"
          class="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          :class="{ 'border-red-600': errors.specification }"
        />
        <p v-if="errors.specification" class="mt-1 text-xs text-red-600">{{ errors.specification }}</p>
      </div>
    </div>

    <!-- 備註 (全寬) -->
    <div class="mb-6">
      <label for="notes" class="block mb-1 font-medium text-gray-600">備註</label>
      <textarea 
        id="notes" 
        v-model="formData.notes" 
        rows="3"
        placeholder="例如：薄荷口味"
        class="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
        :class="{ 'border-red-600': errors.notes }"
      ></textarea>
      <p v-if="errors.notes" class="mt-1 text-xs text-red-600">{{ errors.notes }}</p>
    </div>

    <!-- 操作按鈕 -->
    <div class="flex gap-3 justify-end mt-6">
      <button 
        type="button" 
        @click="$emit('cancel')" 
        class="px-5 py-2.5 border-0 rounded text-sm cursor-pointer bg-gray-400 text-white hover:bg-gray-500 transition-colors"
      >
        取消
      </button>
      <button 
        type="submit" 
        :disabled="!isValid" 
        class="px-5 py-2.5 border-0 rounded text-sm cursor-pointer bg-blue-500 text-white hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        {{ mode === 'create' ? '新增' : '儲存' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { useCategoryStore } from '@/stores/categoryStore';
import { useDailySupplies } from '@/composables/useDailySupplies';
import type { DailySupply, CreateDailySupplyInput } from '@/types';
import { 
  validateDailySupplyName, 
  validateStockQuantity, 
  validateBrand, 
  validateSpecification, 
  validateNotes, 
  validateDate 
} from '@/utils/validation';
import { DEFAULT_STOCK, DEFAULT_REORDER_POINT } from '@/utils/constants';

// Props
interface Props {
  modelValue?: DailySupply;
  mode: 'create' | 'edit';
}

const props = defineProps<Props>();

// Emits
interface Emits {
  (event: 'submit', value: CreateDailySupplyInput): void;
  (event: 'cancel'): void;
  (event: 'validation-change', isValid: boolean): void;
}

const emit = defineEmits<Emits>();

// Composables
const categoryStore = useCategoryStore();
const { checkDuplicateName } = useDailySupplies();

// State
const formData = reactive<CreateDailySupplyInput>({
  name: '',
  categoryId: undefined as unknown as number,
  isConsumable: true,
  currentStock: DEFAULT_STOCK,
  reorderPoint: DEFAULT_REORDER_POINT,
  budget: undefined,
  brand: undefined,
  specification: undefined,
  purchaseDate: undefined,
  notes: undefined
});

const errors = reactive<Record<string, string>>({});
const duplicateWarning = ref('');

// Computed
const categories = computed(() => categoryStore.categories);

const isValid = computed(() => {
  return formData.name.trim().length > 0 
    && formData.categoryId !== undefined 
    && Object.keys(errors).length === 0;
});

// Methods
async function validateName() {
  const result = validateDailySupplyName(formData.name);
  
  if (!result.valid) {
    errors.name = result.error || '';
    duplicateWarning.value = '';
    return;
  }
  
  delete errors.name;
  
  // 檢查同名物品
  const excludeId = props.mode === 'edit' && props.modelValue ? props.modelValue.id : undefined;
  const hasDuplicate = await checkDuplicateName(formData.name, excludeId);
  
  if (hasDuplicate) {
    duplicateWarning.value = '已有同名物品，建議填寫品牌或規格以便區分';
  } else {
    duplicateWarning.value = '';
  }
}

function validateStock() {
  const result = validateStockQuantity(formData.currentStock);
  
  if (!result.valid) {
    errors.currentStock = result.error || '';
  } else {
    delete errors.currentStock;
  }
}

function validateBudget() {
  if (formData.budget !== undefined && formData.budget < 0) {
    errors.budget = '預算不能為負數';
  } else {
    delete errors.budget;
  }
}

function validateBrandField() {
  const result = validateBrand(formData.brand);
  
  if (!result.valid) {
    errors.brand = result.error || '';
  } else {
    delete errors.brand;
  }
}

function validateSpecificationField() {
  const result = validateSpecification(formData.specification);
  
  if (!result.valid) {
    errors.specification = result.error || '';
  } else {
    delete errors.specification;
  }
}

function validateNotesField() {
  const result = validateNotes(formData.notes);
  
  if (!result.valid) {
    errors.notes = result.error || '';
  } else {
    delete errors.notes;
  }
}

function validateDateField() {
  const result = validateDate(formData.purchaseDate);
  
  if (!result.valid) {
    errors.purchaseDate = result.error || '';
  } else {
    delete errors.purchaseDate;
  }
}

async function handleSubmit() {
  // 驗證所有欄位
  await validateName();
  validateStock();
  validateBudget();
  validateBrandField();
  validateSpecificationField();
  validateNotesField();
  validateDateField();
  
  if (!formData.categoryId) {
    errors.categoryId = '請選擇類別';
  } else {
    delete errors.categoryId;
  }
  
  if (!isValid.value) {
    return;
  }
  
  // 準備提交資料
  const submitData = {
    ...formData,
    // 移除空字串的選填欄位
    brand: formData.brand?.trim() || undefined,
    specification: formData.specification?.trim() || undefined,
    purchaseDate: formData.purchaseDate || undefined,
    notes: formData.notes?.trim() || undefined
  };
  
  emit('submit', submitData);
}

// Lifecycle
onMounted(() => {
  // 載入類別
  categoryStore.fetchCategories();
  
  // 編輯模式：填入現有資料
  if (props.mode === 'edit' && props.modelValue) {
    Object.assign(formData, {
      name: props.modelValue.name,
      categoryId: props.modelValue.categoryId,
      isConsumable: props.modelValue.isConsumable,
      currentStock: props.modelValue.currentStock,
      reorderPoint: props.modelValue.reorderPoint,
      budget: props.modelValue.budget,
      brand: props.modelValue.brand,
      specification: props.modelValue.specification,
      purchaseDate: props.modelValue.purchaseDate,
      notes: props.modelValue.notes
    });
  }
});

// Watchers
watch(isValid, (newVal) => {
  emit('validation-change', newVal);
});

watch(() => formData.currentStock, validateStock);
watch(() => formData.budget, validateBudget);
watch(() => formData.brand, validateBrandField);
watch(() => formData.specification, validateSpecificationField);
watch(() => formData.notes, validateNotesField);
watch(() => formData.purchaseDate, validateDateField);
</script>
