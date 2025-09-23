// 笔记相关类型定义

// 基础笔记接口
export interface NoteBase {
  title: string
  content: string
  tags: string[]
}

// 创建笔记请求
export interface NoteCreate extends NoteBase {}

// 更新笔记请求
export interface NoteUpdate extends Partial<NoteBase> {}

// 完整笔记信息
export interface Note extends NoteBase {
  id: number
  embedding?: number[]
  created_at: string
  updated_at: string
}

// 笔记摘要（用于列表显示）
export interface NoteSummary {
  id: number
  title: string
  summary: string
  tags: string[]
  created_at: string
  updated_at: string
}

// 笔记列表响应
export interface NotesResponse {
  notes: NoteSummary[]
  total: number
  page: number
  limit: number
}

// AI功能相关类型

// AI文本润色请求
export interface AIRewriteRequest {
  text: string
}

// AI文本润色响应
export interface AIRewriteResponse {
  polished_text: string
  original_text: string
}

// AI标签生成请求
export interface AITagRequest {
  content: string
}

// AI标签生成响应
export interface AITagResponse {
  tags: string[]
}

// AI语义搜索请求
export interface AISearchRequest {
  query: string
  limit?: number
}

// AI搜索结果项
export interface AISearchResult {
  id: number
  title: string
  summary: string
  similarity_score: number
}

// AI语义搜索响应
export interface AISearchResponse {
  results: AISearchResult[]
  query: string
  total_results: number
}

// 通用响应类型
export interface ApiResponse<T = any> {
  data?: T
  message?: string
  error?: string
}

// 错误响应
export interface ErrorResponse {
  detail: string
}

// 搜索类型
export type SearchType = 'text' | 'semantic'

// 通知类型
export type NotificationType = 'success' | 'error' | 'warning' | 'info'