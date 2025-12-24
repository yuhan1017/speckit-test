<template>
  <div class="flex items-center gap-3 mb-6 p-4 bg-white rounded-lg shadow-sm">
    <label for="category-select" class="text-sm font-medium text-gray-700 whitespace-nowrap">篩選類別：</label>
    <select 
      id="category-select" 
      :value="selectedCategoryId ?? ''" 
      @change="handleCategoryChange"
      class="flex-1 max-w-xs px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white cursor-pointer hover:border-blue-400 transition-colors"
    >
      <option value="">全部分類</option>
      <option 
        v-for="category in categories" 
        :key="category.id" 
        :value="category.id"
      >
        {{ category.name }}
        <span v-if="category.description"> ({{ category.description }})</span>
      </option>
    </select>
  </div>
</template>

<script setup lang="ts">
import type { Category } from '@/types';

// Props
interface Props {
  categories: Category[];
  selectedCategoryId?: number;
}

const props = defineProps<Props>();

// Emits
interface Emits {
  (event: 'update:selectedCategoryId', value: number | undefined): void;
}

const emit = defineEmits<Emits>();

// Methods
function handleCategoryChange(event: Event) {
  const target = event.target as HTMLSelectElement;
  const value = target.value === 'null' ? undefined : Number(target.value);
  emit('update:selectedCategoryId', value);
}
</script>
