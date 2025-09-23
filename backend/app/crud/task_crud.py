from sqlalchemy.orm import Session
from typing import List, Optional

from app.models import Task
from app.schemas import TaskCreate, TaskUpdate

def get_task(db: Session, task_id: int) -> Optional[Task]:
    """获取单个任务"""
    return db.query(Task).filter(Task.id == task_id).first()

def get_tasks(db: Session, project_id: int) -> List[Task]:
    """获取项目下的所有任务"""
    return db.query(Task).filter(Task.project_id == project_id).all()

def get_tasks_by_status(db: Session, project_id: int, status: str) -> List[Task]:
    """获取项目下特定状态的任务"""
    return db.query(Task).filter(Task.project_id == project_id, Task.status == status).all()

def create_task(db: Session, task: TaskCreate) -> Task:
    """创建新任务"""
    db_task = Task(
        project_id=task.project_id,
        title=task.title,
        description=task.description,
        due_date=task.due_date,
        priority=task.priority,
        status=task.status
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

def update_task(db: Session, task_id: int, task_update: TaskUpdate) -> Optional[Task]:
    """更新任务"""
    db_task = get_task(db, task_id=task_id)
    if db_task is None:
        return None
    
    update_data = task_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_task, key, value)
    
    db.commit()
    db.refresh(db_task)
    return db_task

def delete_task(db: Session, task_id: int) -> bool:
    """删除任务"""
    db_task = get_task(db, task_id=task_id)
    if db_task is None:
        return False
    
    db.delete(db_task)
    db.commit()
    return True