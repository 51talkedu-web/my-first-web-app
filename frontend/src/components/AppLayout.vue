<template>
  <div class="min-h-screen bg-gradient-to-br from-pink-50 to-rose-100" style="pointer-events: auto;">
    <!-- 顶部搜索栏 -->
    <header class="bg-white/80 backdrop-blur-sm border-b border-pink-200 sticky top-0 z-40">
      <div class="px-6 py-4">
        <div class="flex items-center justify-between">
          <!-- Logo -->
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 bg-gradient-to-r from-pink-500 to-rose-500 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>

          </div>

          <!-- 搜索区域 -->
          <div class="flex-1 max-w-2xl mx-8">
            <div class="flex gap-3">
              <div class="relative flex-1">
                <input
                  ref="searchInput"
                  v-model="searchQuery"
                  type="text"
                  placeholder="搜索笔记... (Ctrl+K)"
                  class="w-full pl-10 pr-12 py-2 border border-pink-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white/70 backdrop-blur-sm"
                  @keyup.enter="handleSearch"
                  @keydown.esc="clearSearch"
                />
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg class="h-5 w-5 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <!-- 搜索/清空按钮 -->
                <div class="absolute inset-y-0 right-0 flex items-center">
                  <!-- 清空按钮 -->
                  <button
                    v-if="searchQuery.trim() && !searching"
                    @click="clearSearch"
                    class="mr-1 p-1 text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
                    title="清空搜索"
                  >
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  <!-- 搜索按钮 -->
                  <button
                    @click="handleSearch"
                    :disabled="searching"
                    class="pr-3 flex items-center text-pink-500 hover:text-pink-600 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="搜索"
                  >
                    <svg v-if="!searching" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <svg v-else class="h-4 w-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                </div>
              </div>
              



            </div>
            
            <!-- 搜索结果状态 -->
            <div v-if="searchQuery.trim() || notesStore.searchResults?.length" class="mt-2 text-sm text-pink-600">
              <div v-if="searching" class="flex items-center gap-2">
                <svg class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>搜索中...</span>
              </div>
              <div v-else-if="notesStore.searchResults?.length" class="flex items-center gap-2">
                <svg class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>找到 {{ notesStore.searchResults.length }} 条相关笔记</span>
              </div>
              <div v-else-if="searchQuery.trim()" class="flex items-center gap-2 text-gray-500">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <span>未找到相关笔记</span>
              </div>
            </div>
          </div>

          <!-- 右侧新建按钮 -->
          <button
            @click="startCreate"
            class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:from-pink-600 hover:to-rose-600 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            新建笔记
          </button>
        </div>
      </div>
    </header>

    <div class="flex h-[calc(100vh-80px)]">
        <!-- 左侧边栏 -->
        <aside 
          :class="currentPage === 'pomodoro' ? 'w-full' : 'w-1/3'" 
          class="backdrop-blur-sm border-r border-pink-200 overflow-y-auto" 
          :style="{ 
            borderRight: currentPage === 'pomodoro' ? 'none' : '', 
            backgroundColor: currentPage === 'pomodoro' ? getCurrentTheme().background : 'rgba(255, 255, 255, 0.6)'
          }">
        <div class="p-4">
          <!-- 导航按钮 -->
          <div class="grid grid-cols-5 gap-2 mb-4">
            <button
              @click="currentPage = 'notes'"
              :class="{
                'bg-gradient-to-r from-pink-500 to-rose-500 text-white': currentPage === 'notes',
                'bg-white/70 text-pink-700 hover:bg-pink-50': currentPage !== 'notes'
              }"
              class="flex flex-col items-center justify-center gap-1 px-2 py-3 rounded-lg border border-pink-200 transition-all duration-200"
            >
              <div class="w-5 h-5 flex items-center justify-center">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <span class="text-xs font-medium">笔记</span>
            </button>
            <button
              @click="currentPage = 'todos'"
              :class="{
                'bg-gradient-to-r from-pink-500 to-rose-500 text-white': currentPage === 'todos',
                'bg-white/70 text-pink-700 hover:bg-pink-50': currentPage !== 'todos'
              }"
              class="flex flex-col items-center justify-center gap-1 px-2 py-3 rounded-lg border border-pink-200 transition-all duration-200"
            >
              <div class="w-5 h-5 flex items-center justify-center">
                 <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                 </svg>
               </div>
              <span class="text-xs font-medium">待办</span>
            </button>
            <button
              @click="currentPage = 'pomodoro'"
              :class="{
                'bg-gradient-to-r from-pink-500 to-rose-500 text-white': currentPage === 'pomodoro',
                'bg-white/70 text-pink-700 hover:bg-pink-50': currentPage !== 'pomodoro'
              }"
              class="flex flex-col items-center justify-center gap-1 px-2 py-3 rounded-lg border border-pink-200 transition-all duration-200"
            >
              <div class="w-5 h-5 flex items-center justify-center">
                 <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                 </svg>
               </div>
              <span class="text-xs font-medium">番茄钟</span>
            </button>
            <button
              @click="currentPage = 'ai-chat'"
              :class="{
                'bg-gradient-to-r from-pink-500 to-rose-500 text-white': currentPage === 'ai-chat',
                'bg-white/70 text-pink-700 hover:bg-pink-50': currentPage !== 'ai-chat'
              }"
              class="flex flex-col items-center justify-center gap-1 px-2 py-3 rounded-lg border border-pink-200 transition-all duration-200"
            >
              <div class="w-5 h-5 flex items-center justify-center">
                 <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                 </svg>
               </div>
              <span class="text-xs font-medium">AI对话</span>
            </button>
            <router-link
              to="/projects"
              :class="{
                'bg-gradient-to-r from-pink-500 to-rose-500 text-white': isProjectsPage,
                'bg-white/70 text-pink-700 hover:bg-pink-50': !isProjectsPage
              }"
              class="flex flex-col items-center justify-center gap-1 px-2 py-3 rounded-lg border border-pink-200 transition-all duration-200 relative z-50"
              style="pointer-events: auto; cursor: pointer; text-decoration: none;"
            >
              <div class="w-5 h-5 flex items-center justify-center">
                 <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                 </svg>
               </div>
              <span class="text-xs font-medium">项目管理</span>
            </router-link>
          </div>
          
          <!-- 笔记页面 -->
          <div v-if="currentPage === 'notes'">
            <h2 class="text-lg font-semibold text-pink-800 mb-4">我的笔记</h2>
          
          <!-- 加载状态 -->
          <div v-if="notesStore.isLoading" class="flex items-center justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
          </div>
          
          <!-- 空状态 -->
          <div v-else-if="displayNotes.length === 0" class="text-center py-8">
            <div class="w-16 h-16 mx-auto mb-4 bg-pink-100 rounded-full flex items-center justify-center">
              <svg class="w-8 h-8 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p class="text-pink-600 mb-2">暂无笔记</p>
            <p class="text-pink-400 text-sm">开始创建您的第一篇笔记</p>
          </div>
          
          <!-- 笔记列表 -->
          <div v-else class="space-y-3">
            <div
              v-for="note in displayNotes"
              :key="note.id"
              class="group p-4 bg-white/80 backdrop-blur-sm rounded-lg border transition-all duration-200 cursor-pointer"
              :class="{
                'border-pink-300 shadow-md bg-pink-50/80': selectedNoteId === note.id,
                'border-pink-100 hover:border-pink-300 hover:shadow-md': selectedNoteId !== note.id
              }"
              @click="selectNote(note)"
            >
              <div class="flex items-start justify-between">
                <div class="flex-1 min-w-0">
                  <h3 class="font-medium text-pink-900 truncate group-hover:text-pink-700">
                    {{ note.title || '无标题' }}
                  </h3>
                  <p class="text-sm text-pink-600 mt-1 line-clamp-2">
                    {{ (note.content && note.content.length > 0) ? note.content.substring(0, 100) + (note.content.length > 100 ? '...' : '') : '暂无内容' }}
                  </p>
                  <div class="flex items-center gap-2 mt-2">
                    <span class="text-xs text-pink-400">
                      {{ formatDate(note.updated_at) }}
                    </span>
                    <div v-if="note.tags && note.tags.length > 0" class="flex gap-1">
                      <span
                        v-for="tag in note.tags.slice(0, 2)"
                        :key="tag"
                        class="px-2 py-0.5 text-xs bg-pink-100 text-pink-700 rounded-full"
                      >
                        {{ tag }}
                      </span>
                      <span v-if="note.tags.length > 2" class="text-xs text-pink-400">
                        +{{ note.tags.length - 2 }}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  @click.stop="handleDeleteNote(note.id)"
                  class="opacity-0 group-hover:opacity-100 p-1 text-pink-400 hover:text-red-500 transition-all duration-200"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
          </div>
          
          <!-- 待办事项页面 -->
          <div v-if="currentPage === 'todos'">
            <h2 class="text-lg font-semibold text-pink-800 mb-4">待办事项</h2>
            
            <!-- 添加新待办 -->
            <div class="mb-4">
              <div class="flex gap-2">
                <input
                  v-model="newTodoText"
                  type="text"
                  placeholder="添加新的待办事项..."
                  class="flex-1 px-3 py-2 border border-pink-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white/70 backdrop-blur-sm"
                  @keyup.enter="addTodo"
                />
                <button
                  @click="addTodo"
                  class="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:from-pink-600 hover:to-rose-600 focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all duration-200"
                >
                  添加
                </button>
              </div>
            </div>
            
            <!-- 待办列表 -->
            <div class="space-y-2">
              <div
                 v-for="(todo, index) in todos"
                 :key="index"
                 class="flex items-center gap-3 p-3 bg-white/80 backdrop-blur-sm rounded-lg border transition-all duration-200 cursor-pointer"
                 :class="{
                   'border-pink-300 shadow-md bg-pink-50/80': selectedTodoIndex === index,
                   'border-pink-100 hover:border-pink-300': selectedTodoIndex !== index
                 }"
                 @click="selectTodo(todo, index)"
               >
                <input
                  type="checkbox"
                  v-model="todo.completed"
                  class="w-4 h-4 text-pink-600 bg-gray-100 border-gray-300 rounded focus:ring-pink-500 focus:ring-2"
                />
                <span
                  :class="{
                    'line-through text-pink-400': todo.completed,
                    'text-pink-800': !todo.completed
                  }"
                  class="flex-1"
                >
                  {{ todo.text }}
                </span>
                <button
                  @click="removeTodo(index)"
                  class="p-1 text-pink-400 hover:text-red-500 transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
              
              <!-- 空状态 -->
              <div v-if="todos.length === 0" class="text-center py-8">
                <div class="w-16 h-16 mx-auto mb-4 bg-pink-100 rounded-full flex items-center justify-center">
                  <svg class="w-8 h-8 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <p class="text-pink-600 mb-2">暂无待办事项</p>
                <p class="text-pink-400 text-sm">添加您的第一个待办事项</p>
              </div>
            </div>
          </div>
          
          <!-- 番茄钟页面 -->
          <div v-if="currentPage === 'pomodoro'" class="h-full flex flex-col">
            <!-- 页面标题 -->
            <div class="text-center mb-6">
              <h2 
                class="text-3xl font-bold mb-3"
                :style="{ color: getCurrentTheme().text }"
              >🍅 番茄钟</h2>
              <p 
                class="text-base"
                :style="{ color: getCurrentTheme().primary }"
              >专注工作，高效休息</p>
            </div>
            
            <!-- 主计时器区域 -->
            <div 
              class="backdrop-blur-sm rounded-2xl p-8 mb-6 shadow-lg flex-1 flex flex-col justify-center"
              :style="{ 
                backgroundColor: getCurrentTheme().secondary + '80', 
                borderColor: getCurrentTheme().primary + '40',
                border: '1px solid'
              }"
            >
              <!-- 计时器显示 -->
              <div class="text-center mb-8">
                <div class="relative inline-block">
                  <!-- 外圈进度环 -->
                  <svg class="w-80 h-80 transform -rotate-90" viewBox="0 0 200 200">
                    <!-- 背景圆环 -->
                    <circle
                      cx="100"
                      cy="100"
                      r="90"
                      stroke="#f3f4f6"
                      stroke-width="12"
                      fill="none"
                    />
                    <!-- 进度圆环 -->
                    <circle
                      cx="100"
                      cy="100"
                      r="90"
                      :stroke="getCurrentTheme().primary"
                      stroke-width="12"
                      fill="none"
                      stroke-linecap="round"
                      :stroke-dasharray="565.48"
                      :stroke-dashoffset="565.48 - (565.48 * getProgress())"
                      class="transition-all duration-1000 ease-in-out"
                    />
                  </svg>
                  
                  <!-- 中心内容 -->
                  <div class="absolute inset-0 flex flex-col items-center justify-center">
                    <div 
                      class="text-5xl font-bold mb-3"
                      :style="{ color: getCurrentTheme().primary }"
                    >
                      {{ formatTime(timeLeft) }}
                    </div>
                    
                    <div class="mb-2">
                      <span 
                        class="text-base font-medium px-4 py-2 rounded-full shadow-sm"
                        :style="{ backgroundColor: getCurrentTheme().secondary, color: getCurrentTheme().text }"
                      >
                        {{ isBreak ? '🌸 休息时间' : '💼 工作时间' }}
                      </span>
                    </div>
                    
                    <div 
                      class="text-sm font-medium"
                      :style="{ color: getCurrentTheme().primary }"
                    >
                      第 {{ currentSession }} 个番茄钟
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- 控制按钮 -->
              <div class="flex justify-center gap-4">
                <button
                  @click="toggleTimer"
                  :style="{ backgroundColor: getCurrentTheme().primary }"
                  class="flex items-center gap-2 px-8 py-3 text-white rounded-xl hover:opacity-90 focus:outline-none focus:ring-4 focus:ring-offset-2 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 text-base font-semibold"
                  :class="{ 'focus:ring-pink-300': selectedTheme === 'pink' }"
                >
                  <svg v-if="!isRunning" class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                  <svg v-else class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                  </svg>
                  <span>{{ isRunning ? '暂停' : '开始' }}</span>
                </button>
                
                <button
                  @click="resetTimer"
                  class="flex items-center gap-2 px-6 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600 focus:outline-none focus:ring-4 focus:ring-gray-300 focus:ring-offset-2 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 text-base font-semibold"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span>重置</span>
                </button>
              </div>
            </div>
            
            <!-- 主题配色选择 -->
            <div 
              class="backdrop-blur-sm rounded-2xl p-6 mb-6 shadow-lg"
              :style="{ 
                backgroundColor: getCurrentTheme().secondary + '80', 
                borderColor: getCurrentTheme().primary + '40',
                border: '1px solid'
              }"
            >
              <h3 
                class="text-lg font-semibold mb-4 flex items-center gap-2"
                :style="{ color: getCurrentTheme().text }"
              >
                🎨 主题配色
              </h3>
              <div class="grid grid-cols-4 gap-4">
                <button
                  v-for="theme in pomodoroThemes"
                  :key="theme.name"
                  @click="selectedTheme = theme.name"
                  :class="{
                    'ring-4 ring-offset-2 scale-110': selectedTheme === theme.name,
                    'hover:scale-105': selectedTheme !== theme.name
                  }"
                  :style="{ backgroundColor: theme.primary, ringColor: theme.primary }"
                  class="w-14 h-14 rounded-full transition-all duration-300 shadow-lg hover:shadow-xl relative group"
                  :title="theme.name"
                >
                  <div v-if="selectedTheme === theme.name" class="absolute inset-0 flex items-center justify-center">
                    <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                    </svg>
                  </div>
                  <!-- 悬浮提示 -->
                  <div class="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-sm px-3 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none capitalize">
                    {{ theme.name }}
                  </div>
                </button>
              </div>
            </div>
            
            <!-- 设置选项 -->
            <div 
              class="backdrop-blur-sm rounded-2xl p-6 shadow-lg"
              :style="{ 
                backgroundColor: getCurrentTheme().secondary + '80', 
                borderColor: getCurrentTheme().primary + '40',
                border: '1px solid'
              }"
            >
              <h3 
                class="text-lg font-semibold mb-4 flex items-center gap-2"
                :style="{ color: getCurrentTheme().text }"
              >
                ⚙️ 时间设置
              </h3>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label 
                    class="block text-base font-semibold mb-3 flex items-center gap-2"
                    :style="{ color: getCurrentTheme().text }"
                  >
                    💼 工作时长
                  </label>
                  <div class="relative">
                    <input
                      v-model.number="workDuration"
                      type="number"
                      min="1"
                      max="60"
                      class="w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-4 bg-white/90 backdrop-blur-sm text-center font-semibold text-lg transition-all duration-200"
                      :class="{ 'opacity-50 cursor-not-allowed': isRunning }"
                      :style="{ 
                        borderColor: getCurrentTheme().primary + '40',
                        '--tw-ring-color': getCurrentTheme().primary + '60'
                      }"
                      :disabled="isRunning"
                    />
                    <span 
                      class="absolute right-3 top-1/2 transform -translate-y-1/2 font-medium text-sm"
                      :style="{ color: getCurrentTheme().primary }"
                    >分钟</span>
                  </div>
                </div>
                
                <div>
                  <label 
                    class="block text-base font-semibold mb-3 flex items-center gap-2"
                    :style="{ color: getCurrentTheme().text }"
                  >
                    🌸 休息时长
                  </label>
                  <div class="relative">
                    <input
                      v-model.number="breakDuration"
                      type="number"
                      min="1"
                      max="30"
                      class="w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-4 bg-white/90 backdrop-blur-sm text-center font-semibold text-lg transition-all duration-200"
                      :class="{ 'opacity-50 cursor-not-allowed': isRunning }"
                      :style="{ 
                        borderColor: getCurrentTheme().primary + '40',
                        '--tw-ring-color': getCurrentTheme().primary + '60'
                      }"
                      :disabled="isRunning"
                    />
                    <span 
                      class="absolute right-3 top-1/2 transform -translate-y-1/2 font-medium text-sm"
                      :style="{ color: getCurrentTheme().primary }"
                    >分钟</span>
                  </div>
                </div>
              </div>
              
              <!-- 快捷设置 -->
              <div 
                class="mt-6 pt-4 border-t"
                :style="{ borderColor: getCurrentTheme().primary + '40' }"
              >
                <p 
                  class="text-base mb-3 font-medium"
                  :style="{ color: getCurrentTheme().primary }"
                >⚡ 快捷设置</p>
                <div class="flex gap-3 flex-wrap">
                  <button
                    @click="setQuickTime(25, 5)"
                    :disabled="isRunning"
                    class="px-4 py-2 text-sm rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                    :style="{ 
                      backgroundColor: getCurrentTheme().secondary, 
                      color: getCurrentTheme().text 
                    }"
                  >
                    经典 25/5
                  </button>
                  <button
                    @click="setQuickTime(45, 15)"
                    :disabled="isRunning"
                    class="px-4 py-2 text-sm rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                    :style="{ 
                      backgroundColor: getCurrentTheme().secondary, 
                      color: getCurrentTheme().text 
                    }"
                  >
                    长时 45/15
                  </button>
                  <button
                    @click="setQuickTime(15, 3)"
                    :disabled="isRunning"
                    class="px-4 py-2 text-sm rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                    :style="{ 
                      backgroundColor: getCurrentTheme().secondary, 
                      color: getCurrentTheme().text 
                    }"
                  >
                    短时 15/3
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- AI对话页面 -->
        <div v-if="currentPage === 'ai-chat'" class="h-full flex flex-col">
          <div class="p-4">
            <h2 class="text-lg font-semibold text-pink-800 mb-4 flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              AI对话
            </h2>
            
            <!-- 对话列表 -->
            <div class="space-y-2 mb-4">
              <div class="flex items-center justify-between mb-3">
                <span class="text-sm text-pink-600 font-medium">对话列表</span>
                <button 
                  @click="createNewChat"
                  class="px-3 py-1 text-xs bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors"
                >
                  新建对话
                </button>
              </div>
              
              <!-- 对话历史列表 -->
              <div class="space-y-2 max-h-40 overflow-y-auto">
                <div 
                  v-for="chat in chatList" 
                  :key="chat.id"
                  @click="selectChat(chat.id)"
                  :class="{
                    'bg-pink-100 border-pink-300': selectedChatId === chat.id,
                    'bg-white/70 border-pink-200 hover:bg-pink-50': selectedChatId !== chat.id
                  }"
                  class="p-3 rounded-lg border cursor-pointer transition-colors"
                >
                  <div class="flex items-center justify-between">
                    <div class="flex-1 min-w-0">
                      <h4 class="text-sm font-medium text-pink-800 truncate">{{ chat.title }}</h4>
                      <p class="text-xs text-pink-600 mt-1">{{ formatTime(chat.updatedAt) }}</p>
                    </div>
                    <button 
                      @click.stop="deleteChat(chat.id)"
                      class="ml-2 p-1 text-pink-400 hover:text-pink-600 transition-colors"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
              
              <!-- 空状态 -->
              <div v-if="chatList.length === 0" class="text-center py-8">
                <div class="w-16 h-16 mx-auto mb-4 bg-pink-100 rounded-full flex items-center justify-center">
                  <svg class="w-8 h-8 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <p class="text-pink-600 text-sm">暂无对话记录</p>
                <p class="text-pink-500 text-xs mt-1">点击"新建对话"开始与AI聊天</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- 右侧主内容区域 -->
      <main v-if="currentPage !== 'pomodoro' && currentPage !== 'ai-chat' && !isProjectsPage" class="flex-1 bg-white/40 backdrop-blur-sm overflow-y-auto">
        <div class="h-full">
          <!-- 待办事项详情视图 -->
          <div v-if="selectedTodo && currentPage === 'todos'" class="h-full p-6">
            <div class="bg-white/80 backdrop-blur-sm rounded-lg border border-pink-200 h-full p-6">
              <div class="flex items-center justify-between mb-6">
                <h1 class="text-2xl font-bold text-pink-900">待办事项详情</h1>
                <div class="flex items-center gap-2">
                  <span class="text-sm text-pink-600">状态：</span>
                  <span :class="{
                    'text-green-600 font-medium': selectedTodo.completed,
                    'text-orange-600 font-medium': !selectedTodo.completed
                  }">
                    {{ selectedTodo.completed ? '已完成' : '进行中' }}
                  </span>
                </div>
              </div>
              
              <!-- 待办内容 -->
              <div class="mb-6">
                <h3 class="text-lg font-semibold text-pink-800 mb-3">任务内容</h3>
                <div class="p-4 bg-pink-50/50 rounded-lg border border-pink-100">
                  <p class="text-gray-700 text-lg leading-relaxed">{{ selectedTodo.text }}</p>
                </div>
              </div>
              
              <!-- 操作按钮 -->
              <div class="flex gap-3">
                <button
                  @click="todos[selectedTodo.index].completed = !todos[selectedTodo.index].completed; selectedTodo.completed = !selectedTodo.completed"
                  :class="{
                    'bg-green-500 hover:bg-green-600': !selectedTodo.completed,
                    'bg-orange-500 hover:bg-orange-600': selectedTodo.completed
                  }"
                  class="px-4 py-2 text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2"
                >
                  {{ selectedTodo.completed ? '标记为未完成' : '标记为已完成' }}
                </button>
                <button
                  @click="removeTodo(selectedTodo.index)"
                  class="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                >
                  删除待办
                </button>
              </div>
            </div>
          </div>
          
          <!-- 笔记详情视图 -->
          <div v-else-if="selectedNote && currentPage === 'notes'" class="h-full p-6">
            <div class="bg-white/80 backdrop-blur-sm rounded-lg border border-pink-200 h-full p-6">
              <div class="flex items-center justify-between mb-6">
                <h1 class="text-2xl font-bold text-pink-900">{{ selectedNote.title || '无标题' }}</h1>
                <div class="flex items-center gap-2 text-sm text-pink-600">
                  <span>{{ formatDate(selectedNote.updated_at) }}</span>
                  <button
                    @click="editNote(selectedNote)"
                    class="px-3 py-1 bg-pink-100 hover:bg-pink-200 text-pink-700 rounded-md transition-colors"
                  >
                    编辑
                  </button>
                </div>
              </div>
              
              <!-- 标签 -->
              <div v-if="selectedNote.tags && selectedNote.tags.length > 0" class="mb-4">
                <div class="flex flex-wrap gap-2">
                  <span
                    v-for="tag in selectedNote.tags"
                    :key="tag"
                    class="inline-flex items-center px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-sm font-medium"
                  >
                    <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    {{ tag }}
                  </span>
                </div>
              </div>
              
              <!-- 内容 -->
              <div class="prose prose-pink max-w-none">
                <div class="whitespace-pre-wrap text-gray-700 leading-relaxed rich-text-content" v-html="formatRichText(selectedNote.content || '暂无内容')">
                </div>
              </div>
            </div>
          </div>
          
          <!-- 新建笔记视图 -->
          <div v-else-if="showCreateForm" class="h-full p-6">
            <div class="bg-white/80 backdrop-blur-sm rounded-lg border border-pink-200 h-full p-6">
              <div class="flex items-center justify-between mb-6">
                <h1 class="text-2xl font-bold text-pink-900">新建笔记</h1>
                <button
                  @click="cancelCreate"
                  class="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors"
                >
                  取消
                </button>
              </div>
              
              <div class="space-y-4 h-full">
                <div>
                  <input
                    v-model="newNote.title"
                    type="text"
                    placeholder="请输入标题..."
                    class="w-full px-4 py-2 border border-pink-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  />
                </div>
                
                <div class="flex-1">
                   <!-- 富文本编辑器工具栏 -->
                   <div class="border border-pink-200 rounded-t-lg bg-gray-50 p-2">
                     <div class="flex items-center gap-2 flex-wrap">
                       <!-- 字体大小 -->
                       <select 
                         v-model="editorSettings.fontSize"
                         @change="applyFontSize"
                         class="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-pink-500"
                       >
                         <option value="12px">小号</option>
                         <option value="14px">正常</option>
                         <option value="16px">大号</option>
                         <option value="18px">特大</option>
                       </select>
                       
                       <!-- 字体样式 -->
                       <div class="flex gap-1">
                         <button
                           @click="toggleBold"
                           :class="{'bg-pink-200': editorSettings.bold}"
                           class="px-2 py-1 border border-gray-300 rounded text-sm hover:bg-gray-100 focus:outline-none"
                         >
                           <strong>B</strong>
                         </button>
                         <button
                           @click="toggleItalic"
                           :class="{'bg-pink-200': editorSettings.italic}"
                           class="px-2 py-1 border border-gray-300 rounded text-sm hover:bg-gray-100 focus:outline-none"
                         >
                           <em>I</em>
                         </button>
                         <button
                           @click="toggleUnderline"
                           :class="{'bg-pink-200': editorSettings.underline}"
                           class="px-2 py-1 border border-gray-300 rounded text-sm hover:bg-gray-100 focus:outline-none"
                         >
                           <u>U</u>
                         </button>
                       </div>
                       
                       <!-- 表情包 -->
                       <div class="relative">
                         <button
                           @click="showEmojiPicker = !showEmojiPicker"
                           class="px-2 py-1 border border-gray-300 rounded text-sm hover:bg-gray-100 focus:outline-none"
                         >
                           😊
                         </button>
                         <div v-if="showEmojiPicker" class="absolute top-8 left-0 bg-white border border-gray-300 rounded-lg shadow-lg p-2 z-10 grid grid-cols-6 gap-1">
                           <button
                             v-for="emoji in commonEmojis"
                             :key="emoji"
                             @click="insertEmoji(emoji)"
                             class="p-1 hover:bg-gray-100 rounded text-lg"
                           >
                             {{ emoji }}
                           </button>
                         </div>
                       </div>
                       
                       <!-- 图片上传 -->
                       <button
                         @click="triggerImageUpload"
                         class="px-2 py-1 border border-gray-300 rounded text-sm hover:bg-gray-100 focus:outline-none flex items-center gap-1"
                       >
                         <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                         </svg>
                         图片
                       </button>
                       <input
                         ref="imageInput"
                         type="file"
                         accept="image/*"
                         @change="handleImageUpload"
                         class="hidden"
                       />
                       

                     </div>
                   </div>
                   
                   <!-- 内容编辑区域 -->
                   <div class="relative">
                     <textarea
                       ref="contentEditor"
                       v-model="newNote.content"
                       placeholder="请输入内容..."
                       :style="editorStyle"
                       class="w-full h-80 px-4 py-2 border-l border-r border-b border-pink-200 rounded-b-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
                     ></textarea>
                     
                     <!-- 浮动AI润色按钮 -->
                     <div v-if="newNote.content.trim()" class="absolute bottom-3 right-3">
                       <!-- 润色提示 -->
                       <div v-if="showPolishTip && newNote.content.length > 10" class="absolute bottom-full right-0 mb-2 px-3 py-2 bg-purple-600 text-white text-xs rounded-lg shadow-lg whitespace-nowrap animate-pulse">
                         💡 点击使用AI智能润色
                         <div class="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-purple-600"></div>
                       </div>
                       
                       <button
                         @click="polishContent"
                         :disabled="polishing"
                         class="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm rounded-lg hover:from-purple-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                       >
                         <span v-if="polishing" class="flex items-center gap-2">
                           <svg class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                           </svg>
                           润色中...
                         </span>
                         <span v-else class="flex items-center gap-2">
                           <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                           </svg>
                           AI智能润色
                         </span>
                       </button>
                     </div>
                   </div>
                 </div>
                
                <!-- 标签区域 -->
                 <div class="space-y-2">
                   <div class="flex items-center justify-between">
                     <label class="text-sm font-medium text-pink-800">标签</label>
                     <button
                       @click="generateTags"
                       :disabled="!newNote.content.trim() || generatingTags"
                       class="px-3 py-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm rounded-md hover:from-blue-600 hover:to-purple-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 transition-all duration-200"
                     >
                       <span v-if="generatingTags" class="flex items-center gap-1">
                         <svg class="w-3 h-3 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                         </svg>
                         生成中...
                       </span>
                       <span v-else class="flex items-center gap-1">
                         <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                         </svg>
                         AI生成标签
                       </span>
                     </button>
                   </div>
                   
                   <div class="relative">
                     <div class="flex flex-wrap gap-2 min-h-[2rem] p-2 border border-pink-200 rounded-lg bg-pink-50/50">
                       <span
                         v-for="(tag, index) in newNote.tags"
                         :key="index"
                         class="inline-flex items-center gap-1 px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-sm"
                       >
                         {{ tag }}
                         <button
                           @click="removeTag(index)"
                           class="hover:bg-pink-200 rounded-full p-0.5 transition-colors"
                         >
                           <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                           </svg>
                         </button>
                       </span>
                       <input
                         v-model="tagInput"
                         @keydown.enter.prevent="addTag"
                         @keydown="handleTagInput"
                         @focus="showTagTip = false"
                         placeholder="输入标签后按回车或逗号添加"
                         class="flex-1 min-w-[120px] bg-transparent border-none outline-none text-sm placeholder-pink-400"
                       />
                     </div>
                     
                     <!-- 标签使用提示 -->
                     <div v-if="showTagTip && newNote.tags.length === 0" class="absolute top-full left-2 mt-1 px-2 py-1 bg-blue-500 text-white text-xs rounded shadow-lg whitespace-nowrap z-10">
                       💡 输入标签后按回车键添加，或点击"AI生成标签"自动生成
                       <div class="absolute bottom-full left-4 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-blue-500"></div>
                     </div>
                   </div>
                 </div>
                 
                 <div class="flex justify-end gap-3">
                   <button
                     @click="cancelCreate"
                     class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                   >
                     取消
                   </button>
                   <button
                     @click="saveNote"
                     :disabled="!newNote.title.trim() || saving"
                     class="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:from-pink-600 hover:to-rose-600 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 disabled:opacity-50 transition-all duration-200"
                   >
                     {{ saving ? '保存中...' : '保存' }}
                   </button>
                 </div>
              </div>
            </div>
          </div>
          
          <!-- 默认欢迎界面 -->
          <div v-else class="h-full flex items-center justify-center">
            <div class="text-center">
              <div class="w-24 h-24 mx-auto mb-6 bg-pink-100 rounded-full flex items-center justify-center">
                <svg v-if="currentPage === 'notes'" class="w-12 h-12 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <svg v-else class="w-12 h-12 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </div>
              <h2 class="text-xl font-semibold text-pink-800 mb-2">
                {{ currentPage === 'notes' ? '欢迎使用AI智能记事本' : '欢迎使用待办事项管理' }}
              </h2>
              <p class="text-pink-600 mb-6">
                {{ currentPage === 'notes' ? '点击左侧笔记查看详情，或点击右上角新建笔记' : '点击左侧待办事项查看详情，或在上方添加新的待办事项' }}
              </p>
              <button
                v-if="currentPage === 'notes'"
                @click="startCreate"
                class="px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:from-pink-600 hover:to-rose-600 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                开始创建笔记
              </button>
            </div>
          </div>
        </div>
      </main>
      
      <!-- AI对话右侧聊天界面 -->
      <main v-if="currentPage === 'ai-chat'" class="flex-1 bg-white/40 backdrop-blur-sm overflow-hidden flex flex-col">
        <div v-if="selectedChatId" class="h-full flex flex-col">
          <!-- 聊天头部 -->
          <div class="bg-white/80 backdrop-blur-sm border-b border-pink-200 p-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 class="font-semibold text-pink-900">{{ getCurrentChat()?.title || 'AI助手' }}</h3>
                  <p class="text-xs text-pink-600">智能对话助手</p>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <!-- 模型选择下拉菜单 -->
                <select 
                  v-model="selectedModel"
                  class="px-3 py-1 text-sm border border-pink-200 rounded-lg bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent text-pink-900"
                >
                  <option v-for="model in availableModels" :key="model.id" :value="model.id">
                    {{ model.name }}
                  </option>
                </select>
                <button 
                @click="clearCurrentChat"
                class="p-2 text-pink-400 hover:text-pink-600 hover:bg-pink-50 rounded-lg transition-colors"
                title="清空对话"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
              </div>
            </div>
          </div>
          
          <!-- 消息列表 -->
          <div class="flex-1 overflow-y-auto p-4 space-y-4">
            <div 
              v-for="message in getCurrentMessages()" 
              :key="message.id"
              :class="{
                'flex justify-end': message.role === 'user',
                'flex justify-start': message.role === 'assistant'
              }"
            >
              <div 
                :class="{
                  'bg-pink-500 text-white': message.role === 'user',
                  'bg-white/80 text-pink-900 border border-pink-200': message.role === 'assistant'
                }"
                class="max-w-[70%] px-4 py-2 rounded-lg backdrop-blur-sm"
              >
                <div class="text-sm whitespace-pre-wrap">{{ message.content }}</div>
                <div class="text-xs opacity-70 mt-1">{{ formatTime(message.timestamp) }}</div>
              </div>
            </div>
            
            <!-- 加载状态 -->
            <div v-if="isAiTyping" class="flex justify-start">
              <div class="bg-white/80 border border-pink-200 px-4 py-2 rounded-lg backdrop-blur-sm">
                <div class="flex items-center gap-2 text-pink-600">
                  <div class="flex space-x-1">
                    <div class="w-2 h-2 bg-pink-400 rounded-full animate-bounce"></div>
                    <div class="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
                    <div class="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
                  </div>
                  <span class="text-xs">AI正在思考...</span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 输入区域 -->
          <div class="bg-white/80 backdrop-blur-sm border-t border-pink-200 p-4">
            <div class="flex gap-3">
              <div class="flex-1 relative">
                <textarea
                  v-model="currentMessage"
                  @keydown.enter.prevent="handleSendMessage"
                  placeholder="输入消息... (Enter发送)"
                  class="w-full px-4 py-3 border border-pink-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none bg-white/70 backdrop-blur-sm"
                  rows="1"
                  :disabled="isAiTyping"
                ></textarea>
              </div>
              <button
                @click="handleSendMessage"
                :disabled="!currentMessage.trim() || isAiTyping"
                class="px-4 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:from-pink-600 hover:to-rose-600 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        
        <!-- 未选择对话时的空状态 -->
        <div v-else class="h-full flex items-center justify-center">
          <div class="text-center">
            <div class="w-24 h-24 mx-auto mb-6 bg-pink-100 rounded-full flex items-center justify-center">
              <svg class="w-12 h-12 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-pink-800 mb-2">开始AI对话</h3>
            <p class="text-pink-600 mb-4">选择一个对话或创建新对话开始聊天</p>
            <button 
              @click="createNewChat"
              class="px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:from-pink-600 hover:to-rose-600 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              创建新对话
            </button>
          </div>
        </div>
      </main>
      
      <!-- 路由内容区域 -->
      <main v-if="isProjectsPage" class="flex-1 bg-white/40 backdrop-blur-sm overflow-y-auto">
        <slot></slot>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useNotesStore } from '@/stores/notes'
