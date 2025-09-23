const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const port = 8000;

// Openrouter API配置
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_BASE_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';
const MAIN_MODEL = process.env.MAIN_MODEL || 'openai/gpt-5-chat';
const ECONOMY_MODEL = process.env.ECONOMY_MODEL || 'openai/gpt-5-nano';

// Kimi API配置
const KIMI_API_KEY = process.env.KIMI_API_KEY;
const KIMI_BASE_URL = process.env.KIMI_BASE_URL || 'https://api.moonshot.cn/v1';
const KIMI_MODEL_ID = process.env.KIMI_MODEL_ID || 'moonshot-v1-8k';

// 中间件
app.use(cors());
app.use(express.json());

// 模拟数据
let notes = [
  {
    id: 1,
    title: '欢迎使用AI智能记事本',
    content: '这是一个集成了AI功能的智能记事本应用。您可以创建、编辑和管理您的笔记。',
    tags: ['欢迎', 'AI'],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 2,
    title: '功能介绍',
    content: '本应用支持：\n1. 创建和编辑笔记\n2. AI文本润色\n3. 自动标签生成\n4. 智能搜索',
    tags: ['功能', '介绍'],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

let nextId = 3;

// 项目管理模拟数据
let projects = [
  {
    id: 1,
    name: '学习全栈开发',
    description: '系统学习前端和后端开发技术',
    status: '进行中',
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 2,
    name: '健身计划',
    description: '制定并执行个人健身计划',
    status: '进行中',
    dueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

let tasks = [
  {
    id: 1,
    project_id: 1,
    title: '学习Vue.js基础',
    description: '掌握Vue.js的核心概念和基本用法',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    priority: 'high',
    assignee: '我',
    status: 'Todo'
  },
  {
    id: 2,
    project_id: 1,
    title: '学习Express后端开发',
    description: '了解如何使用Express构建RESTful API',
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    priority: 'medium',
    assignee: '我',
    status: 'Todo'
  },
  {
    id: 3,
    project_id: 2,
    title: '制定每周健身计划',
    description: '根据个人情况制定合理的健身计划',
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    priority: 'high',
    assignee: '我',
    status: 'In Progress'
  },
  {
    id: 4,
    project_id: 1,
    title: '数据库设计',
    description: '设计项目所需的数据库结构',
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    priority: 'medium',
    assignee: '我',
    status: 'Todo'
  },
  {
    id: 5,
    project_id: 2,
    title: '购买健身器材',
    description: '购买必要的健身器材和装备',
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    priority: 'low',
    assignee: '我',
    status: 'Done'
  }
];

let nextProjectId = 3;
let nextTaskId = 6;

// API路由
// 获取笔记列表
app.get('/api/notes/', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const search = req.query.search || '';
  
  let filteredNotes = notes;
  if (search) {
    filteredNotes = notes.filter(note => 
      note.title.includes(search) || 
      note.content.includes(search) ||
      note.tags.some(tag => tag.includes(search))
    );
  }
  
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedNotes = filteredNotes.slice(startIndex, endIndex);
  
  res.json({
    success: true,
    data: {
      notes: paginatedNotes,
      total: filteredNotes.length,
      page,
      limit,
      total_pages: Math.ceil(filteredNotes.length / limit)
    }
  });
});

// 获取单个笔记
app.get('/api/notes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const note = notes.find(n => n.id === id);
  
  if (!note) {
    return res.status(404).json({
      success: false,
      message: '笔记不存在'
    });
  }
  
  res.json({
    success: true,
    data: note
  });
});

// 创建笔记
app.post('/api/notes/', (req, res) => {
  const { title, content, tags } = req.body;
  
  const newNote = {
    id: nextId++,
    title: title || '无标题',
    content: content || '',
    tags: tags || [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  notes.unshift(newNote);
  
  res.status(201).json({
    success: true,
    data: newNote
  });
});

// 更新笔记
app.put('/api/notes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const noteIndex = notes.findIndex(n => n.id === id);
  
  if (noteIndex === -1) {
    return res.status(404).json({
      success: false,
      message: '笔记不存在'
    });
  }
  
  const { title, content, tags } = req.body;
  notes[noteIndex] = {
    ...notes[noteIndex],
    title: title || notes[noteIndex].title,
    content: content || notes[noteIndex].content,
    tags: tags || notes[noteIndex].tags,
    updated_at: new Date().toISOString()
  };
  
  res.json({
    success: true,
    data: notes[noteIndex]
  });
});

// 删除笔记
app.delete('/api/notes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const noteIndex = notes.findIndex(n => n.id === id);
  
  if (noteIndex === -1) {
    return res.status(404).json({
      success: false,
      message: '笔记不存在'
    });
  }
  
  notes.splice(noteIndex, 1);
  
  res.json({
    success: true,
    message: '笔记删除成功'
  });
});

// AI功能 - 使用Openrouter API
app.post('/api/ai/polish', async (req, res) => {
  const { text } = req.body;
  
  try {
    const response = await axios.post(`${OPENROUTER_BASE_URL}/chat/completions`, {
      model: MAIN_MODEL,
      messages: [
        {
          role: 'system',
          content: '你是一个专业的文本润色助手。请对用户提供的文本进行润色，改善语法、表达和流畅度，但保持原意不变。只返回润色后的文本，不要添加额外说明。'
        },
        {
          role: 'user',
          content: text
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    }, {
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'AI-Notebook'
      }
    });
    
    const polishedText = response.data.choices[0].message.content;
    
    res.json({
      success: true,
      data: {
        original_text: text,
        polished_text: polishedText
      }
    });
  } catch (error) {
    console.error('AI润色错误:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'AI润色服务暂时不可用',
      error: error.message
    });
  }
});

app.post('/api/ai/generate-tags', async (req, res) => {
  const { text } = req.body;
  
  try {
    const response = await axios.post(`${OPENROUTER_BASE_URL}/chat/completions`, {
      model: ECONOMY_MODEL,
      messages: [
        {
          role: 'system',
          content: '你是一个智能标签生成助手。根据用户提供的文本内容，生成3-5个相关的中文标签。标签应该简洁、准确地概括文本的主要内容和主题。请以JSON数组格式返回标签，例如：["标签1", "标签2", "标签3"]'
        },
        {
          role: 'user',
          content: `请为以下文本生成标签：\n${text}`
        }
      ],
      temperature: 0.5,
      max_tokens: 200
    }, {
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'AI-Notebook'
      }
    });
    
    let tags;
    try {
      const content = response.data.choices[0].message.content;
      tags = JSON.parse(content);
    } catch (parseError) {
      // 如果解析失败，尝试提取标签
      const content = response.data.choices[0].message.content;
      const matches = content.match(/"([^"]+)"/g);
      tags = matches ? matches.map(match => match.replace(/"/g, '')) : ['AI生成', '标签'];
    }
    
    res.json({
      success: true,
      data: {
        tags: Array.isArray(tags) ? tags : ['AI生成', '标签']
      }
    });
  } catch (error) {
    console.error('AI标签生成错误:', error.response?.data || error.message);
    res.json({
      success: true,
      data: {
        tags: ['AI生成', '标签', '示例']
      }
    });
  }
});

app.post('/api/ai/search', async (req, res) => {
  const { query } = req.body;
  
  try {
    // 首先进行基础文本搜索
    const basicResults = notes.filter(note => 
      note.title.toLowerCase().includes(query.toLowerCase()) || 
      note.content.toLowerCase().includes(query.toLowerCase())
    );
    
    // 如果基础搜索有结果，直接返回
    if (basicResults.length > 0) {
      return res.json({
        success: true,
        data: {
          results: basicResults,
          total: basicResults.length,
          search_type: 'basic'
        }
      });
    }
    
    // 如果基础搜索无结果，使用AI进行语义搜索
    const response = await axios.post(`${OPENROUTER_BASE_URL}/chat/completions`, {
      model: ECONOMY_MODEL,
      messages: [
        {
          role: 'system',
          content: '你是一个智能搜索助手。用户会提供一个搜索查询和一组笔记数据。请分析查询意图，找出与查询语义相关的笔记。返回相关笔记的ID数组，格式为：[1, 2, 3]。如果没有相关笔记，返回空数组[]。'
        },
        {
          role: 'user',
          content: `搜索查询："${query}"\n\n笔记数据：\n${notes.map(note => `ID: ${note.id}\n标题: ${note.title}\n内容: ${note.content.substring(0, 200)}...\n标签: ${note.tags.join(', ')}\n---`).join('\n')}`
        }
      ],
      temperature: 0.3,
      max_tokens: 500
    }, {
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'AI-Notebook'
      }
    });
    
    let relevantIds = [];
    try {
      const content = response.data.choices[0].message.content;
      relevantIds = JSON.parse(content);
    } catch (parseError) {
      // 如果解析失败，尝试提取数字
      const content = response.data.choices[0].message.content;
      const matches = content.match(/\d+/g);
      relevantIds = matches ? matches.map(id => parseInt(id)) : [];
    }
    
    const semanticResults = notes.filter(note => relevantIds.includes(note.id));
    
    res.json({
      success: true,
      data: {
        results: semanticResults,
        total: semanticResults.length,
        search_type: 'semantic'
      }
    });
  } catch (error) {
    console.error('AI搜索错误:', error.response?.data || error.message);
    // 降级到基础搜索
    const fallbackResults = notes.filter(note => 
      note.title.toLowerCase().includes(query.toLowerCase()) || 
      note.content.toLowerCase().includes(query.toLowerCase())
    );
    
    res.json({
      success: true,
      data: {
        results: fallbackResults,
        total: fallbackResults.length,
        search_type: 'fallback'
      }
    });
  }
});

// AI聊天接口
app.post('/api/ai/chat', async (req, res) => {
  const { message, conversation_history } = req.body;
  
  try {
    // 构建对话历史
    const messages = [
      {
        role: 'system',
        content: '你是一个智能的笔记管理助手。你可以帮助用户管理笔记、回答问题、提供建议。请用友好、专业的语气回复用户。'
      }
    ];
    
    // 添加对话历史（保留最近20条消息）
    if (conversation_history && Array.isArray(conversation_history)) {
      const recentHistory = conversation_history.slice(-20);
      messages.push(...recentHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      })));
    }
    
    // 添加当前用户消息
    messages.push({
      role: 'user',
      content: message
    });
    
    const response = await axios.post(`${OPENROUTER_BASE_URL}/chat/completions`, {
      model: 'anthropic/claude-3-5-sonnet-20241022',
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000
    }, {
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'AI-Notebook'
      }
    });
    
    const aiReply = response.data.choices[0].message.content;
    
    res.json({
      success: true,
      data: {
        reply: aiReply,
        success: true
      }
    });
  } catch (error) {
    console.error('AI聊天错误:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'AI对话失败',
      error: error.message
    });
  }
});

