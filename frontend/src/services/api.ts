import axios from 'axios'
import type { AxiosInstance, AxiosResponse, AxiosError } from 'axios'
import type { ApiResponse, ErrorResponse } from '../types/note'

// 创建axios实例
const api: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 可以在这里添加认证token等
    // const token = localStorage.getItem('token')
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`
    // }
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response
  },
  (error: AxiosError<ErrorResponse>) => {
    // 统一错误处理
    let errorMessage = '请求失败'
    
    if (error.response) {
      // 服务器返回错误状态码
      const { status, data } = error.response
      
      switch (status) {
        case 400:
          errorMessage = data?.detail || '请求参数错误'
          break
        case 401:
          errorMessage = '未授权访问'
          break
        case 403:
          errorMessage = '禁止访问'
          break
        case 404:
          errorMessage = '资源不存在'
          break
        case 422:
          errorMessage = data?.detail || '数据验证失败'
          break
        case 500:
          errorMessage = '服务器内部错误'
          break
        default:
          errorMessage = data?.detail || `请求失败 (${status})`
      }
    } else if (error.request) {
      // 网络错误
      errorMessage = '网络连接失败，请检查网络设置'
    } else {
      // 其他错误
      errorMessage = error.message || '未知错误'
    }
    
    // 发送全局错误通知
    window.dispatchEvent(new CustomEvent('app:notification', {
      detail: { type: 'error', message: errorMessage }
    }))
    
    return Promise.reject(new Error(errorMessage))
  }
)

// API工具函数
export const apiUtils = {
  // GET请求
  get: async <T = any>(url: string, params?: any): Promise<T> => {
    const response = await api.get(url, { params })
    return response.data
  },
  
  // POST请求
  post: async <T = any>(url: string, data?: any): Promise<T> => {
    const response = await api.post(url, data)
    return response.data
  },
  
  // PUT请求
  put: async <T = any>(url: string, data?: any): Promise<T> => {
    const response = await api.put(url, data)
    return response.data
  },
  
  // DELETE请求
  delete: async <T = any>(url: string): Promise<T> => {
    const response = await api.delete(url)
    return response.data
  },
  
  // PATCH请求
  patch: async <T = any>(url: string, data?: any): Promise<T> => {
    const response = await api.patch(url, data)
    return response.data
  }
}

export default api