import { useAppStore } from '@/stores/app'


const notesStore = useNotesStore()
const appStore = useAppStore()

// 响应式数据
const searchQuery = ref('')
const searching = ref(false)
const searchInput = ref<HTMLInputElement | null>(null)
const selectedNoteId = ref<string | null>(null)
const selectedNote = ref<any>(null)
const showCreateForm = ref(false)
const newNote = ref({
  title: '',
  content: '',
  tags: []
})
const polishing = ref(false)
const saving = ref(false)
const showEmojiPicker = ref(false)
const generatingTags = ref(false)
const tagInput = ref('')
const showPolishTip = ref(true)
const showTagTip = ref(true)
const currentPage = ref('notes') // 'notes' | 'todos' | 'pomodoro'
const selectedTodoIndex = ref<number | null>(null)
const selectedTodo = ref<any>(null)
const newTodoText = ref('')
const todos = ref([
  { text: '完成项目文档', completed: false },
  { text: '优化用户界面', completed: true },
  { text: '测试新功能', completed: false }
])

// AI对话相关数据
const chatList = ref([])
const selectedChatId = ref(null)
const currentMessage = ref('')
const isAiTyping = ref(false)
const selectedModel = ref('claude') // 默认选择Claude模型
const availableModels = ref([
  { id: 'claude', name: 'Claude 3.5 Sonnet', endpoint: '/api/ai/chat' },
  { id: 'kimi', name: 'Kimi', endpoint: '/api/ai/chat/kimi' }
])

