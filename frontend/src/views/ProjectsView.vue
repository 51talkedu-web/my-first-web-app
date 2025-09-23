<template>
  <div class="projects-container dynamic-lines-background">
    <!-- 动态线条背景 -->
    <div class="lines-background">
      <div class="line"></div>
      <div class="line"></div>
      <div class="line"></div>
      <div class="line"></div>
      <div class="line"></div>
      <div class="line"></div>
      <div class="line"></div>
      <div class="line"></div>
      <div class="line"></div>
      <div class="line"></div>
      <div class="line"></div>
      <div class="line"></div>
    </div>
    
    <!-- 内容层 -->
    <div class="content-container transparent-content">
      <div class="header">
        <h1>项目管理</h1>
        <el-button type="primary" @click="showCreateProjectDialog">新建项目</el-button>
      </div>

      <div class="view-selector">
        <el-radio-group v-model="currentView" size="large">
          <el-radio-button label="list">列表视图</el-radio-button>
          <el-radio-button label="kanban">看板视图</el-radio-button>
          <el-radio-button label="calendar">日历视图</el-radio-button>
        </el-radio-group>
      </div>

      <!-- 列表视图 -->
      <div v-if="currentView === 'list'" class="list-view transparent-table">
        <el-table :data="projects" stripe style="width: 100%">
          <el-table-column prop="name" label="项目名称" width="250">
            <template #default="{ row }">
              <div class="project-name" @click="openProject(row.id)">
                {{ row.name }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="描述" />
          <el-table-column prop="status" label="状态" width="120">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" align="center">
            <template #default="{ row }">
              <el-button size="small" @click="editProject(row)">编辑</el-button>
              <el-button size="small" type="danger" @click="deleteProject(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 看板视图 -->
      <div v-if="currentView === 'kanban'" class="kanban-view">
        <div class="kanban-columns">
          <div class="kanban-column" v-for="status in kanbanStatuses" :key="status.key">
            <div class="column-header">
              <h3>{{ status.label }}</h3>
              <span class="task-count">{{ getProjectsByStatus(status.key).length }}</span>
            </div>
            <div class="column-content">
              <div 
                v-for="project in getProjectsByStatus(status.key)" 
                :key="project.id" 
                class="kanban-card"
                @click="openProject(project.id)"
              >
                <h4>{{ project.name }}</h4>
                <p>{{ project.description }}</p>
                <div class="card-footer">
                  <span class="created-date">{{ formatDate(project.created_at) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 日历视图 -->
      <div v-if="currentView === 'calendar'" class="calendar-view">
        <div class="calendar-header">
          <el-date-picker
            v-model="selectedDate"
            type="date"
            placeholder="选择日期"
            @change="onDateChange"
          />
        </div>
        <div class="calendar-content">
          <h3>{{ formatDate(selectedDate) }} 的任务</h3>
          <div v-if="getTasksForDate(selectedDate).length === 0" class="no-tasks">
            <p>今天没有任务</p>
          </div>
          <div v-else class="tasks-list">
            <div 
              v-for="task in getTasksForDate(selectedDate)" 
              :key="task.id" 
              class="task-item"
            >
              <div class="task-header">
                <h4>{{ task.title }}</h4>
                <el-tag :type="getPriorityType(task.priority)">{{ task.priority }}</el-tag>
              </div>
              <p>{{ task.description }}</p>
              <div class="task-footer">
                <span>项目: {{ getProjectName(task.project_id) }}</span>
                <span>截止: {{ formatDate(task.due_date) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 新建项目对话框 -->
      <el-dialog v-model="showProjectDialog" title="新建项目" width="500px">
        <el-form :model="projectForm" label-width="80px">
          <el-form-item label="项目名称">
            <el-input v-model="projectForm.name" placeholder="请输入项目名称" />
          </el-form-item>
          <el-form-item label="项目描述">
            <el-input 
              v-model="projectForm.description" 
              type="textarea" 
              :rows="3" 
              placeholder="请输入项目描述" 
            />
          </el-form-item>
          <el-form-item label="项目状态">
            <el-select v-model="projectForm.status" placeholder="请选择状态">
              <el-option label="进行中" value="进行中" />
              <el-option label="已完成" value="已完成" />
              <el-option label="已暂停" value="已暂停" />
            </el-select>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="showProjectDialog = false">取消</el-button>
          <el-button type="primary" @click="createProject">确定</el-button>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useProjectsStore } from '@/stores/projects'

const router = useRouter()
const projectsStore = useProjectsStore()

// 视图状态
const currentView = ref('list')
const loading = ref(false)
const projects = ref([])
const tasks = ref([])

// 初始化默认数据以防API调用失败
const initializeDefaultData = () => {
  if (projects.value.length === 0) {
    projects.value = [
      {
        id: 1,
        name: '示例项目1',
        description: '这是一个示例项目',
        status: '进行中',
        created_at: new Date().toISOString()
      },
      {
        id: 2,
        name: '示例项目2',
        description: '这是另一个示例项目',
        status: '已完成',
        created_at: new Date().toISOString()
      }
    ]
  }
  if (tasks.value.length === 0) {
    tasks.value = [
      {
        id: 1,
        title: '示例任务',
        description: '这是一个示例任务',
        priority: '中',
        project_id: 1,
        due_date: new Date().toISOString()
      }
    ]
  }
}

// 看板状态定义
const kanbanStatuses = [
  { key: '进行中', label: '进行中', color: '#409EFF' },
  { key: '已完成', label: '已完成', color: '#67C23A' },
  { key: '已暂停', label: '已暂停', color: '#E6A23C' }
]

// 项目表单
const showProjectDialog = ref(false)
const projectForm = reactive({
  name: '',
  description: '',
  status: '进行中'
})

// 日历相关
const selectedDate = ref(new Date())

// 计算属性
const getProjectsByStatus = (status) => {
  return projects.value.filter(project => project.status === status)
}

// 方法
const fetchProjects = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/projects')
    if (response.ok) {
      const data = await response.json()
      projects.value = Array.isArray(data) ? data : []
    } else {
      console.warn('API调用失败，使用默认数据')
      initializeDefaultData()
    }
  } catch (error) {
    console.error('获取项目列表失败:', error)
    console.warn('使用默认数据')
    initializeDefaultData()
  } finally {
    loading.value = false
  }
}

const fetchTasks = async () => {
  try {
    const response = await fetch('/api/tasks')
    if (response.ok) {
      const data = await response.json()
      tasks.value = Array.isArray(data) ? data : []
    } else {
      console.warn('任务API调用失败，使用默认数据')
      initializeDefaultData()
    }
  } catch (error) {
    console.error('获取任务列表失败:', error)
    console.warn('使用默认任务数据')
    initializeDefaultData()
  }
}

const showCreateProjectDialog = () => {
  projectForm.name = ''
  projectForm.description = ''
  projectForm.status = '进行中'
  showProjectDialog.value = true
}

const createProject = async () => {
  if (!projectForm.name.trim()) {
    ElMessage.warning('请输入项目名称')
    return
  }

  try {
    const response = await fetch('/api/projects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(projectForm)
    })

    if (response.ok) {
      ElMessage.success('项目创建成功')
      showProjectDialog.value = false
      await fetchProjects()
    } else {
      // API调用失败时，在本地添加项目
      const newProject = {
        id: Date.now(),
        name: projectForm.name,
        description: projectForm.description,
        status: projectForm.status || '进行中',
        created_at: new Date().toISOString()
      }
      projects.value.push(newProject)
      showProjectDialog.value = false
      projectForm.name = ''
      projectForm.description = ''
      ElMessage.success('项目创建成功（本地模式）')
    }
  } catch (error) {
    console.error('创建项目失败:', error)
    // 网络错误时，在本地添加项目
    const newProject = {
      id: Date.now(),
      name: projectForm.name,
      description: projectForm.description,
      status: projectForm.status || '进行中',
      created_at: new Date().toISOString()
    }
    projects.value.push(newProject)
     showProjectDialog.value = false
     projectForm.name = ''
     projectForm.description = ''
     ElMessage.success('项目创建成功（离线模式）')
  }
}

const editProject = (project) => {
  projectForm.name = project.name
  projectForm.description = project.description
  projectForm.status = project.status
  showProjectDialog.value = true
}

const deleteProject = async (projectId) => {
  try {
    await ElMessageBox.confirm('确定要删除这个项目吗？', '确认删除', {
      type: 'warning'
    })

    const response = await fetch(`/api/projects/${projectId}`, {
      method: 'DELETE'
    })

    if (response.ok) {
      ElMessage.success('项目删除成功')
      await fetchProjects()
    } else {
      ElMessage.error('项目删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除项目失败:', error)
      ElMessage.error('删除项目失败')
    }
  }
}

const openProject = (projectId) => {
  router.push(`/projects/${projectId}`)
}

const getStatusType = (status) => {
  const statusMap = {
    '进行中': 'primary',
    '已完成': 'success',
    '已暂停': 'warning'
  }
  return statusMap[status] || 'info'
}

const formatDate = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('zh-CN')
}

