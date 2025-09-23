from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import json

from app.database import get_db
from app.crud import note_crud
from app.schemas import (
    Note, NoteSummary, NoteCreate, NoteUpdate, 
    MessageResponse, ErrorResponse
)
from app.services.ai_service import ai_service

# 创建路由器
router = APIRouter(
    prefix="/api/notes",
    tags=["笔记管理"]
)

@router.get("/", response_model=List[NoteSummary], summary="获取笔记列表")
async def get_notes(
    skip: int = Query(0, ge=0, description="跳过的记录数"),
    limit: int = Query(100, ge=1, le=1000, description="返回的记录数"),
    order_by: str = Query("updated_at", description="排序字段"),
    order_desc: bool = Query(True, description="是否降序排列"),
    db: Session = Depends(get_db)
):
    """获取笔记列表（摘要格式）"""
    try:
        notes = note_crud.get_notes(
            db=db, 
            skip=skip, 
            limit=limit, 
            order_by=order_by, 
            order_desc=order_desc
        )
        
        # 转换为摘要格式
        notes_summary = []
        for note in notes:
            summary_dict = note.to_summary_dict()
            # 解析标签JSON
            if note.tags:
                try:
                    summary_dict["tags"] = json.loads(note.tags)
                except json.JSONDecodeError:
                    summary_dict["tags"] = []
            else:
                summary_dict["tags"] = []
            notes_summary.append(summary_dict)
        
        return notes_summary
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取笔记列表失败: {str(e)}"
        )

@router.get("/{note_id}", response_model=Note, summary="获取单个笔记")
async def get_note(
    note_id: int,
    db: Session = Depends(get_db)
):
    """根据ID获取单个笔记的完整信息"""
    note = note_crud.get_note(db=db, note_id=note_id)
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="笔记不存在"
        )
    
    # 转换为响应格式
    note_dict = note.to_dict()
    # 解析标签JSON
    if note.tags:
        try:
            note_dict["tags"] = json.loads(note.tags)
        except json.JSONDecodeError:
            note_dict["tags"] = []
    else:
        note_dict["tags"] = []
    
    return note_dict

@router.post("/", response_model=Note, status_code=status.HTTP_201_CREATED, summary="创建新笔记")
async def create_note(
    note: NoteCreate,
    db: Session = Depends(get_db)
):
    """创建新笔记"""
    try:
        # 创建笔记
        db_note = note_crud.create_note(db=db, note=note)
        
        # 异步生成标签和向量嵌入（在后台进行）
        try:
            # 生成标签
            if db_note.content.strip():
                tags = ai_service.generate_tags(db_note.content)
                if tags:
                    note_crud.update_note_tags(db=db, note_id=db_note.id, tags=tags)
                
                # 生成向量嵌入
                embedding_text = f"{db_note.title} {db_note.content}"
                embedding = ai_service.get_embedding(embedding_text)
                note_crud.update_note_embedding(db=db, note_id=db_note.id, embedding=embedding)
                
                # 重新获取更新后的笔记
                db_note = note_crud.get_note(db=db, note_id=db_note.id)
        except Exception as ai_error:
            print(f"AI处理失败，但笔记创建成功: {str(ai_error)}")
        
        # 转换为响应格式
        note_dict = db_note.to_dict()
        if db_note.tags:
            try:
                note_dict["tags"] = json.loads(db_note.tags)
            except json.JSONDecodeError:
                note_dict["tags"] = []
        else:
            note_dict["tags"] = []
        
        return note_dict
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"创建笔记失败: {str(e)}"
        )

@router.put("/{note_id}", response_model=Note, summary="更新笔记")
async def update_note(
    note_id: int,
    note_update: NoteUpdate,
    db: Session = Depends(get_db)
):
    """更新笔记内容"""
    # 检查笔记是否存在
    existing_note = note_crud.get_note(db=db, note_id=note_id)
    if not existing_note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="笔记不存在"
        )
    
    try:
        # 更新笔记
        updated_note = note_crud.update_note(db=db, note_id=note_id, note_update=note_update)
        
        # 如果内容发生变化，重新生成标签和向量嵌入
        if note_update.content is not None:
            try:
                # 重新生成标签
                tags = ai_service.generate_tags(updated_note.content)
                if tags:
                    note_crud.update_note_tags(db=db, note_id=note_id, tags=tags)
                
                # 重新生成向量嵌入
                embedding_text = f"{updated_note.title} {updated_note.content}"
                embedding = ai_service.get_embedding(embedding_text)
                note_crud.update_note_embedding(db=db, note_id=note_id, embedding=embedding)
                
                # 重新获取更新后的笔记
                updated_note = note_crud.get_note(db=db, note_id=note_id)
            except Exception as ai_error:
                print(f"AI处理失败，但笔记更新成功: {str(ai_error)}")
        
        # 转换为响应格式
        note_dict = updated_note.to_dict()
        if updated_note.tags:
            try:
                note_dict["tags"] = json.loads(updated_note.tags)
            except json.JSONDecodeError:
                note_dict["tags"] = []
        else:
            note_dict["tags"] = []
        
        return note_dict
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"更新笔记失败: {str(e)}"
        )

@router.delete("/{note_id}", response_model=MessageResponse, summary="删除笔记")
async def delete_note(
    note_id: int,
    db: Session = Depends(get_db)
):
    """删除指定的笔记"""
    # 检查笔记是否存在
    existing_note = note_crud.get_note(db=db, note_id=note_id)
    if not existing_note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="笔记不存在"
        )
    
    try:
        success = note_crud.delete_note(db=db, note_id=note_id)
        if success:
            return MessageResponse(
                message=f"笔记 {note_id} 删除成功",
                success=True
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="删除笔记失败"
            )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"删除笔记失败: {str(e)}"
        )

@router.get("/search/text", response_model=List[NoteSummary], summary="文本搜索")
async def search_notes(
    q: str = Query(..., min_length=1, description="搜索关键词"),
    limit: int = Query(10, ge=1, le=50, description="返回结果数量"),
    db: Session = Depends(get_db)
):
    """根据标题和内容进行文本搜索"""
    try:
        notes = note_crud.search_notes_by_title_content(db=db, query=q, limit=limit)
        
        # 转换为摘要格式
        notes_summary = []
        for note in notes:
            summary_dict = note.to_summary_dict()
            # 解析标签JSON
            if note.tags:
                try:
                    summary_dict["tags"] = json.loads(note.tags)
                except json.JSONDecodeError:
                    summary_dict["tags"] = []
            else:
                summary_dict["tags"] = []
            notes_summary.append(summary_dict)
        
        return notes_summary
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"搜索失败: {str(e)}"
        )