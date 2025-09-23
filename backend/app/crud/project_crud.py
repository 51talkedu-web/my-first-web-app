from sqlalchemy.orm import Session
from typing import List, Optional

from app.models import Project
from app.schemas import ProjectCreate, ProjectUpdate

def get_project(db: Session, project_id: int) -> Optional[Project]:
    """获取单个项目"""
    return db.query(Project).filter(Project.id == project_id).first()

def get_projects(db: Session, skip: int = 0, limit: int = 100) -> List[Project]:
    """获取项目列表"""
    return db.query(Project).offset(skip).limit(limit).all()

def create_project(db: Session, project: ProjectCreate) -> Project:
    """创建新项目"""
    db_project = Project(
        name=project.name,
        description=project.description
    )
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project

def update_project(db: Session, project_id: int, project_update: ProjectUpdate) -> Optional[Project]:
    """更新项目"""
    db_project = get_project(db, project_id=project_id)
    if db_project is None:
        return None
    
    update_data = project_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_project, key, value)
    
    db.commit()
    db.refresh(db_project)
    return db_project

def delete_project(db: Session, project_id: int) -> bool:
    """删除项目"""
    db_project = get_project(db, project_id=project_id)
    if db_project is None:
        return False
    
    db.delete(db_project)
    db.commit()
    return True