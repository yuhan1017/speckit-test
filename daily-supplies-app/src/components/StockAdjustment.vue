<template>
  <div 
    class="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50" 
    @click.self="$emit('close')"
  >
    <div class="bg-white rounded-lg w-[90%] max-w-[500px] shadow-2xl">
      <header class="flex justify-between items-center p-5 border-b border-gray-200">
        <h2 class="text-xl font-semibold text-gray-800 m-0">
          {{ mode === 'use' ? '使用物品' : '補充庫存' }}
        </h2>
        <button 
          @click="$emit('close')" 
          class="bg-transparent border-0 text-4xl text-gray-400 cursor-pointer leading-none p-0 w-8 h-8 hover:text-gray-600 transition-colors"
        >
          &times;
        </button>
      </header>
      
      <div class="p-5">
        <div class="bg-gray-50 p-3 rounded mb-5">
          <p class="my-1.5 text-gray-600">
            <strong>物品名稱:</strong> {{ supply.name }}
          </p>
          <p class="my-1.5 text-gray-600">
            <strong>目前庫存:</strong> {{ supply.currentStock }}
          </p>
          <p class="my-1.5 text-gray-600">
            <strong>補貨點:</strong> {{ supply.reorderPoint }}
          </p>
        </div>
        
        <div class="mb-5">
          <label 
            for="quantity" 
            class="block mb-1.5 font-medium text-gray-600"
          >
            {{ mode === 'use' ? '使用數量' : '補充數量' }}
            <span class="text-red-600">*</span>
          </label>
          <input 
            id="quantity" 
            v-model.number="quantity" 
            type="number" 
            min="1"
            :placeholder="mode === 'use' ? '輸入使用數量' : '輸入補充數量'"
            class="w-full px-3 py-2.5 border border-gray-300 rounded text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :class="{ 'border-red-600': error }"
            @input="validateQuantity"
          />
          <p v-if="error" class="mt-1.5 text-sm text-red-600">{{ error }}</p>
        </div>
        
        <div class="bg-blue-50 p-3 rounded border-l-4 border-blue-500">
          <p class="my-1">
            <strong>調整後庫存:</strong> 
            <span 
              class="font-semibold"
              :class="newStock <= (supply.reorderPoint || 0) ? 'text-red-600' : ''"
            >
              {{ newStock }}
            </span>
          </p>
          <p v-if="supply.reorderPoint && newStock <= supply.reorderPoint" class="text-amber-600 text-sm mt-2">
            ⚠️ 調整後庫存將低於或等於補貨點
          </p>
        </div>
      </div>
      
      <footer class="flex gap-3 justify-end p-5 border-t border-gray-200">
        <button 
          @click="$emit('close')" 
          class="px-5 py-2.5 border-0 rounded text-sm cursor-pointer bg-gray-400 text-white hover:bg-gray-500 transition-colors"
        >
          取消
        </button>
        <button 
          @click="handleSubmit" 
          :disabled="!isValid" 
          class="px-5 py-2.5 border-0 rounded text-sm cursor-pointer bg-blue-500 text-white hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          確認
        </button>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { DailySupply } from '@/types';
import { validateDeduction } from '@/utils/validation';

// Props
interface Props {
  supply: DailySupply;
  mode: 'use' | 'restock';
}

const props = defineProps<Props>();

// Emits
interface Emits {
  (event: 'submit', newStock: number): void;
  (event: 'close'): void;
}

const emit = defineEmits<Emits>();

// State
const quantity = ref<number>(1);
const error = ref<string>('');

// Computed
const newStock = computed(() => {
  const currentStock = props.supply.currentStock || 0;
  if (props.mode === 'use') {
    return currentStock - quantity.value;
  } else {
    return currentStock + quantity.value;
  }
});

const isValid = computed(() => {
  return quantity.value > 0 && !error.value;
});

// Methods
function validateQuantity() {
  error.value = '';
  
  if (!quantity.value || quantity.value <= 0) {
    error.value = '數量必須大於 0';
    return;
  }
  
  // 使用模式：檢查是否超過庫存
  if (props.mode === 'use') {
    const currentStock = props.supply.currentStock || 0;
    const result = validateDeduction(currentStock, quantity.value);
    if (!result.valid) {
      error.value = result.error || '';
    }
  }
}

function handleSubmit() {
  validateQuantity();
  
  if (!isValid.value) {
    return;
  }
  
  emit('submit', newStock.value);
}
</script>
