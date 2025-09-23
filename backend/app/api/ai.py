from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import json

from app.database import get_db
from app.crud import note_crud
from app.schemas import (
    AIRewriteRequest, AIRewriteResponse,
    AITagRequest, AITagResponse,
    AISearchRequest, AISearchResponse, AISearchResult,
    AIChatRequest, AIChatResponse
)
from app.services.ai_service import ai_service

# 创建路由器
router = APIRouter(
    prefix="/api/ai",
    tags=["AI功能"]
)

@router.post("/rewrite", response_model=AIRewriteResponse, summary="AI文本润色")
async def rewrite_text(request: AIRewriteRequest):
    """AI文本润色功能"""
    try:
        # 调用AI服务进行文本润色
        rewritten_text = ai_service.rewrite_text(request.text)
        
        return AIRewriteResponse(
            rewritten_text=rewritten_text,
            original_text=request.text
        )
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"文本润色失败: {str(e)}"
        )

@router.post("/tag", response_model=AITagResponse, summary="AI自动标签生成")
async def generate_tags(request: AITagRequest):
    """AI自动标签生成功能"""
    try:
        # 调用AI服务生成标签
        tags = ai_service.generate_tags(request.content)
        
        return AITagResponse(tags=tags)
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"标签生成失败: {str(e)}"
        )

@router.post("/search", response_model=AISearchResponse, summary="AI语义搜索")
async def semantic_search(
    request: AISearchRequest,
    db: Session = Depends(get_db)
):
    """AI语义搜索功能"""
    try:
        # 获取所有有向量嵌入的笔记
        notes_with_embeddings = note_crud.get_notes_with_embeddings(db=db)
        
        if not notes_with_embeddings:
            return AISearchResponse(
                results=[],
                query=request.query,
                total_results=0
            )
        
        # 准备笔记数据
        note_embeddings = []
        for note in notes_with_embeddings:
            if note.embedding:
                note_embeddings.append({
                    "id": note.id,
                    "title": note.title,
                    "content": note.content,
                    "embedding": note.embedding
                })
        
        # 执行语义搜索
        search_results = ai_service.semantic_search(
            query=request.query,
            note_embeddings=note_embeddings,
            limit=request.limit
        )
        
        # 转换为响应格式
        results = []
        for result in search_results:
            # 生成内容摘要
            content = result["content"]
            summary = content[:100] + "..." if len(content) > 100 else content
            
            results.append(AISearchResult(
                id=result["id"],
                title=result["title"],
                summary=summary,
                similarity_score=result["similarity_score"]
            ))
        
        return AISearchResponse(
            results=results,
            query=request.query,
            total_results=len(results)
        )
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"语义搜索失败: {str(e)}"
        )

@router.get("/embedding/status", summary="检查向量嵌入状态")
async def check_embedding_status(db: Session = Depends(get_db)):
    """检查笔记的向量嵌入状态"""
    try:
        # 获取所有笔记
        all_notes = note_crud.get_notes(db=db, limit=1000)
        total_notes = len(all_notes)
        
        # 统计有向量嵌入的笔记
        notes_with_embeddings = note_crud.get_notes_with_embeddings(db=db)
        embedded_notes = len(notes_with_embeddings)
        
        return {
            "total_notes": total_notes,
            "embedded_notes": embedded_notes,
            "embedding_coverage": embedded_notes / total_notes if total_notes > 0 else 0,
            "missing_embeddings": total_notes - embedded_notes
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"检查向量嵌入状态失败: {str(e)}"
        )

@router.post("/embedding/rebuild", summary="重建所有笔记的向量嵌入")
async def rebuild_embeddings(db: Session = Depends(get_db)):
    """重建所有笔记的向量嵌入（谨慎使用，会消耗大量API调用）"""
    try:
        # 获取所有笔记
        all_notes = note_crud.get_notes(db=db, limit=1000)
        
        success_count = 0
        error_count = 0
        errors = []
        
        for note in all_notes:
            try:
                # 生成向量嵌入
                embedding_text = f"{note.title} {note.content}"
                embedding = ai_service.get_embedding(embedding_text)
                
                # 更新数据库
                note_crud.update_note_embedding(db=db, note_id=note.id, embedding=embedding)
                success_count += 1
                
            except Exception as e:
                error_count += 1
                errors.append({
                    "note_id": note.id,
                    "error": str(e)
                })
                print(f"为笔记 {note.id} 生成向量嵌入失败: {str(e)}")
        
        return {
            "message": "向量嵌入重建完成",
            "total_notes": len(all_notes),
            "success_count": success_count,
            "error_count": error_count,
            "errors": errors[:10]  # 只返回前10个错误
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"重建向量嵌入失败: {str(e)}"
        )

@router.post("/chat", response_model=AIChatResponse, summary="AI聊天对话")
async def chat_with_ai(request: AIChatRequest):
    """AI聊天对话功能"""
    try:
        # 调用AI服务进行对话
        response = ai_service.chat_with_ai(
            message=request.message,
            history=request.history
        )
        
        return AIChatResponse(
            response=response,
            success=True
        )
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI对话失败: {str(e)}"
        )