const onDateChange = (date) => {
  selectedDate.value = date
}

const getTasksForDate = (date) => {
  if (!date) return []
  const dateStr = new Date(date).toDateString()
  return tasks.value.filter(task => {
    const taskDate = new Date(task.due_date).toDateString()
    return taskDate === dateStr
  })
}

const getPriorityType = (priority) => {
  const priorityMap = {
    '高': 'danger',
    '中': 'warning',
    '低': 'info'
  }
  return priorityMap[priority] || 'info'
}

const getProjectName = (projectId) => {
  const project = projects.value.find(p => p.id === projectId)
  return project ? project.name : '未知项目'
}

// 生命周期
onMounted(async () => {
  await fetchProjects()
  await fetchTasks()
  selectedDate.value = new Date()
})
</script>

<style scoped>
.projects-container {
  min-height: 100vh;
}

.content-container {
  padding: 20px;
  margin: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e4e7ed;
}

.header h1 {
  margin: 0;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
}

.view-selector {
  margin-bottom: 20px;
  text-align: center;
}

.list-view {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.project-name {
  color: #409EFF;
  cursor: pointer;
  font-weight: 500;
}

.project-name:hover {
  text-decoration: underline;
}

.kanban-view {
  height: 600px;
  overflow-x: auto;
}

.kanban-columns {
  display: flex;
  gap: 20px;
  min-width: 900px;
}

.kanban-column {
  flex: 1;
  background: #f5f7fa;
  border-radius: 8px;
  padding: 15px;
  min-height: 500px;
}

.column-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 2px solid #e4e7ed;
}

