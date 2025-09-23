from sqlalchemy.orm import Session
from sqlalchemy import desc, asc
from typing import List, Optional
import json
from datetime import datetime

from app.models import Note
from app.schemas import NoteCreate, NoteUpdate

class NoteCRUD:
    """笔记CRUD操作类"""
    
    @staticmethod
    def get_note(db: Session, note_id: int) -> Optional[Note]:
        """根据ID获取单个笔记"""
        return db.query(Note).filter(Note.id == note_id).first()
    
    @staticmethod
    def get_notes(db: Session, skip: int = 0, limit: int = 100, order_by: str = "updated_at", order_desc: bool = True) -> List[Note]:
        """获取笔记列表"""
        query = db.query(Note)
        
        # 排序
        if hasattr(Note, order_by):
            order_column = getattr(Note, order_by)
            if order_desc:
                query = query.order_by(desc(order_column))
            else:
                query = query.order_by(asc(order_column))
        
        return query.offset(skip).limit(limit).all()
    
    @staticmethod
    def get_notes_count(db: Session) -> int:
        """获取笔记总数"""
        return db.query(Note).count()
    
    @staticmethod
    def create_note(db: Session, note: NoteCreate) -> Note:
        """创建新笔记"""
        db_note = Note(
            title=note.title,
            content=note.content,
            tags=None,  # 初始创建时标签为空，后续通过AI生成
            embedding=None  # 初始创建时向量为空，后续通过AI生成
        )
        db.add(db_note)
        db.commit()
        db.refresh(db_note)
        return db_note
    
    @staticmethod
    def update_note(db: Session, note_id: int, note_update: NoteUpdate) -> Optional[Note]:
        """更新笔记"""
        db_note = db.query(Note).filter(Note.id == note_id).first()
        if not db_note:
            return None
        
        # 更新字段
        update_data = note_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_note, field, value)
        
        # 更新时间
        db_note.updated_at = datetime.utcnow()
        
        db.commit()
        db.refresh(db_note)
        return db_note
    
    @staticmethod
    def delete_note(db: Session, note_id: int) -> bool:
        """删除笔记"""
        db_note = db.query(Note).filter(Note.id == note_id).first()
        if not db_note:
            return False
        
        db.delete(db_note)
        db.commit()
        return True
    
    @staticmethod
    def update_note_tags(db: Session, note_id: int, tags: List[str]) -> Optional[Note]:
        """更新笔记标签"""
        db_note = db.query(Note).filter(Note.id == note_id).first()
        if not db_note:
            return None
        
        # 将标签列表转换为JSON字符串存储
        db_note.tags = json.dumps(tags, ensure_ascii=False)
        db_note.updated_at = datetime.utcnow()
        
        db.commit()
        db.refresh(db_note)
        return db_note
    
    @staticmethod
    def update_note_embedding(db: Session, note_id: int, embedding: List[float]) -> Optional[Note]:
        """更新笔记的向量嵌入"""
        db_note = db.query(Note).filter(Note.id == note_id).first()
        if not db_note:
            return None
        
        # 将向量转换为JSON字符串存储
        db_note.embedding = json.dumps(embedding)
        db_note.updated_at = datetime.utcnow()
        
        db.commit()
        db.refresh(db_note)
        return db_note
    
    @staticmethod
    def get_notes_with_embeddings(db: Session) -> List[Note]:
        """获取所有有向量嵌入的笔记（用于语义搜索）"""
        return db.query(Note).filter(Note.embedding.isnot(None)).all()
    
    @staticmethod
    def search_notes_by_title_content(db: Session, query: str, limit: int = 10) -> List[Note]:
        """根据标题和内容进行文本搜索"""
        search_pattern = f"%{query}%"
        return db.query(Note).filter(
            (Note.title.like(search_pattern)) | 
            (Note.content.like(search_pattern))
        ).order_by(desc(Note.updated_at)).limit(limit).all()
    
    @staticmethod
    def search_notes_by_text(db: Session, query: str, limit: int = 10) -> List[Note]:
        """根据标题和内容搜索笔记"""
        from sqlalchemy import or_
        return db.query(Note).filter(
            or_(
                Note.title.contains(query),
                Note.content.contains(query)
            )
        ).limit(limit).all()
    
    @staticmethod
    def get_notes_with_embeddings(db: Session) -> List[Note]:
        """获取所有有向量嵌入的笔记"""
        return db.query(Note).filter(Note.embedding.isnot(None)).all()

# 创建CRUD实例
note_crud = NoteCRUD()