// Kimi AI聊天接口
app.post('/api/ai/chat/kimi', async (req, res) => {
  const { message, conversation_history } = req.body;
  
  try {
    // 构建对话历史
    const messages = [
      {
        role: 'system',
        content: '你是Kimi，一个由月之暗面科技开发的AI助手。你擅长中文对话，能够帮助用户处理各种问题，包括笔记管理、知识问答等。请用友好、智能的方式回复用户。'
      }
    ];
    
    // 添加对话历史（保留最近20条消息）
    if (conversation_history && Array.isArray(conversation_history)) {
      const recentHistory = conversation_history.slice(-20);
      messages.push(...recentHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      })));
    }
    
    // 添加当前用户消息
    messages.push({
      role: 'user',
      content: message
    });
    
    const response = await axios.post(`${KIMI_BASE_URL}/chat/completions`, {
      model: KIMI_MODEL_ID,
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000
    }, {
      headers: {
        'Authorization': `Bearer ${KIMI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    
    const aiReply = response.data.choices[0].message.content;
    
    res.json({
      success: true,
      data: {
        reply: aiReply,
        success: true,
        model: 'kimi'
      }
    });
  } catch (error) {
    console.error('Kimi聊天错误:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Kimi对话失败',
      error: error.message
    });
  }
});

// 启动服务器
// 项目管理API
// 获取所有项目
app.get('/api/projects', (req, res) => {
  res.json({
    success: true,
    data: projects
  });
});

// 创建新项目
app.post('/api/projects', (req, res) => {
  const { name } = req.body;
  
  if (!name) {
    return res.status(400).json({
      success: false,
      message: '项目名称不能为空'
    });
  }
  
  const newProject = {
    id: nextProjectId++,
    name
  };
  
  projects.push(newProject);
  
  res.status(201).json({
    success: true,
    data: newProject
  });
});

// 获取指定项目下的所有任务
app.get('/api/projects/:project_id/tasks', (req, res) => {
  const projectId = parseInt(req.params.project_id);
  const projectExists = projects.some(p => p.id === projectId);
  
  if (!projectExists) {
    return res.status(404).json({
      success: false,
      message: '项目不存在'
    });
  }
  
  const projectTasks = tasks.filter(task => task.project_id === projectId);
  
  res.json({
    success: true,
    data: projectTasks
  });
});

// 在指定项目下创建新任务
app.post('/api/projects/:project_id/tasks', (req, res) => {
  const projectId = parseInt(req.params.project_id);
  const projectExists = projects.some(p => p.id === projectId);
  
  if (!projectExists) {
    return res.status(404).json({
      success: false,
      message: '项目不存在'
    });
  }
  
  const { title, description, due_date, priority, assignee, status } = req.body;
  
  if (!title) {
    return res.status(400).json({
      success: false,
      message: '任务标题不能为空'
    });
  }
  
  const newTask = {
    id: nextTaskId++,
    project_id: projectId,
    title,
    description: description || '',
    due_date: due_date || new Date().toISOString(),
    priority: priority || 'Medium',
    assignee: assignee || '我',
    status: status || 'Todo'
  };
  
  tasks.push(newTask);
  
  res.status(201).json({
    success: true,
    data: newTask
  });
});

// 更新任务
app.put('/api/tasks/:task_id', (req, res) => {
  const taskId = parseInt(req.params.task_id);
  const taskIndex = tasks.findIndex(t => t.id === taskId);
  
  if (taskIndex === -1) {
    return res.status(404).json({
      success: false,
      message: '任务不存在'
    });
  }
  
  const { title, description, due_date, priority, assignee, status } = req.body;
  
  tasks[taskIndex] = {
    ...tasks[taskIndex],
    title: title || tasks[taskIndex].title,
    description: description !== undefined ? description : tasks[taskIndex].description,
    due_date: due_date || tasks[taskIndex].due_date,
    priority: priority || tasks[taskIndex].priority,
    assignee: assignee || tasks[taskIndex].assignee,
    status: status || tasks[taskIndex].status
  };
  
  res.json({
    success: true,
    data: tasks[taskIndex]
  });
});

// 删除任务
app.delete('/api/tasks/:task_id', (req, res) => {
  const taskId = parseInt(req.params.task_id);
  const taskIndex = tasks.findIndex(t => t.id === taskId);
  
  if (taskIndex === -1) {
    return res.status(404).json({
      success: false,
      message: '任务不存在'
    });
  }
  
  tasks.splice(taskIndex, 1);
  
  res.json({
    success: true,
    message: '任务删除成功'
  });
});

// API文档
app.get('/api', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>AI记事本 API文档</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; padding: 20px; max-width: 800px; margin: 0 auto; }
          h1 { color: #333; }
          h2 { color: #0066cc; margin-top: 30px; }
          h3 { color: #009900; }
          pre { background-color: #f5f5f5; padding: 10px; border-radius: 5px; overflow-x: auto; }
          .endpoint { background-color: #e6f7ff; padding: 10px; border-left: 4px solid #0099ff; margin-bottom: 20px; }
          .method { font-weight: bold; }
          .get { color: #009900; }
          .post { color: #0066cc; }
          .put { color: #cc7700; }
          .delete { color: #cc0000; }
        </style>
      </head>
      <body>
        <h1>AI记事本 API文档</h1>
        
        <h2>笔记管理</h2>
        
        <div class="endpoint">
          <h3><span class="method get">GET</span> /api/notes/</h3>
          <p>获取笔记列表，支持分页和搜索</p>
          <p>查询参数：</p>
          <ul>
            <li><code>page</code>: 页码，默认为1</li>
            <li><code>limit</code>: 每页条数，默认为20</li>
            <li><code>search</code>: 搜索关键词，可选</li>
          </ul>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "data": {
    "notes": [...],
    "total": 10,
    "page": 1,
    "limit": 20,
    "total_pages": 1
  }
}</pre>
        </div>
        
        <div class="endpoint">
          <h3><span class="method get">GET</span> /api/notes/:id</h3>
          <p>获取单个笔记详情</p>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "data": {
    "id": 1,
    "title": "笔记标题",
    "content": "笔记内容",
    "tags": ["标签1", "标签2"],
    "created_at": "2023-01-01T00:00:00.000Z",
    "updated_at": "2023-01-01T00:00:00.000Z"
  }
}</pre>
        </div>
        
        <div class="endpoint">
          <h3><span class="method post">POST</span> /api/notes/</h3>
          <p>创建新笔记</p>
          <p>请求体：</p>
          <pre>{
  "title": "笔记标题",
  "content": "笔记内容",
  "tags": ["标签1", "标签2"]
}</pre>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "data": {
    "id": 3,
    "title": "笔记标题",
    "content": "笔记内容",
    "tags": ["标签1", "标签2"],
    "created_at": "2023-01-01T00:00:00.000Z",
    "updated_at": "2023-01-01T00:00:00.000Z"
  }
}</pre>
        </div>
        
        <div class="endpoint">
          <h3><span class="method put">PUT</span> /api/notes/:id</h3>
          <p>更新笔记</p>
          <p>请求体：</p>
          <pre>{
  "title": "更新后的标题",
  "content": "更新后的内容",
  "tags": ["新标签1", "新标签2"]
}</pre>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "data": {
    "id": 1,
    "title": "更新后的标题",
    "content": "更新后的内容",
    "tags": ["新标签1", "新标签2"],
    "created_at": "2023-01-01T00:00:00.000Z",
    "updated_at": "2023-01-02T00:00:00.000Z"
  }
}</pre>
        </div>
        
        <div class="endpoint">
          <h3><span class="method delete">DELETE</span> /api/notes/:id</h3>
          <p>删除笔记</p>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "message": "笔记删除成功"
}</pre>
        </div>
        
        <h2>项目管理</h2>
        
        <div class="endpoint">
          <h3><span class="method get">GET</span> /api/projects</h3>
          <p>获取所有项目</p>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "学习全栈开发"
    },
    {
      "id": 2,
      "name": "健身计划"
    }
  ]
}</pre>
        </div>
        
        <div class="endpoint">
          <h3><span class="method post">POST</span> /api/projects</h3>
          <p>创建新项目</p>
          <p>请求体：</p>
          <pre>{
  "name": "新项目名称"
}</pre>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "data": {
    "id": 3,
    "name": "新项目名称"
  }
}</pre>
        </div>
        
        <div class="endpoint">
          <h3><span class="method get">GET</span> /api/projects/:project_id/tasks</h3>
          <p>获取指定项目下的所有任务</p>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "data": [
    {
      "id": 1,
      "project_id": 1,
      "title": "学习Vue.js基础",
      "description": "掌握Vue.js的核心概念和基本用法",
      "due_date": "2023-01-08T00:00:00.000Z",
      "priority": "High",
      "assignee": "我",
      "status": "Todo"
    },
    {
      "id": 2,
      "project_id": 1,
      "title": "学习Express后端开发",
      "description": "了解如何使用Express构建RESTful API",
      "due_date": "2023-01-15T00:00:00.000Z",
      "priority": "Medium",
      "assignee": "我",
      "status": "Todo"
    }
  ]
}</pre>
        </div>
        
        <div class="endpoint">
          <h3><span class="method post">POST</span> /api/projects/:project_id/tasks</h3>
          <p>在指定项目下创建新任务</p>
          <p>请求体：</p>
          <pre>{
  "title": "新任务标题",
  "description": "任务描述",
  "due_date": "2023-01-10T00:00:00.000Z",
  "priority": "High",
  "assignee": "我",
  "status": "Todo"
}</pre>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "data": {
    "id": 4,
    "project_id": 1,
    "title": "新任务标题",
    "description": "任务描述",
    "due_date": "2023-01-10T00:00:00.000Z",
    "priority": "High",
    "assignee": "我",
    "status": "Todo"
  }
}</pre>
        </div>
        
        <div class="endpoint">
          <h3><span class="method put">PUT</span> /api/tasks/:task_id</h3>
          <p>更新任务</p>
          <p>请求体：</p>
          <pre>{
  "title": "更新后的任务标题",
  "description": "更新后的任务描述",
  "due_date": "2023-01-12T00:00:00.000Z",
  "priority": "Medium",
  "assignee": "我",
  "status": "InProgress"
}</pre>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "data": {
    "id": 1,
    "project_id": 1,
    "title": "更新后的任务标题",
    "description": "更新后的任务描述",
    "due_date": "2023-01-12T00:00:00.000Z",
    "priority": "Medium",
    "assignee": "我",
    "status": "InProgress"
  }
}</pre>
        </div>
        
        <div class="endpoint">
          <h3><span class="method delete">DELETE</span> /api/tasks/:task_id</h3>
          <p>删除任务</p>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "message": "任务删除成功"
}</pre>
        </div>
        
        <h2>AI功能</h2>
        
        <div class="endpoint">
          <h3><span class="method post">POST</span> /api/ai/polish</h3>
          <p>AI文本润色</p>
          <p>请求体：</p>
          <pre>{
  "text": "需要润色的文本"
}</pre>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "data": {
    "original_text": "需要润色的文本",
    "polished_text": "润色后的文本"
  }
}</pre>
        </div>
        
        <div class="endpoint">
          <h3><span class="method post">POST</span> /api/ai/generate-tags</h3>
          <p>AI自动生成标签</p>
          <p>请求体：</p>
          <pre>{
  "text": "需要生成标签的文本内容"
}</pre>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "data": {
    "tags": ["自动标签1", "自动标签2", "自动标签3"]
  }
}</pre>
        </div>
        
        <div class="endpoint">
          <h3><span class="method post">POST</span> /api/ai/search</h3>
          <p>AI智能搜索</p>
          <p>请求体：</p>
          <pre>{
  "query": "搜索关键词"
}</pre>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "data": {
    "results": [...],
    "total": 2,
    "search_type": "semantic"
  }
}</pre>
        </div>
        
        <div class="endpoint">
          <h3><span class="method post">POST</span> /api/ai/chat</h3>
          <p>AI聊天</p>
          <p>请求体：</p>
          <pre>{
  "message": "你好，AI助手",
  "conversation_history": [
    {"role": "user", "content": "你好"},
    {"role": "assistant", "content": "你好！有什么我可以帮助你的吗？"}
  ]
}</pre>
          <p>响应示例：</p>
          <pre>{
  "success": true,
  "data": {
    "reply": "你好！我是AI助手，有什么我可以帮助你的吗？",
    "success": true
  }
}</pre>
        </div>
      </body>
    </html>
  `);
});

app.listen(port, () => {
  console.log(`Mock server running at http://localhost:${port}`);
  console.log(`API文档: http://localhost:${port}/api`);
});