// 番茄钟相关数据
const timeLeft = ref(25 * 60) // 默认25分钟，以秒为单位
const isRunning = ref(false)
const isBreak = ref(false)
const currentSession = ref(1)
const workDuration = ref(25) // 工作时长（分钟）
const breakDuration = ref(5) // 休息时长（分钟）
const selectedTheme = ref('pink')
const timerInterval = ref<number | null>(null)

// 番茄钟主题配色
const pomodoroThemes = ref([
  {
    name: 'pink',
    primary: '#ec4899',
    secondary: '#fce7f3',
    background: '#fdf2f8',
    text: '#831843'
  },
  {
    name: 'blue',
    primary: '#3b82f6',
    secondary: '#dbeafe',
    background: '#eff6ff',
    text: '#1e3a8a'
  },
  {
    name: 'green',
    primary: '#10b981',
    secondary: '#d1fae5',
    background: '#ecfdf5',
    text: '#064e3b'
  },
  {
    name: 'purple',
    primary: '#8b5cf6',
    secondary: '#e9d5ff',
    background: '#f3e8ff',
    text: '#581c87'
  },
  {
    name: 'orange',
    primary: '#f59e0b',
    secondary: '#fed7aa',
    background: '#fff7ed',
    text: '#9a3412'
  },
  {
    name: 'red',
    primary: '#ef4444',
    secondary: '#fecaca',
    background: '#fef2f2',
    text: '#991b1b'
  },
  {
    name: 'teal',
    primary: '#14b8a6',
    secondary: '#ccfbf1',
    background: '#f0fdfa',
    text: '#134e4a'
  },
  {
    name: 'indigo',
    primary: '#6366f1',
    secondary: '#e0e7ff',
    background: '#eef2ff',
    text: '#3730a3'
  }
])
const editorSettings = ref({
  fontSize: '14px',
  bold: false,
  italic: false,
  underline: false
})
const commonEmojis = ['😊', '😂', '🥰', '😍', '🤔', '👍', '👎', '❤️', '🎉', '🔥', '💡', '✨', '🌟', '⭐', '🎯', '📝', '💯', '🚀', '🎊', '🌈', '🌸', '🌺', '🍀', '🌻']

