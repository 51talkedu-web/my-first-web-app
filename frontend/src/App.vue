<template>
  <div id="app">
    <AppLayout>
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </AppLayout>
    
    <!-- 全局加载状态 -->
    <div v-if="appStore.isLoading" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white/90 backdrop-blur-sm rounded-lg p-6 flex items-center space-x-3 border border-pink-200">
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-pink-500"></div>
        <span class="text-pink-700">处理中...</span>
      </div>
    </div>
    
    <!-- 通知组件 -->
    <NotificationToast />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useAppStore } from '@/stores/app'
import AppLayout from '@/components/AppLayout.vue'
import NotificationToast from '@/components/NotificationToast.vue'

const appStore = useAppStore()

onMounted(() => {
  appStore.initializeApp()
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>