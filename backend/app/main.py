from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
import os
from dotenv import load_dotenv

# 导入应用模块
from app.database import get_db, create_tables
from app.models import Base
from app.database import engine
from app.api import notes, ai, projects

# 加载环境变量
load_dotenv()

# 创建FastAPI应用实例
app = FastAPI(
    title="AI智能记事本 API",
    description="一个集成AI功能的智能记事本后端API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS配置
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)

# 创建数据库表
@app.on_event("startup")
async def startup_event():
    """应用启动时的初始化操作"""
    # 创建数据库表
    Base.metadata.create_all(bind=engine)
    print("✅ 数据库表创建完成")
    print("✅ AI智能记事本后端服务启动成功")
    print("📖 API文档地址: http://localhost:8000/docs")

# 健康检查接口
@app.get("/", tags=["系统"])
async def root():
    """根路径健康检查"""
    return {
        "message": "AI智能记事本后端服务运行正常",
        "version": "1.0.0",
        "status": "healthy",
        "docs": "/docs"
    }

@app.get("/health", tags=["系统"])
async def health_check():
    """健康检查接口"""
    return {
        "status": "healthy",
        "message": "服务运行正常"
    }

# 全局异常处理
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """HTTP异常处理器"""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": exc.detail,
            "success": False,
            "status_code": exc.status_code
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """通用异常处理器"""
    return JSONResponse(
        status_code=500,
        content={
            "error": "内部服务器错误",
            "detail": str(exc) if os.getenv("DEBUG", "False").lower() == "true" else "服务器内部错误",
            "success": False,
            "status_code": 500
        }
    )

# 导入并注册路由
app.include_router(notes.router, tags=["笔记管理"])
app.include_router(ai.router, tags=["AI功能"])
app.include_router(projects.router, prefix="/projects", tags=["项目管理"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )