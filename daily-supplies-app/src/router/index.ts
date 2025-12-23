// src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/views/HomeView.vue';
import AddSupplyView from '@/views/AddSupplyView.vue';
import EditSupplyView from '@/views/EditSupplyView.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/add',
      name: 'add',
      component: AddSupplyView
    },
    {
      path: '/edit/:id',
      name: 'edit',
      component: EditSupplyView,
      props: true
    }
  ]
});

export default router;
