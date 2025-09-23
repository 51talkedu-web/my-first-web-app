from sqlalchemy.orm import Session
from typing import List, Optional

from app.models import Note
from app.schemas import NoteCreate, NoteUpdate

def get_note(db: Session, note_id: int) -> Optional[Note]:
    """获取单个笔记"""
    return db.query(Note).filter(Note.id == note_id).first()

def get_notes(db: Session, skip: int = 0, limit: int = 100) -> List[Note]:
    """获取笔记列表"""
    return db.query(Note).order_by(Note.updated_at.desc()).offset(skip).limit(limit).all()

def create_note(db: Session, note: NoteCreate) -> Note:
    """创建新笔记"""
    db_note = Note(
        title=note.title,
        content=note.content
    )
    db.add(db_note)
    db.commit()
    db.refresh(db_note)
    return db_note

def update_note(db: Session, note_id: int, note_update: NoteUpdate) -> Optional[Note]:
    """更新笔记"""
    db_note = get_note(db, note_id=note_id)
    if db_note is None:
        return None
    
    update_data = note_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_note, key, value)
    
    db.commit()
    db.refresh(db_note)
    return db_note

def delete_note(db: Session, note_id: int) -> bool:
    """删除笔记"""
    db_note = get_note(db, note_id=note_id)
    if db_note is None:
        return False
    
    db.delete(db_note)
    db.commit()
    return True

def search_notes(db: Session, query: str) -> List[Note]:
    """搜索笔记"""
    search = f"%{query}%"
    return db.query(Note).filter(
        Note.title.ilike(search) | Note.content.ilike(search)
    ).order_by(Note.updated_at.desc()).all()