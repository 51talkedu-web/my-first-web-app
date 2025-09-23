from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

# 基础笔记模式
class NoteBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255, description="笔记标题")
    content: str = Field(..., description="笔记内容")

# 创建笔记的请求模式
class NoteCreate(NoteBase):
    pass

# 更新笔记的请求模式
class NoteUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255, description="笔记标题")
    content: Optional[str] = Field(None, description="笔记内容")

# 笔记响应模式（完整信息）
class Note(NoteBase):
    id: int
    tags: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# 笔记摘要响应模式（用于列表显示）
class NoteSummary(BaseModel):
    id: int
    title: str
    summary: str = Field(..., description="内容摘要")
    tags: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# 项目基础模式
class ProjectBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255, description="项目名称")
    description: Optional[str] = Field(None, description="项目描述")

# 创建项目的请求模式
class ProjectCreate(ProjectBase):
    pass

# 更新项目的请求模式
class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255, description="项目名称")
    description: Optional[str] = Field(None, description="项目描述")

# 项目响应模式
class Project(ProjectBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

# 任务基础模式
class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255, description="任务标题")
    description: Optional[str] = Field(None, description="任务详细描述")
    due_date: Optional[datetime] = Field(None, description="截止日期")
    priority: str = Field("Medium", description="优先级：High, Medium, Low")
    status: str = Field("Todo", description="状态：Todo, InProgress, Done")

# 创建任务的请求模式
class TaskCreate(TaskBase):
    project_id: int = Field(..., description="所属项目ID")

# 更新任务的请求模式
class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255, description="任务标题")
    description: Optional[str] = Field(None, description="任务详细描述")
    due_date: Optional[datetime] = Field(None, description="截止日期")
    priority: Optional[str] = Field(None, description="优先级：High, Medium, Low")
    status: Optional[str] = Field(None, description="状态：Todo, InProgress, Done")

# 任务响应模式
class Task(TaskBase):
    id: int
    project_id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

# AI功能相关模式
class AIRewriteRequest(BaseModel):
    text: str = Field(..., min_length=1, description="需要润色的文本")

class AIRewriteResponse(BaseModel):
    rewritten_text: str = Field(..., description="润色后的文本")
    original_text: str = Field(..., description="原始文本")

class AITagRequest(BaseModel):
    content: str = Field(..., min_length=1, description="笔记内容")

class AITagResponse(BaseModel):
    tags: List[str] = Field(..., description="生成的标签列表")

class AISearchRequest(BaseModel):
    query: str = Field(..., min_length=1, description="搜索查询语句")
    limit: Optional[int] = Field(10, ge=1, le=50, description="返回结果数量限制")

class AISearchResult(BaseModel):
    id: int
    title: str
    summary: str
    similarity_score: float = Field(..., description="相似度分数")
    
class AISearchResponse(BaseModel):
    results: List[AISearchResult] = Field(..., description="搜索结果列表")
    query: str = Field(..., description="搜索查询")
    total_results: int = Field(..., description="总结果数")

# 通用响应模式
class MessageResponse(BaseModel):
    message: str = Field(..., description="响应消息")
    success: bool = Field(True, description="操作是否成功")

class ErrorResponse(BaseModel):
    error: str = Field(..., description="错误信息")
    detail: Optional[str] = Field(None, description="详细错误信息")
    success: bool = Field(False, description="操作是否成功")

# AI聊天相关模式
class ChatMessage(BaseModel):
    role: str = Field(..., description="消息角色：user或assistant")
    content: str = Field(..., description="消息内容")
    timestamp: Optional[str] = Field(None, description="消息时间戳")

class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=1, description="用户消息")
    history: Optional[List[ChatMessage]] = Field([], description="对话历史")

class AIChatResponse(BaseModel):
    response: str = Field(..., description="AI回复内容")
    success: bool = Field(True, description="操作是否成功")