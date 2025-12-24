<template>
  <div class="max-w-4xl mx-auto p-5">
    <header class="mb-8 pb-5 border-b-2 border-gray-200">
      <h1 class="m-0 text-3xl font-bold text-gray-800">新增日用品</h1>
    </header>
    
    <DailySupplyForm
      mode="create"
      @submit="handleSubmit"
      @cancel="handleCancel"
    />
    
    <div v-if="error" class="bg-red-600 text-white px-5 py-3 rounded mt-5">
      {{ error }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useDailySupplies } from '@/composables/useDailySupplies';
import DailySupplyForm from '@/components/DailySupplyForm.vue';
import type { CreateDailySupplyInput } from '@/types';

const router = useRouter();
const { createSupply } = useDailySupplies();

const error = ref<string | null>(null);

async function handleSubmit(data: CreateDailySupplyInput | Partial<CreateDailySupplyInput>) {
  try {
    error.value = null;
    await createSupply(data as CreateDailySupplyInput);
    
    // 新增成功，返回首頁
    router.push('/');
  } catch (e) {
    error.value = e instanceof Error ? e.message : '新增失敗';
    console.error('新增物品錯誤:', e);
  }
}

function handleCancel() {
  router.push('/');
}
</script>