.column-header h3 {
  margin: 0;
  color: #303133;
  font-size: 16px;
}

.task-count {
  background: #909399;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.column-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.kanban-card {
  background: white;
  border-radius: 6px;
  padding: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
}

.kanban-card:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.kanban-card h4 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 14px;
}

.kanban-card p {
  margin: 0 0 10px 0;
  color: #606266;
  font-size: 12px;
  line-height: 1.4;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.created-date {
  color: #909399;
  font-size: 11px;
}

.calendar-view {
  background: white;
  border-radius: 8px;
  padding: 20px;
}

.calendar-header {
  margin-bottom: 20px;
  text-align: center;
}

.calendar-content h3 {
  margin-bottom: 15px;
  color: #303133;
}

.no-tasks {
  text-align: center;
  padding: 40px;
  color: #909399;
}

.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.task-item {
  background: #f5f7fa;
  border-radius: 6px;
  padding: 15px;
  border-left: 4px solid #409EFF;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.task-header h4 {
  margin: 0;
  color: #303133;
  font-size: 16px;
}

.task-item p {
  margin: 0 0 10px 0;
  color: #606266;
  line-height: 1.4;
}

.task-footer {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}

/* 确保 Element Plus 组件可以点击 */
.el-button,
.el-input,
.el-select,
.el-dialog {
  position: relative;
  z-index: 10;
}
</style>