<template>
  <div class="home-view">
    <!-- 页面标题 -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
        我的笔记
      </h1>
      <p class="text-gray-600 dark:text-gray-400">
        管理和搜索您的智能笔记
      </p>
    </div>

    <!-- 操作栏 -->
    <div class="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
      <!-- 搜索区域 -->
      <div class="flex-1 max-w-2xl">
        <div class="flex gap-2">
          <div class="relative flex-1">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索笔记..."
              class="input pl-10"
              @keyup.enter="handleSearch"
            />
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          <button
            @click="handleSearch"
            :disabled="searching"
            class="btn btn-primary px-4"
          >
            {{ searching ? '搜索中...' : '搜索' }}
          </button>
        </div>
      </div>

      <!-- 新建笔记按钮 -->
      <router-link
        to="/create"
        class="btn btn-primary flex items-center gap-2"
      >
        <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        新建笔记
      </router-link>
    </div>

    <!-- 笔记列表 -->
    <div v-if="notesStore.loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>

    <div v-else-if="displayNotes.length === 0" class="text-center py-12">
      <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      <h3 class="mt-2 text-sm font-medium text-gray-900 dark:text-white">暂无笔记</h3>
      <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {{ searchQuery ? '没有找到匹配的笔记' : '开始创建您的第一篇笔记吧' }}
      </p>
      <div class="mt-6">
        <router-link to="/create" class="btn btn-primary">
          新建笔记
        </router-link>
      </div>
    </div>

    <div v-else class="grid gap-6">
      <div
          v-for="note in displayNotes"
          :key="note.id"
          class="card p-6 hover:shadow-lg hover:scale-[1.02] transition-all duration-200 cursor-pointer group"
          @click="$router.push(`/edit/${note.id}`)"
        >
        <div class="flex justify-between items-start mb-4">
          <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
            {{ note.title }}
          </h3>
          <div class="flex gap-2 ml-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              @click.stop="$router.push(`/edit/${note.id}`)"
              class="btn btn-outline text-xs px-3 py-1 text-blue-600 border-blue-300 hover:bg-blue-50 dark:text-blue-400 dark:border-blue-600 dark:hover:bg-blue-900 flex items-center"
              title="编辑"
            >
              <svg class="h-3 w-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              编辑
            </button>
            <button
              @click.stop="handleDeleteNote(note.id)"
              class="btn btn-outline text-xs px-3 py-1 text-red-600 border-red-300 hover:bg-red-50 dark:text-red-400 dark:border-red-600 dark:hover:bg-red-900 flex items-center"
              title="删除"
            >
              <svg class="h-3 w-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              删除
            </button>
          </div>
        </div>
        
        <p class="text-gray-600 dark:text-gray-400 mb-4">
          {{ (note.content || '').substring(0, 200) }}{{ (note.content || '').length > 200 ? '...' : '' }}
        </p>
        
        <!-- 标签 -->
        <div v-if="note.tags && note.tags.length > 0" class="flex flex-wrap gap-2 mb-4">
          <span
            v-for="tag in note.tags"
            :key="tag"
            class="tag"
          >
            {{ tag }}
          </span>
        </div>
        
        <!-- 时间信息 -->
        <div class="flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
          <span>创建于 {{ formatDate(note.created_at) }}</span>
          <span v-if="note.updated_at !== note.created_at">
            更新于 {{ formatDate(note.updated_at) }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useNotesStore } from '@/stores/notes'
import { useAppStore } from '@/stores/app'
const notesStore = useNotesStore()
const appStore = useAppStore()

// 响应式数据
const searchQuery = ref('')
const searching = ref(false)

// 计算属性
const displayNotes = computed(() => {
  const searchResults = notesStore.searchResults || []
  const notes = notesStore.notes || []
  return searchResults.length > 0 ? searchResults : notes
})

// 方法
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

const handleSearch = async () => {
  if (!searchQuery.value.trim()) {
    notesStore.clearSearch()
    return
  }
  
  searching.value = true
  try {
    await notesStore.searchNotes(searchQuery.value, 'text')
    appStore.showNotification('搜索完成', 'success')
  } catch (error) {
    appStore.showNotification('搜索失败', 'error')
  } finally {
    searching.value = false
  }
}

const handleDeleteNote = async (noteId: number) => {
  if (!confirm('确定要删除这篇笔记吗？')) {
    return
  }
  
  try {
    await notesStore.deleteNote(noteId)
    appStore.showNotification('笔记删除成功', 'success')
  } catch (error) {
    appStore.showNotification('删除失败', 'error')
  }
}

// 组件挂载时获取笔记列表
onMounted(async () => {
  try {
    await notesStore.fetchNotes()
  } catch (error) {
    appStore.showNotification('加载笔记失败', 'error')
  }
})
</script>