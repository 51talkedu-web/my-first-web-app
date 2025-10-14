# Vercel 部署指南

## 🚀 部署配置

### 问题诊断
如果您遇到 404 错误，通常是以下原因之一：

1. **SPA 路由问题** - Vue Router 使用 HTML5 History 模式
2. **构建输出目录错误** - Vercel 找不到正确的构建文件
3. **静态资源路径问题** - 资源文件路径配置不正确

### 解决方案

#### 1. Vercel 配置文件 (`vercel.json`)
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "buildCommand": "cd frontend && npm run build",
  "outputDirectory": "frontend/dist",
  "installCommand": "cd frontend && npm install"
}
```

#### 2. Vite 配置优化 (`frontend/vite.config.ts`)
- ✅ 设置正确的 `base` 路径
- ✅ 配置 `outDir` 为 `dist`
- ✅ 优化资源打包和缓存

### 📁 项目结构要求

```
ai-notebook/
├── vercel.json          # Vercel 配置
├── frontend/
│   ├── dist/           # 构建输出目录
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
└── backend/            # 后端代码（Vercel 不部署）
```

### 🔧 部署步骤

1. **推送代码到 GitHub**
   ```bash
   git add .
   git commit -m "fix: add vercel configuration"
   git push origin master
   ```

2. **在 Vercel 中重新部署**
   - 访问 Vercel Dashboard
   - 找到您的项目
   - 点击 "Redeploy" 按钮

3. **验证部署**
   - 检查构建日志
   - 访问部署的 URL
   - 测试路由导航

### ⚠️ 常见问题

#### 问题 1: 404 错误
**原因**: SPA 路由配置问题
**解决**: 确保 `vercel.json` 中有正确的 `rewrites` 配置

#### 问题 2: 静态资源 404
**原因**: 资源路径配置错误
**解决**: 检查 `vite.config.ts` 中的 `base` 和 `assetsDir` 配置

#### 问题 3: 构建失败
**原因**: 依赖安装或构建命令错误
**解决**: 检查 `buildCommand` 和 `installCommand`

### 🎯 最佳实践

1. **使用相对路径**: 确保所有资源使用相对路径
2. **优化构建**: 启用代码分割和压缩
3. **缓存策略**: 为静态资源设置合适的缓存头
4. **环境变量**: 在 Vercel 中配置必要的环境变量

### 📊 部署验证清单

- [ ] `vercel.json` 配置正确
- [ ] `vite.config.ts` 构建配置正确
- [ ] 前端代码可以本地构建成功
- [ ] 路由配置使用 HTML5 History 模式
- [ ] 静态资源路径正确
- [ ] 环境变量已配置

---

**注意**: 此配置仅部署前端应用。后端 API 需要单独部署到支持 Python/FastAPI 的平台（如 Railway、Render 等）。