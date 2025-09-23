import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Note, NoteCreate, NoteUpdate, NoteSummary } from '../types/note'
import { noteService } from '../services/noteService'
import { useAppStore } from './app'

export const useNotesStore = defineStore('notes', () => {
  const appStore = useAppStore()
  
  // 状态
  const notes = ref<NoteSummary[]>([] as NoteSummary[])
  const currentNote = ref<Note | null>(null)
  const searchResults = ref<NoteSummary[]>([] as NoteSummary[])
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  
  // 分页状态
  const currentPage = ref(1)
  const pageSize = ref(20)
  const totalNotes = ref(0)
  
  // 搜索状态
  const searchQuery = ref('')
  const searchType = ref<'text' | 'semantic'>('text')
  
  // 计算属性
  const totalPages = computed(() => Math.ceil(totalNotes.value / pageSize.value))
  const hasNextPage = computed(() => currentPage.value < totalPages.value)
  const hasPrevPage = computed(() => currentPage.value > 1)
  
  // 方法
  const setLoading = (loading: boolean) => {
    isLoading.value = loading
    appStore.setLoading(loading)
  }
  
  const setError = (errorMessage: string | null) => {
    error.value = errorMessage
    if (errorMessage) {
      appStore.showNotification('error', errorMessage)
    }
  }
  
  // 获取笔记列表
  const fetchNotes = async (page: number = 1, limit: number = 20) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await noteService.getNotes(page, limit)
      const data = response.data || response
      notes.value = Array.isArray(data.notes) ? data.notes : []
      totalNotes.value = data.total || 0
      currentPage.value = page
      
    } catch (err: any) {
      setError(err.message || '获取笔记列表失败')
    } finally {
      setLoading(false)
    }
  }
  
  // 获取单个笔记
  const fetchNote = async (id: number) => {
    try {
      setLoading(true)
      setError(null)
      
      const note = await noteService.getNote(id)
      currentNote.value = note
      
      return note
    } catch (err: any) {
      setError(err.message || '获取笔记详情失败')
      throw err
    } finally {
      setLoading(false)
    }
  }
  
  // 创建笔记
  const createNote = async (noteData: NoteCreate) => {
    try {
      setLoading(true)
      setError(null)
      
      const newNote = await noteService.createNote(noteData)
      
      // 添加到列表开头
      const noteSummary: NoteSummary = {
        id: newNote.id,
        title: newNote.title,
        summary: (newNote.content || '').substring(0, 100) + ((newNote.content || '').length > 100 ? '...' : ''),
        tags: newNote.tags,
        created_at: newNote.created_at,
        updated_at: newNote.updated_at
      }
      if (!notes.value) {
        notes.value = []
      }
      notes.value.unshift(noteSummary)
      totalNotes.value += 1
      
      appStore.showNotification('success', '笔记创建成功')
      return newNote
      
    } catch (err: any) {
      setError(err.message || '创建笔记失败')
      throw err
    } finally {
      setLoading(false)
    }
  }
  
  // 更新笔记
  const updateNote = async (id: number, noteData: NoteUpdate) => {
    try {
      setLoading(true)
      setError(null)
      
      const updatedNote = await noteService.updateNote(id, noteData)
      
      // 更新当前笔记
      if (currentNote.value && currentNote.value.id === id) {
        currentNote.value = updatedNote
      }
      
      // 更新列表中的笔记
      const index = notes.value.findIndex(note => note.id === id)
      if (index !== -1) {
        const noteSummary: NoteSummary = {
          id: updatedNote.id,
          title: updatedNote.title,
          summary: (updatedNote.content || '').substring(0, 100) + ((updatedNote.content || '').length > 100 ? '...' : ''),
          tags: updatedNote.tags,
          created_at: updatedNote.created_at,
          updated_at: updatedNote.updated_at
        }
        notes.value[index] = noteSummary
      }
      
      appStore.showNotification('success', '笔记更新成功')
      return updatedNote
      
    } catch (err: any) {
      setError(err.message || '更新笔记失败')
      throw err
    } finally {
      setLoading(false)
    }
  }
  
  // 删除笔记
  const deleteNote = async (id: number) => {
    try {
      setLoading(true)
      setError(null)
      
      await noteService.deleteNote(id)
      
      // 从列表中移除
      notes.value = notes.value.filter(note => note.id !== id)
      totalNotes.value -= 1
      
      // 清除当前笔记（如果是被删除的笔记）
      if (currentNote.value && currentNote.value.id === id) {
        currentNote.value = null
      }
      
      appStore.showNotification('success', '笔记删除成功')
      
    } catch (err: any) {
      setError(err.message || '删除笔记失败')
      throw err
    } finally {
      setLoading(false)
    }
  }
  
  // 搜索笔记
  const searchNotes = async (query: string, type: 'text' | 'semantic' = 'text') => {
    try {
      setLoading(true)
      setError(null)
      
      searchQuery.value = query
      searchType.value = type
      
      if (!query.trim()) {
        searchResults.value = []
        return
      }
      
      const results = await noteService.searchNotes(query, type)
      searchResults.value = results
      
    } catch (err: any) {
      setError(err.message || '搜索笔记失败')
    } finally {
      setLoading(false)
    }
  }
  
  // 清除搜索结果
  const clearSearch = () => {
    searchResults.value = []
    searchQuery.value = ''
  }
  
  // 重置状态
  const reset = () => {
    notes.value = []
    currentNote.value = null
    searchResults.value = []
    isLoading.value = false
    error.value = null
    currentPage.value = 1
    totalNotes.value = 0
    searchQuery.value = ''
  }
  
  return {
    // 状态
    notes,
    currentNote,
    searchResults,
    isLoading,
    error,
    currentPage,
    pageSize,
    totalNotes,
    searchQuery,
    searchType,
    
    // 计算属性
    totalPages,
    hasNextPage,
    hasPrevPage,
    
    // 方法
    fetchNotes,
    fetchNote,
    createNote,
    updateNote,
    deleteNote,
    searchNotes,
    clearSearch,
    reset
  }
})