import { apiUtils } from './api'
import type {
  AIRewriteRequest,
  AIRewriteResponse,
  AITagRequest,
  AITagResponse,
  AISearchRequest,
  AISearchResponse
} from '../types/note'

export const aiService = {
  // AI文本润色
  async rewriteText(text: string): Promise<AIRewriteResponse> {
    const request: AIRewriteRequest = { text }
    return await apiUtils.post<AIRewriteResponse>('/ai/polish', request)
  },
  
  // AI自动标签生成
  async generateTags(content: string): Promise<AITagResponse> {
    const request: AITagRequest = { content }
    return await apiUtils.post<AITagResponse>('/ai/generate-tags', request)
  },
  
  // AI语义搜索
  async semanticSearch(query: string, limit: number = 10): Promise<AISearchResponse> {
    const request: AISearchRequest = { query, limit }
    return await apiUtils.post<AISearchResponse>('/ai/search', request)
  },
  
  // 检查向量嵌入状态
  async checkEmbeddingStatus(): Promise<{
    total_notes: number
    embedded_notes: number
    embedding_coverage: number
    missing_embeddings: number
  }> {
    return await apiUtils.get('/ai/embedding/status')
  },
  
  // 重建所有笔记的向量嵌入
  async rebuildEmbeddings(): Promise<{
    message: string
    total_notes: number
    success_count: number
    error_count: number
    errors: Array<{ note_id: number; error: string }>
  }> {
    return await apiUtils.post('/ai/embedding/rebuild')
  }
}

// 导出单独的函数以便在组件中使用
export const polishText = aiService.rewriteText
export const generateTags = aiService.generateTags
export const semanticSearch = aiService.semanticSearch