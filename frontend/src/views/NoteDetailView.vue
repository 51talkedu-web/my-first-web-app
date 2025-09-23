<template>
  <div class="note-detail-view">
    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>

    <div v-else-if="!note" class="text-center py-12">
      <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      <h3 class="mt-2 text-sm font-medium text-gray-900 dark:text-white">笔记不存在</h3>
      <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
        您要查看的笔记可能已被删除或不存在
      </p>
      <div class="mt-6">
        <router-link to="/" class="btn btn-primary">
          返回首页
        </router-link>
      </div>
    </div>

    <div v-else>
      <!-- 头部操作栏 -->
      <div class="flex justify-between items-start mb-8">
        <div class="flex items-center gap-4">
          <router-link to="/" class="btn btn-secondary">
            <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            返回
          </router-link>
        </div>
        
        <div class="flex gap-2">
          <router-link
            :to="`/edit/${note.id}`"
            class="btn btn-outline"
          >
            <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            编辑
          </router-link>
          
          <button
            @click="handleDelete"
            class="btn btn-outline text-red-600 border-red-300 hover:bg-red-50 dark:text-red-400 dark:border-red-600 dark:hover:bg-red-900"
          >
            <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            删除
          </button>
        </div>
      </div>

      <!-- 笔记内容 -->
      <article class="card p-8">
        <!-- 标题 -->
        <h1 class="text-4xl font-bold text-gray-900 dark:text-white mb-6">
          {{ note.title }}
        </h1>
        
        <!-- 元信息 -->
        <div class="flex flex-wrap items-center gap-4 mb-8 text-sm text-gray-500 dark:text-gray-400">
          <div class="flex items-center gap-1">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            创建于 {{ formatDate(note.created_at) }}
          </div>
          
          <div v-if="note.updated_at !== note.created_at" class="flex items-center gap-1">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            更新于 {{ formatDate(note.updated_at) }}
          </div>
          
          <div class="flex items-center gap-1">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            {{ note.content.length }} 字符
          </div>
        </div>
        
        <!-- 标签 -->
        <div v-if="note.tags && note.tags.length > 0" class="mb-8">
          <div class="flex flex-wrap gap-2">
            <span
              v-for="tag in note.tags"
              :key="tag"
              class="tag"
            >
              {{ tag }}
            </span>
          </div>
        </div>
        
        <!-- 内容 -->
        <div class="prose prose-lg max-w-none dark:prose-invert">
          <div class="whitespace-pre-wrap text-gray-900 dark:text-gray-100 leading-relaxed">
            {{ note.content }}
          </div>
        </div>
      </article>
      
      <!-- AI功能区域 -->
      <div class="mt-8 card p-6">
        <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">
          AI助手
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            @click="polishText"
            :disabled="polishing"
            class="btn btn-outline flex items-center gap-2"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
            {{ polishing ? '润色中...' : '文本润色' }}
          </button>
          
          <button
            @click="generateTags"
            :disabled="generatingTags"
            class="btn btn-outline flex items-center gap-2"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a.997.997 0 01-1.414 0l-7-7A1.997 1.997 0 013 12V7a4 4 0 014-4z" />
            </svg>
            {{ generatingTags ? '生成中...' : '生成标签' }}
          </button>
          
          <button
            @click="findSimilar"
            :disabled="findingSimilar"
            class="btn btn-outline flex items-center gap-2"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            {{ findingSimilar ? '搜索中...' : '查找相似' }}
          </button>
        </div>
      </div>
      
      <!-- 相似笔记 -->
      <div v-if="similarNotes.length > 0" class="mt-8">
        <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">
          相似笔记
        </h3>
        <div class="grid gap-4">
          <div
            v-for="similarNote in similarNotes"
            :key="similarNote.id"
            class="card p-4 hover:shadow-lg transition-shadow cursor-pointer"
            @click="$router.push(`/note/${similarNote.id}`)"
          >
            <div class="flex justify-between items-start mb-2">
              <h4 class="font-medium text-gray-900 dark:text-white">
                {{ similarNote.title }}
              </h4>
              <span class="text-sm text-blue-600 dark:text-blue-400">
                {{ (similarNote.similarity_score * 100).toFixed(1) }}%
              </span>
            </div>
            <p class="text-sm text-gray-600 dark:text-gray-400">
              {{ (similarNote.content || '').substring(0, 100) }}...
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useNotesStore } from '@/stores/notes'
import { useAppStore } from '@/stores/app'
import { polishText as polishTextAPI, generateTags as generateTagsAPI, semanticSearch } from '@/services/aiService'
import type { Note, NoteSummary } from '@/types/note'

const route = useRoute()
const router = useRouter()
const notesStore = useNotesStore()
const appStore = useAppStore()

const note = ref<Note | null>(null)
const loading = ref(true)
const polishing = ref(false)
const generatingTags = ref(false)
const findingSimilar = ref(false)
const similarNotes = ref<NoteSummary[]>([])

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}

const handleDelete = async () => {
  if (!note.value || !confirm('确定要删除这篇笔记吗？此操作不可恢复。')) {
    return
  }
  
  try {
    await notesStore.deleteNote(note.value.id)
    appStore.showNotification('笔记删除成功', 'success')
    router.push('/')
  } catch (error) {
    appStore.showNotification('删除失败', 'error')
  }
}

const polishText = async () => {
  if (!note.value) return
  
  polishing.value = true
  try {
    const response = await polishTextAPI(note.value.content)
    // 更新笔记内容
    await notesStore.updateNote(note.value.id, {
      title: note.value.title,
      content: response.polished_text,
      tags: note.value.tags
    })
    note.value.content = response.polished_text
    appStore.showNotification('文本润色完成', 'success')
  } catch (error) {
    appStore.showNotification('文本润色失败', 'error')
  } finally {
    polishing.value = false
  }
}

const generateTags = async () => {
  if (!note.value) return
  
  generatingTags.value = true
  try {
    const response = await generateTagsAPI(note.value.content)
    const newTags = [...new Set([...note.value.tags, ...response.tags])]
    
    await notesStore.updateNote(note.value.id, {
      title: note.value.title,
      content: note.value.content,
      tags: newTags
    })
    note.value.tags = newTags
    appStore.showNotification('标签生成完成', 'success')
  } catch (error) {
    appStore.showNotification('标签生成失败', 'error')
  } finally {
    generatingTags.value = false
  }
}

const findSimilar = async () => {
  if (!note.value) return
  
  findingSimilar.value = true
  try {
    const response = await semanticSearch({
      query: (note.value.content || '').substring(0, 500), // 使用前500字符作为查询
      limit: 5
    })
    // 过滤掉当前笔记
    similarNotes.value = response.results.filter(n => n.id !== note.value!.id)
    appStore.showNotification('相似笔记搜索完成', 'success')
  } catch (error) {
    appStore.showNotification('搜索失败', 'error')
  } finally {
    findingSimilar.value = false
  }
}

onMounted(async () => {
  const noteId = parseInt(route.params.id as string)
  if (isNaN(noteId)) {
    router.push('/')
    return
  }
  
  try {
    note.value = await notesStore.fetchNoteById(noteId)
  } catch (error) {
    appStore.showNotification('加载笔记失败', 'error')
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.prose {
  max-width: none;
}
</style>