// 计算属性
const displayNotes = computed(() => {
  const searchResults = notesStore.searchResults || []
  const notes = notesStore.notes || []
  return searchResults.length > 0 ? searchResults : notes
})

const editorStyle = computed(() => {
  return {
    fontSize: editorSettings.value.fontSize,
    fontWeight: editorSettings.value.bold ? 'bold' : 'normal',
    fontStyle: editorSettings.value.italic ? 'italic' : 'normal',
    textDecoration: editorSettings.value.underline ? 'underline' : 'none'
  }
})

// 方法
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

// 待办事项方法
const addTodo = () => {
  if (newTodoText.value.trim()) {
    todos.value.push({
      text: newTodoText.value.trim(),
      completed: false
    })
    newTodoText.value = ''
  }
}

const removeTodo = (index: number) => {
  todos.value.splice(index, 1)
  // 如果删除的是当前选中的待办，清除选中状态
  if (selectedTodoIndex.value === index) {
    selectedTodoIndex.value = null
    selectedTodo.value = null
  } else if (selectedTodoIndex.value !== null && selectedTodoIndex.value > index) {
    // 如果删除的待办在当前选中的前面，需要调整索引
    selectedTodoIndex.value--
  }
}

const selectTodo = (todo: any, index: number) => {
  selectedTodoIndex.value = index
  selectedTodo.value = { ...todo, index }
  // 清除笔记相关的选中状态
  selectedNote.value = null
  selectedNoteId.value = null
  showCreateForm.value = false
}

