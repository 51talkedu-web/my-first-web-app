# AI记事本项目 - Supabase MCP 配置

## 项目信息
- **项目名称**: AI智能记事本
- **Supabase项目引用**: nhgqxzpztlqljidtcdng
- **MCP服务器名称**: supabase-ai-notebook

## 配置文件位置

### 1. MCP客户端配置
```
.cursor/mcp.json
```

### 2. 环境变量配置
```
backend/.env
```

## MCP配置详情

### 安全设置
- ✅ **只读模式**: 启用，防止意外的数据修改
- ✅ **项目范围**: 限制在当前项目 (nhgqxzpztlqljidtcdng)
- ✅ **功能组**: 仅启用 database, auth, storage

### 环境变量
```env
SUPABASE_PROJECT_REF=nhgqxzpztlqljidtcdng
SUPABASE_ACCESS_TOKEN=sbp_a0a91c875c51516bb13988686da4c73532c78ea2
SUPABASE_URL=https://nhgqxzpztlqljidtcdng.supabase.co
MCP_SERVER_NAME=supabase-ai-notebook
MCP_READ_ONLY=true
```

## 使用方法

1. **重启Cursor IDE** 以加载新的MCP配置
2. **验证连接**: 在Cursor中询问AI关于数据库结构
3. **测试查询**: 尝试使用自然语言查询数据库

## 示例AI命令

```
# 查看数据库表结构
"显示当前项目的所有数据库表"

# 查询数据
"查询notes表中的最新10条记录"

# 分析数据
"分析用户使用模式"
```

## 安全注意事项

⚠️ **重要提醒**:
- 此配置仅用于开发环境
- 已启用只读模式，防止数据修改
- 访问令牌具有项目级权限
- 不要在生产环境中使用此配置

## 故障排除

### 连接问题
1. 检查网络连接
2. 验证访问令牌是否有效
3. 确认项目引用是否正确

### 权限问题
1. 检查访问令牌权限
2. 验证项目访问权限
3. 确认功能组设置

---

**配置生成时间**: $(Get-Date)
**配置版本**: 1.0.0