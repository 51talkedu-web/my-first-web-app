import { defineStore } from 'pinia'
import axios from 'axios'
import { ref } from 'vue'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const useProjectsStore = defineStore('projects', () => {
  const projects = ref([])
  const loading = ref(false)
  const error = ref(null)

  // 获取所有项目
  async function fetchProjects() {
    loading.value = true
    error.value = null
    try {
      const response = await axios.get(`${API_URL}/api/projects`)
      projects.value = response.data.data
      return response.data.data
    } catch (err) {
      error.value = err.message || '获取项目列表失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  // 获取单个项目详情
  async function getProject(id) {
    loading.value = true
    error.value = null
    try {
      const response = await axios.get(`${API_URL}/api/projects/${id}`)
      return response.data.data
    } catch (err) {
      error.value = err.message || '获取项目详情失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  // 创建新项目
  async function createProject(projectData) {
    loading.value = true
    error.value = null
    try {
      const response = await axios.post(`${API_URL}/api/projects`, projectData)
      const newProject = response.data.data
      // 将新项目添加到本地数组中
      projects.value.push(newProject)
      return newProject
    } catch (err) {
      error.value = err.message || '创建项目失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  // 更新项目
  async function updateProject(id, projectData) {
    loading.value = true
    error.value = null
    try {
      const response = await axios.put(`${API_URL}/api/projects/${id}`, projectData)
      return response.data.data
    } catch (err) {
      error.value = err.message || '更新项目失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  // 删除项目
  async function deleteProject(id) {
    loading.value = true
    error.value = null
    try {
      await axios.delete(`${API_URL}/api/projects/${id}`)
      // 从本地数组中移除已删除的项目
      const index = projects.value.findIndex(p => p.id === id)
      if (index > -1) {
        projects.value.splice(index, 1)
      }
      return true
    } catch (err) {
      error.value = err.message || '删除项目失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  // 获取项目任务
  async function getProjectTasks(projectId, status = null) {
    loading.value = true
    error.value = null
    try {
      let url = `${API_URL}/api/projects/${projectId}/tasks`
      if (status) {
        url += `?status=${status}`
      }
      const response = await axios.get(url)
      return response.data.data
    } catch (err) {
      error.value = err.message || '获取任务列表失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  // 创建任务
  async function createTask(projectId, taskData) {
    loading.value = true
    error.value = null
    try {
      const response = await axios.post(`${API_URL}/api/projects/${projectId}/tasks`, taskData)
      return response.data.data
    } catch (err) {
      error.value = err.message || '创建任务失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  // 更新任务
  async function updateTask(projectId, taskId, taskData) {
    loading.value = true
    error.value = null
    try {
      const response = await axios.put(`${API_URL}/api/tasks/${taskId}`, taskData)
      return response.data.data
    } catch (err) {
      error.value = err.message || '更新任务失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  // 删除任务
  async function deleteTask(projectId, taskId) {
    loading.value = true
    error.value = null
    try {
      await axios.delete(`${API_URL}/api/tasks/${taskId}`)
      return true
    } catch (err) {
      error.value = err.message || '删除任务失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    projects,
    loading,
    error,
    fetchProjects,
    getProject,
    createProject,
    updateProject,
    deleteProject,
    getProjectTasks,
    createTask,
    updateTask,
    deleteTask
  }
})