const selectNote = (note: any) => {
  selectedNoteId.value = note.id
  selectedNote.value = note
  showCreateForm.value = false
}

const startCreate = () => {
  showCreateForm.value = true
  selectedNote.value = null
  selectedNoteId.value = null
  newNote.value = {
    title: '',
    content: '',
    tags: []
  }
  tagInput.value = ''
  generatingTags.value = false
  showPolishTip.value = true
  showTagTip.value = true
}

const cancelCreate = () => {
  showCreateForm.value = false
  newNote.value = {
    title: '',
    content: '',
    tags: []
  }
  tagInput.value = ''
  generatingTags.value = false
  showPolishTip.value = true
  showTagTip.value = true
}

const saveNote = async () => {
  if (!newNote.value.title.trim() || saving.value) return
  
  // 如果没有标签且有内容，自动生成标签
  if ((!newNote.value.tags || newNote.value.tags.length === 0) && newNote.value.content.trim()) {
    await generateTags()
  }
  
  saving.value = true
  try {
    const response = await fetch('http://localhost:8000/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: newNote.value.title,
        content: newNote.value.content,
        tags: newNote.value.tags || []
      })
    })
    
    if (response.ok) {
      await notesStore.fetchNotes()
      cancelCreate()
      appStore.showNotification('笔记保存成功', 'success')
    }
  } catch (error) {
    console.error('保存笔记失败:', error)
    appStore.showNotification('保存失败，请重试', 'error')
  } finally {
    saving.value = false
  }
}

