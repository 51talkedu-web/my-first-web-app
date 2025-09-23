# AI智能记事本

一个集成AI功能的智能Web记事本应用，支持文本润色、自动标签和语义搜索。

## 功能特性

- 📝 **笔记管理**: 创建、编辑、删除笔记
- ✨ **AI文本润色**: 智能优化和改写文本内容
- 🏷️ **自动标签**: AI自动生成相关标签
- 🔍 **语义搜索**: 基于自然语言的智能搜索
- 💾 **本地存储**: 数据安全存储在本地

## 技术栈

### 前端
- Vue.js 3
- Tailwind CSS
- Axios
- Pinia

### 后端
- Python
- FastAPI
- SQLAlchemy
- SQLite

### AI集成
- OpenRouter API
- 文本嵌入向量
- 余弦相似度搜索

## 项目结构

```
ai-notebook/
├── backend/          # 后端代码
│   ├── app/
│   │   ├── api/      # API路由
│   │   └── services/ # 业务服务
│   └── requirements.txt
├── frontend/         # 前端代码
│   └── src/
│       ├── components/
│       ├── services/
│       └── stores/
└── README.md
```

## 快速开始

### 环境要求
- Python 3.8+
- Node.js 16+
- OpenRouter API密钥

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd ai-notebook
   ```

2. **后端设置**
   ```bash
   cd backend
   python -m venv venv
   venv\Scripts\activate  # Windows
   pip install -r requirements.txt
   ```

3. **配置环境变量**
   ```bash
   cp .env.example .env
   # 编辑.env文件，添加你的OpenRouter API密钥
   ```

4. **前端设置**
   ```bash
   cd ../frontend
   npm install
   ```

### 运行应用

1. **启动后端服务**
   ```bash
   cd backend
   uvicorn app.main:app --reload --port 8000
   ```

2. **启动前端服务**
   ```bash
   cd frontend
   npm run dev
   ```

3. **访问应用**
   打开浏览器访问: http://localhost:5173

## 开发计划

- [x] 项目初始化和环境设置
- [ ] 后端基础架构开发
- [ ] 笔记CRUD API实现
- [ ] 前端界面开发
- [ ] AI功能集成
- [ ] 测试和优化

## 贡献指南

欢迎提交Issue和Pull Request来改进这个项目。

## 许可证

MIT License