<template>
  <div class="edit-note-view">
    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>

    <div v-else-if="!note" class="text-center py-12">
      <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      <h3 class="mt-2 text-sm font-medium text-gray-900 dark:text-white">笔记不存在</h3>
      <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
        您要编辑的笔记可能已被删除或不存在
      </p>
      <div class="mt-6">
        <router-link to="/" class="btn btn-primary">
          返回首页
        </router-link>
      </div>
    </div>

    <div v-else>
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          编辑笔记
        </h1>
        <p class="text-gray-600 dark:text-gray-400">
          修改您的笔记内容
        </p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- 标题输入 -->
        <div>
          <label for="title" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            标题 *
          </label>
          <input
            id="title"
            v-model="form.title"
            type="text"
            required
            class="input"
            placeholder="请输入笔记标题"
          />
        </div>

        <!-- 内容输入 -->
        <div>
          <label for="content" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            内容 *
          </label>
          <textarea
            id="content"
            v-model="form.content"
            required
            rows="12"
            class="input resize-none"
            placeholder="请输入笔记内容"
          ></textarea>
        </div>

        <!-- 标签输入 -->
        <div>
          <label for="tags" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            标签
          </label>
          <div class="flex flex-wrap gap-2 mb-2">
            <span
              v-for="(tag, index) in form.tags"
              :key="index"
              class="tag flex items-center gap-1"
            >
              {{ tag }}
              <button
                type="button"
                @click="removeTag(index)"
                class="text-gray-400 hover:text-red-500"
              >
                <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </span>
          </div>
          <div class="flex gap-2">
            <input
              v-model="newTag"
              type="text"
              class="input flex-1"
              placeholder="输入标签后按回车添加"
              @keyup.enter="addTag"
            />
            <button
              type="button"
              @click="addTag"
              class="btn btn-secondary"
            >
              添加
            </button>
          </div>
        </div>

        <!-- AI功能区域 -->
        <div class="border-t pt-6">
          <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">
            AI助手
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              @click="polishText"
              :disabled="!form.content || polishing"
              class="btn btn-outline flex items-center gap-2"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              {{ polishing ? '润色中...' : '文本润色' }}
            </button>
            
            <button
              type="button"
              @click="generateTags"
              :disabled="!form.content || generatingTags"
              class="btn btn-outline flex items-center gap-2"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a.997.997 0 01-1.414 0l-7-7A1.997 1.997 0 013 12V7a4 4 0 014-4z" />
              </svg>
              {{ generatingTags ? '生成中...' : '生成标签' }}
            </button>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="flex gap-4 pt-6">
          <button
            type="submit"
            :disabled="!form.title || !form.content || submitting"
            class="btn btn-primary flex-1"
          >
            {{ submitting ? '保存中...' : '保存更改' }}
          </button>
          <router-link :to="`/note/${note.id}`" class="btn btn-secondary">
            取消
          </router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useNotesStore } from '@/stores/notes'
import { useAppStore } from '@/stores/app'
import { polishText as polishTextAPI, generateTags as generateTagsAPI } from '@/services/aiService'
import type { Note } from '@/types/note'

const route = useRoute()
const router = useRouter()
const notesStore = useNotesStore()
const appStore = useAppStore()

const note = ref<Note | null>(null)
const loading = ref(true)
const submitting = ref(false)
const polishing = ref(false)
const generatingTags = ref(false)

const form = reactive({
  title: '',
  content: '',
  tags: [] as string[]
})

const newTag = ref('')

// 添加标签
const addTag = () => {
  const tag = newTag.value.trim()
  if (tag && !form.tags.includes(tag)) {
    form.tags.push(tag)
    newTag.value = ''
  }
}

// 移除标签
const removeTag = (index: number) => {
  form.tags.splice(index, 1)
}

// 文本润色
const polishText = async () => {
  if (!form.content) return
  
  polishing.value = true
  try {
    const response = await polishTextAPI(form.content)
    form.content = response.polished_text
    appStore.showNotification('文本润色完成', 'success')
  } catch (error) {
    appStore.showNotification('文本润色失败', 'error')
  } finally {
    polishing.value = false
  }
}

// 生成标签
const generateTags = async () => {
  if (!form.content) return
  
  generatingTags.value = true
  try {
    const response = await generateTagsAPI(form.content)
    // 合并新标签，避免重复
    const newTags = response.tags.filter(tag => !form.tags.includes(tag))
    form.tags.push(...newTags)
    appStore.showNotification('标签生成完成', 'success')
  } catch (error) {
    appStore.showNotification('标签生成失败', 'error')
  } finally {
    generatingTags.value = false
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!note.value || !form.title || !form.content) return
  
  submitting.value = true
  try {
    await notesStore.updateNote(note.value.id, {
      title: form.title,
      content: form.content,
      tags: form.tags
    })
    appStore.showNotification('笔记更新成功', 'success')
    router.push(`/note/${note.value.id}`)
  } catch (error) {
    appStore.showNotification('更新失败', 'error')
  } finally {
    submitting.value = false
  }
}

// 初始化表单数据
const initializeForm = (noteData: Note) => {
  form.title = noteData.title
  form.content = noteData.content
  form.tags = [...noteData.tags]
}

onMounted(async () => {
  const noteId = parseInt(route.params.id as string)
  if (isNaN(noteId)) {
    router.push('/')
    return
  }
  
  try {
    note.value = await notesStore.fetchNoteById(noteId)
    if (note.value) {
      initializeForm(note.value)
    }
  } catch (error) {
    appStore.showNotification('加载笔记失败', 'error')
  } finally {
    loading.value = false
  }
})
</script>