const editNote = (note: any) => {
  newNote.value = {
    title: note.title,
    content: note.content,
    tags: note.tags || []
  }
  showCreateForm.value = true
  selectedNote.value = null
  selectedNoteId.value = null
  tagInput.value = ''
  generatingTags.value = false
  showPolishTip.value = true
  showTagTip.value = false
}

const polishContent = async () => {
  if (!newNote.value.content.trim() || polishing.value) return
  
  // 隐藏提示
  showPolishTip.value = false
  
  polishing.value = true
  
  try {
    const response = await fetch('http://localhost:8000/api/ai/polish', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: newNote.value.content
      })
    })
    
    if (response.ok) {
      const data = await response.json()
      if (data.success && data.data.polished_text) {
        newNote.value.content = data.data.polished_text
        // 显示成功提示
        alert('✨ 润色完成！内容已优化')
      }
    } else {
      console.error('润色失败:', response.statusText)
    }
  } catch (error) {
    console.error('润色请求失败:', error)
  } finally {
    polishing.value = false
  }
}

// 富文本编辑器方法
const applyFontSize = () => {
  // 字体大小已通过计算属性自动应用
}

const toggleBold = () => {
  editorSettings.value.bold = !editorSettings.value.bold
}

const toggleItalic = () => {
  editorSettings.value.italic = !editorSettings.value.italic
}

