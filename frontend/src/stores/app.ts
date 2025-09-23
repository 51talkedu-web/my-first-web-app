import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
  timestamp: number
}

export const useAppStore = defineStore('app', () => {
  // 状态
  const isLoading = ref(false)
  const theme = ref<'light' | 'dark'>('light')
  const sidebarCollapsed = ref(false)
  const notifications = ref<Notification[]>([])
  
  // 计算属性
  const isDark = computed(() => theme.value === 'dark')
  
  // 方法
  const setLoading = (loading: boolean) => {
    isLoading.value = loading
    
    // 发送全局事件
    window.dispatchEvent(new CustomEvent('app:loading', {
      detail: { loading }
    }))
  }
  
  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
    
    // 保存到本地存储
    localStorage.setItem('theme', theme.value)
    
    // 更新HTML类名
    if (theme.value === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }
  
  const toggleSidebar = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value
    
    // 保存到本地存储
    localStorage.setItem('sidebarCollapsed', sidebarCollapsed.value.toString())
  }
  
  const showNotification = (type: 'success' | 'error' | 'warning' | 'info', message: string) => {
    const notification: Notification = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      type,
      message,
      timestamp: Date.now()
    }
    
    notifications.value.push(notification)
    
    // 3秒后自动移除
    setTimeout(() => {
      removeNotification(notification.id)
    }, 3000)
  }
  
  const removeNotification = (id: string) => {
    const index = notifications.value.findIndex(n => n.id === id)
    if (index > -1) {
      notifications.value.splice(index, 1)
    }
  }
  
  const initializeApp = () => {
    // 从本地存储恢复主题
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null
    if (savedTheme) {
      theme.value = savedTheme
      if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark')
      }
    }
    
    // 从本地存储恢复侧边栏状态
    const savedSidebarState = localStorage.getItem('sidebarCollapsed')
    if (savedSidebarState !== null) {
      sidebarCollapsed.value = savedSidebarState === 'true'
    }
  }
  
  return {
    // 状态
    isLoading,
    theme,
    sidebarCollapsed,
    notifications,
    
    // 计算属性
    isDark,
    
    // 方法
    setLoading,
    toggleTheme,
    toggleSidebar,
    showNotification,
    removeNotification,
    initializeApp
  }
})