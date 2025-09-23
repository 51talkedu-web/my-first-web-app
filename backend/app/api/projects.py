from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.crud import project_crud, task_crud
from app.schemas import Project, ProjectCreate, ProjectUpdate, Task, TaskCreate, TaskUpdate

router = APIRouter()

# 项目相关路由
@router.post("/", response_model=Project, status_code=status.HTTP_201_CREATED)
def create_project(project: ProjectCreate, db: Session = Depends(get_db)):
    """创建新项目"""
    return project_crud.create_project(db=db, project=project)

@router.get("/", response_model=List[Project])
def read_projects(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """获取项目列表"""
    projects = project_crud.get_projects(db, skip=skip, limit=limit)
    return projects

@router.get("/{project_id}", response_model=Project)
def read_project(project_id: int, db: Session = Depends(get_db)):
    """获取单个项目详情"""
    db_project = project_crud.get_project(db, project_id=project_id)
    if db_project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    return db_project

@router.put("/{project_id}", response_model=Project)
def update_project(project_id: int, project: ProjectUpdate, db: Session = Depends(get_db)):
    """更新项目"""
    db_project = project_crud.update_project(db, project_id=project_id, project_update=project)
    if db_project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    return db_project

@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: int, db: Session = Depends(get_db)):
    """删除项目"""
    success = project_crud.delete_project(db, project_id=project_id)
    if not success:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"ok": True}

# 任务相关路由
@router.post("/{project_id}/tasks", response_model=Task, status_code=status.HTTP_201_CREATED)
def create_task(project_id: int, task: TaskCreate, db: Session = Depends(get_db)):
    """创建新任务"""
    # 确保项目存在
    db_project = project_crud.get_project(db, project_id=project_id)
    if db_project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # 确保任务关联到正确的项目
    task_data = task.dict()
    task_data["project_id"] = project_id
    
    return task_crud.create_task(db=db, task=TaskCreate(**task_data))

@router.get("/{project_id}/tasks", response_model=List[Task])
def read_tasks(project_id: int, status: Optional[str] = None, db: Session = Depends(get_db)):
    """获取项目下的任务列表，可选按状态过滤"""
    # 确保项目存在
    db_project = project_crud.get_project(db, project_id=project_id)
    if db_project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if status:
        tasks = task_crud.get_tasks_by_status(db, project_id=project_id, status=status)
    else:
        tasks = task_crud.get_tasks(db, project_id=project_id)
    
    return tasks

@router.get("/{project_id}/tasks/{task_id}", response_model=Task)
def read_task(project_id: int, task_id: int, db: Session = Depends(get_db)):
    """获取单个任务详情"""
    task = task_crud.get_task(db, task_id=task_id)
    if task is None or task.project_id != project_id:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

@router.put("/{project_id}/tasks/{task_id}", response_model=Task)
def update_task(project_id: int, task_id: int, task: TaskUpdate, db: Session = Depends(get_db)):
    """更新任务"""
    # 确保任务存在且属于指定项目
    db_task = task_crud.get_task(db, task_id=task_id)
    if db_task is None or db_task.project_id != project_id:
        raise HTTPException(status_code=404, detail="Task not found")
    
    updated_task = task_crud.update_task(db, task_id=task_id, task_update=task)
    return updated_task

@router.delete("/{project_id}/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(project_id: int, task_id: int, db: Session = Depends(get_db)):
    """删除任务"""
    # 确保任务存在且属于指定项目
    db_task = task_crud.get_task(db, task_id=task_id)
    if db_task is None or db_task.project_id != project_id:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task_crud.delete_task(db, task_id=task_id)
    return {"ok": True}