const toggleUnderline = () => {
  editorSettings.value.underline = !editorSettings.value.underline
}

const insertEmoji = (emoji: string) => {
  const textarea = document.querySelector('textarea[ref="contentEditor"]') as HTMLTextAreaElement
  if (textarea) {
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const text = newNote.value.content
    newNote.value.content = text.substring(0, start) + emoji + text.substring(end)
    
    // 设置光标位置
    nextTick(() => {
      textarea.focus()
      textarea.setSelectionRange(start + emoji.length, start + emoji.length)
    })
  }
  showEmojiPicker.value = false
}

const triggerImageUpload = () => {
  const input = document.querySelector('input[ref="imageInput"]') as HTMLInputElement
  if (input) {
    input.click()
  }
}

const handleImageUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      const imageData = e.target?.result as string
      const imageMarkdown = `![图片](${imageData})`
      
      const textarea = document.querySelector('textarea[ref="contentEditor"]') as HTMLTextAreaElement
      if (textarea) {
        const start = textarea.selectionStart
        const end = textarea.selectionEnd
        const text = newNote.value.content
        newNote.value.content = text.substring(0, start) + imageMarkdown + text.substring(end)
        
        nextTick(() => {
          textarea.focus()
          textarea.setSelectionRange(start + imageMarkdown.length, start + imageMarkdown.length)
        })
      }
    }
    reader.readAsDataURL(file)
  }
}

// 标签管理方法
const addTag = () => {
  const tag = tagInput.value.trim().replace(',', '')
  if (tag && !newNote.value.tags.includes(tag)) {
    newNote.value.tags.push(tag)
    tagInput.value = ''
  }
}

const handleTagInput = (event) => {
  if (event.key === ',' || event.key === '，') {
    event.preventDefault()
    addTag()
  }
}

const removeTag = (index) => {
  newNote.value.tags.splice(index, 1)
}

// AI生成标签
const generateTags = async () => {
  if (!newNote.value.content.trim()) return
  
  generatingTags.value = true
  try {
    const response = await fetch('http://localhost:8000/api/ai/generate-tags', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: newNote.value.content
      })
    })
    
    if (response.ok) {
      const data = await response.json()
      const generatedTags = data.data.tags || []
      
      // 合并生成的标签，避免重复
      generatedTags.forEach(tag => {
        if (!newNote.value.tags.includes(tag)) {
          newNote.value.tags.push(tag)
        }
      })
    } else {
      console.error('标签生成失败')
      alert('标签生成失败，请重试')
    }
  } catch (error) {
    console.error('标签生成错误:', error)
    alert('标签生成失败，请检查网络连接')
  } finally {
    generatingTags.value = false
  }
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

const clearSearch = () => {
  searchQuery.value = ''
  notesStore.clearSearch()
  appStore.showNotification('已清空搜索', 'success')
}

const focusSearch = () => {
  searchInput.value?.focus()
}

