<template>
  <div v-if="isOpen" class="dialog-overlay" @click="handleOverlayClick">
    <div class="dialog-content" @click.stop>
      <div class="dialog-header">
        <h2 class="dialog-title">記錄購買</h2>
        <button class="close-button" @click="closeDialog">✕</button>
      </div>

      <form @submit.prevent="handleSubmit" class="dialog-body">
        <!-- 購買日期 -->
        <div class="form-group">
          <label for="purchaseDate" class="form-label">購買日期 *</label>
          <input
            id="purchaseDate"
            v-model="formData.purchaseDateString"
            type="date"
            class="form-input"
            :class="{ 'input-error': errors.purchaseDate }"
            required
          />
          <p v-if="warnings.purchaseDate" class="warning-text">
            {{ warnings.purchaseDate }}
          </p>
          <p v-if="errors.purchaseDate" class="error-text">
            {{ errors.purchaseDate }}
          </p>
        </div>

        <!-- 購買數量 -->
        <div class="form-group">
          <label for="quantity" class="form-label">購買數量 *</label>
          <input
            id="quantity"
            v-model.number="formData.quantity"
            type="number"
            min="1"
            step="1"
            class="form-input"
            :class="{ 'input-error': errors.quantity }"
            required
          />
          <p v-if="errors.quantity" class="error-text">
            {{ errors.quantity }}
          </p>
        </div>

        <!-- 實際成本 -->
        <div class="form-group">
          <label for="actualCost" class="form-label">實際成本 (元) *</label>
          <input
            id="actualCost"
            v-model.number="formData.actualCost"
            type="number"
            min="0"
            step="0.01"
            class="form-input"
            :class="{ 'input-error': errors.actualCost }"
            required
          />
          <p v-if="errors.actualCost" class="error-text">
            {{ errors.actualCost }}
          </p>
        </div>

        <!-- 錯誤訊息 -->
        <div v-if="error" class="error-message">
          {{ error }}
        </div>

        <!-- 成功訊息 -->
        <div v-if="successMessage" class="success-message">
          {{ successMessage }}
        </div>

        <!-- 按鈕 -->
        <div class="dialog-footer">
          <button
            type="button"
            class="btn btn-secondary"
            @click="closeDialog"
            :disabled="loading"
          >
            取消
          </button>
          <button
            type="submit"
            class="btn btn-primary"
            :disabled="loading"
          >
            {{ loading ? '儲存中...' : '儲存' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { CreatePurchaseRecordInput } from '@/types/forms/purchaseRecordForm';
import { usePurchaseRecords } from '@/composables/usePurchaseRecords';
import { useFormValidation } from '@/composables/useFormValidation';
import { formatDate, parseDate } from '@/utils/dateCalculation';

interface Props {
  isOpen: boolean;
  dailySupplyId: number;
  defaultBudget?: number;
}

interface Emits {
  (e: 'close'): void;
  (e: 'success'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const { createPurchase, loading, error: repoError } = usePurchaseRecords();
const { validatePurchaseForm, errors, warnings, clearErrors } = useFormValidation();

const formData = ref({
  purchaseDateString: formatDate(new Date()),
  quantity: 1,
  actualCost: props.defaultBudget ?? 0
});

const error = ref<string | null>(null);
const successMessage = ref<string | null>(null);

// 監聽 props 變化，重置表單
watch(() => props.isOpen, (newVal) => {
  if (newVal) {
    resetForm();
  }
});

function resetForm() {
  formData.value = {
    purchaseDateString: formatDate(new Date()),
    quantity: 1,
    actualCost: props.defaultBudget ?? 0
  };
  clearErrors();
  error.value = null;
  successMessage.value = null;
}

function closeDialog() {
  emit('close');
}

function handleOverlayClick() {
  if (!loading.value) {
    closeDialog();
  }
}

async function handleSubmit() {
  error.value = null;
  successMessage.value = null;

  // 準備表單資料
  const purchaseDate = parseDate(formData.value.purchaseDateString);
  const input: CreatePurchaseRecordInput = {
    dailySupplyId: props.dailySupplyId,
    purchaseDate,
    quantity: formData.value.quantity,
    actualCost: formData.value.actualCost
  };

  // 驗證表單
  const isValid = validatePurchaseForm(input);
  if (!isValid) {
    error.value = '請修正表單錯誤後再試';
    return;
  }

  // 儲存購買記錄
  const result = await createPurchase(input);

  if (result) {
    successMessage.value = '購買記錄已儲存';
    setTimeout(() => {
      emit('success');
      emit('close');
    }, 1000);
  } else {
    error.value = repoError.value ?? '儲存失敗，請稍後再試';
  }
}
</script>

<style scoped>
.dialog-overlay {
  @apply fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50;
}

.dialog-content {
  @apply bg-white rounded-lg shadow-xl max-w-md w-full mx-4;
}

.dialog-header {
  @apply flex items-center justify-between p-4 border-b;
}

.dialog-title {
  @apply text-xl font-semibold;
}

.close-button {
  @apply text-gray-400 hover:text-gray-600 text-2xl leading-none;
}

.dialog-body {
  @apply p-4 space-y-4;
}

.form-group {
  @apply space-y-1;
}

.form-label {
  @apply block text-sm font-medium text-gray-700;
}

.form-input {
  @apply w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500;
}

.input-error {
  @apply border-red-500;
}

.error-text {
  @apply text-sm text-red-600;
}

.warning-text {
  @apply text-sm text-yellow-600 bg-yellow-50 p-2 rounded;
}

.error-message {
  @apply p-3 bg-red-50 text-red-700 rounded;
}

.success-message {
  @apply p-3 bg-green-50 text-green-700 rounded;
}

.dialog-footer {
  @apply flex gap-2 justify-end pt-4;
}

.btn {
  @apply px-4 py-2 rounded font-medium transition-colors;
}

.btn-secondary {
  @apply bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:opacity-50;
}

.btn-primary {
  @apply bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50;
}
</style>
