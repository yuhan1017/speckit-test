<template>
  <div class="max-w-4xl mx-auto p-5">
    <header class="mb-8 pb-5 border-b-2 border-gray-200">
      <h1 class="m-0 text-3xl font-bold text-gray-800">編輯日用品</h1>
    </header>
    
    <div v-if="loading" class="text-center py-10 text-gray-500">載入中...</div>
    
    <DailySupplyForm
      v-else-if="supply"
      mode="edit"
      :model-value="supply"
      @submit="handleSubmit"
      @cancel="handleCancel"
    />
    
    <div v-else class="bg-red-600 text-white px-5 py-3 rounded mt-5">
      找不到此物品
    </div>
    
    <div v-if="error" class="bg-red-600 text-white px-5 py-3 rounded mt-5">
      {{ error }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { dailySupplyRepository } from '@/db';
import { useDailySupplies } from '@/composables/useDailySupplies';
import DailySupplyForm from '@/components/DailySupplyForm.vue';
import type { DailySupply, UpdateDailySupplyInput } from '@/types';

const router = useRouter();
const route = useRoute();
const { updateSupply } = useDailySupplies();

const supply = ref<DailySupply | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

async function loadSupply() {
  const id = Number(route.params.id);
  
  if (isNaN(id)) {
    error.value = '無效的物品 ID';
    loading.value = false;
    return;
  }
  
  try {
    const data = await dailySupplyRepository.getById(id);
    
    if (data) {
      supply.value = data;
    } else {
      error.value = '找不到此物品';
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : '載入失敗';
    console.error('載入物品錯誤:', e);
  } finally {
    loading.value = false;
  }
}

async function handleSubmit(data: UpdateDailySupplyInput) {
  if (!supply.value) {
    return;
  }
  
  try {
    error.value = null;
    if (supply.value.id !== undefined) {
      await updateSupply(supply.value.id, data);
      
      // 更新成功，返回首頁
      router.push('/');
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : '更新失敗';
    console.error('更新物品錯誤:', e);
  }
}

function handleCancel() {
  router.push('/');
}

onMounted(() => {
  loadSupply();
});
</script>