// 全局快捷键监听
const handleGlobalKeydown = (event: KeyboardEvent) => {
  // Ctrl+K 聚焦搜索框
  if (event.ctrlKey && event.key === 'k') {
    event.preventDefault()
    focusSearch()
  }
  // Escape 清空搜索
  if (event.key === 'Escape' && searchQuery.value.trim()) {
    clearSearch()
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

// 格式化富文本内容
const formatRichText = (content: string) => {
  if (!content) return '暂无内容'
  
  // 简单的富文本格式化，将换行转换为<br>标签
  return content
    .replace(/\n/g, '<br>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/__(.*?)__/g, '<u>$1</u>')
}

// 番茄钟方法
const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
}

const getCurrentTheme = () => {
  return pomodoroThemes.value.find(theme => theme.name === selectedTheme.value) || pomodoroThemes.value[0]
}

const toggleTimer = () => {
  if (isRunning.value) {
    // 暂停计时器
    if (timerInterval.value) {
      clearInterval(timerInterval.value)
      timerInterval.value = null
    }
    isRunning.value = false
  } else {
    // 开始计时器
    isRunning.value = true
    timerInterval.value = setInterval(() => {
      if (timeLeft.value > 0) {
        timeLeft.value--
      } else {
        // 时间到了
        completeSession()
      }
    }, 1000)
  }
}

const resetTimer = () => {
  if (timerInterval.value) {
    clearInterval(timerInterval.value)
    timerInterval.value = null
  }
  isRunning.value = false
  isBreak.value = false
  timeLeft.value = workDuration.value * 60
  currentSession.value = 1
}

const completeSession = () => {
  if (timerInterval.value) {
    clearInterval(timerInterval.value)
    timerInterval.value = null
  }
  isRunning.value = false
  
  if (isBreak.value) {
    // 休息结束，开始新的工作会话
    isBreak.value = false
    currentSession.value++
    timeLeft.value = workDuration.value * 60
    appStore.showNotification('休息结束，开始新的工作会话！', 'success')
  } else {
    // 工作会话结束，开始休息
    isBreak.value = true
    timeLeft.value = breakDuration.value * 60
    appStore.showNotification('工作会话完成，开始休息！', 'success')
  }
}

// 监听工作时长和休息时长的变化
const updateWorkDuration = () => {
  if (!isRunning.value && !isBreak.value) {
    timeLeft.value = workDuration.value * 60
  }
}

const updateBreakDuration = () => {
  if (!isRunning.value && isBreak.value) {
    timeLeft.value = breakDuration.value * 60
  }
}

// 计算进度百分比
const getProgress = () => {
  const totalTime = isBreak.value ? breakDuration.value * 60 : workDuration.value * 60
  return (totalTime - timeLeft.value) / totalTime
}

// 快捷时间设置
const setQuickTime = (work: number, rest: number) => {
  if (!isRunning.value) {
    workDuration.value = work
    breakDuration.value = rest
    if (!isBreak.value) {
      timeLeft.value = work * 60
    } else {
      timeLeft.value = rest * 60
    }
    appStore.showNotification(`已设置为 ${work}/${rest} 分钟模式`, 'success')
  }
}

// AI对话相关方法
const createNewChat = () => {
  const newChat = {
    id: Date.now().toString(),
    title: '新对话',
    messages: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  chatList.value.unshift(newChat)
  selectedChatId.value = newChat.id
  appStore.showNotification('已创建新对话', 'success')
}

const selectChat = (chatId: string) => {
  selectedChatId.value = chatId
  const chat = chatList.value.find(c => c.id === chatId)
  if (chat) {
    chat.updatedAt = new Date().toISOString()
  }
}

const deleteChat = (chatId: string) => {
  if (!confirm('确定要删除这个对话吗？')) return
  
  const index = chatList.value.findIndex(c => c.id === chatId)
  if (index > -1) {
    chatList.value.splice(index, 1)
    if (selectedChatId.value === chatId) {
      selectedChatId.value = chatList.value.length > 0 ? chatList.value[0].id : null
    }
    appStore.showNotification('对话已删除', 'success')
  }
}

const getCurrentChat = () => {
  return chatList.value.find(c => c.id === selectedChatId.value)
}

const getCurrentMessages = () => {
  const chat = getCurrentChat()
  return chat ? chat.messages : []
}

const clearCurrentChat = () => {
  const chat = getCurrentChat()
  if (chat && confirm('确定要清空当前对话吗？')) {
    chat.messages = []
    chat.updatedAt = new Date().toISOString()
    appStore.showNotification('对话已清空', 'success')
  }
}

const handleSendMessage = async () => {
  if (!currentMessage.value.trim() || isAiTyping.value) return
  
  const chat = getCurrentChat()
  if (!chat) {
    createNewChat()
    await nextTick()
  }
  
  const userMessage = {
    id: Date.now().toString(),
    role: 'user',
    content: currentMessage.value.trim(),
    timestamp: new Date().toISOString()
  }
  
  const currentChat = getCurrentChat()
  if (currentChat) {
    currentChat.messages.push(userMessage)
    currentChat.updatedAt = new Date().toISOString()
    
    // 如果是第一条消息，更新对话标题
    if (currentChat.messages.length === 1) {
      currentChat.title = userMessage.content.slice(0, 20) + (userMessage.content.length > 20 ? '...' : '')
    }
  }
  
  const messageContent = currentMessage.value
  currentMessage.value = ''
  isAiTyping.value = true
  
  try {
    // 根据选择的模型获取对应的API端点
    const selectedModelData = availableModels.value.find(model => model.id === selectedModel.value)
    const apiEndpoint = selectedModelData ? selectedModelData.endpoint : '/api/ai/chat'
    
    const response = await fetch(`http://localhost:8000${apiEndpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: messageContent,
        conversation_history: currentChat?.messages.slice(0, -1) || []
      })
    })
    
    if (response.ok) {
      const data = await response.json()
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.data.reply || '抱歉，我现在无法回答。',
        timestamp: new Date().toISOString()
      }
      
      if (currentChat) {
        currentChat.messages.push(aiMessage)
        currentChat.updatedAt = new Date().toISOString()
      }
    } else {
      throw new Error('AI响应失败')
    }
  } catch (error) {
    console.error('AI对话错误:', error)
    const errorMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '抱歉，我现在无法回答，请稍后再试。',
      timestamp: new Date().toISOString()
    }
    
    if (currentChat) {
      currentChat.messages.push(errorMessage)
      currentChat.updatedAt = new Date().toISOString()
    }
    appStore.showNotification('AI回复失败', 'error')
  } finally {
    isAiTyping.value = false
  }
}

// 导航到指定路由
const router = useRouter()

function navigateTo(path) {
  console.log('Navigating to:', path)
  try {
    // 尝试使用router.push
    router.push(path).catch(err => {
      console.error('Navigation error with router.push:', err)
      // 如果router.push失败，使用window.location
      window.location.href = path
    })
  } catch (error) {
    console.error('Navigation error:', error)
    // 使用window.location作为备选方案
    window.location.href = path
  }
}

// 判断当前是否在项目管理页面
const isProjectsPage = computed(() => {
  return window.location.pathname === '/projects'
})

// 组件挂载时获取笔记列表
onMounted(async () => {
  try {
    await notesStore.fetchNotes()
  } catch (error) {
    appStore.showNotification('加载笔记失败', 'error')
  }
  
  // 添加全局键盘事件监听
  document.addEventListener('keydown', handleGlobalKeydown)
})

onUnmounted(() => {
  // 移除全局键盘事件监听
  document.removeEventListener('keydown', handleGlobalKeydown)
  
  // 清理番茄钟计时器
  if (timerInterval.value) {
    clearInterval(timerInterval.value)
    timerInterval.value = null
  }
})
</script>

<style scoped>
.rich-text-content {
  line-height: 1.6;
}

.rich-text-content strong {
  font-weight: bold;
}

.rich-text-content em {
  font-style: italic;
}

.rich-text-content u {
  text-decoration: underline;
}

.rich-text-content img {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 1rem 0;
}
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>