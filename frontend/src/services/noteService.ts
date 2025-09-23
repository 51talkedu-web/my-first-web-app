import { apiUtils } from './api'
import type {
  Note,
  NoteCreate,
  NoteUpdate,
  NoteSummary,
  NotesResponse,
  AISearchResult
} from '../types/note'

export const noteService = {
  // 获取笔记列表
  async getNotes(page: number = 1, limit: number = 20): Promise<NotesResponse> {
    const params = { page, limit }
    return await apiUtils.get<NotesResponse>('/notes/', params)
  },
  
  // 获取单个笔记
  async getNote(id: number): Promise<Note> {
    return await apiUtils.get<Note>(`/notes/${id}`)
  },
  
  // 创建笔记
  async createNote(noteData: NoteCreate): Promise<Note> {
    return await apiUtils.post<Note>('/notes/', noteData)
  },
  
  // 更新笔记
  async updateNote(id: number, noteData: NoteUpdate): Promise<Note> {
    return await apiUtils.put<Note>(`/notes/${id}`, noteData)
  },
  
  // 删除笔记
  async deleteNote(id: number): Promise<void> {
    return await apiUtils.delete(`/notes/${id}`)
  },
  
  // 搜索笔记
  async searchNotes(query: string, type: 'text' | 'semantic' = 'text'): Promise<NoteSummary[] | AISearchResult[]> {
    if (type === 'semantic') {
      // 语义搜索
      const response = await apiUtils.post('/ai/search', {
        query,
        limit: 20
      })
      const data = response.data || response
      return data.results || []
    } else {
      // 文本搜索
      const params = { q: query, limit: 20 }
      const response = await apiUtils.get<NotesResponse>('/notes/search', params)
      const data = response.data || response
      return data.notes || []
    }
  }
}