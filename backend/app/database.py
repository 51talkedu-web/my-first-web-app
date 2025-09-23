from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

# 数据库URL配置
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./notes.db")

# 创建数据库引擎
# SQLite特殊配置：check_same_thread=False 允许多线程访问
if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        DATABASE_URL, 
        connect_args={"check_same_thread": False},
        echo=False  # 设置为True可以看到SQL语句
    )
else:
    engine = create_engine(DATABASE_URL, echo=False)

# 创建会话工厂
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 声明基类
Base = declarative_base()

def get_db():
    """获取数据库会话的依赖注入函数"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_tables():
    """创建所有数据表"""
    from app.models import Base
    Base.metadata.create_all(bind=engine)
    print("数据库表创建完成")

def drop_tables():
    """删除所有数据表（谨慎使用）"""
    from app.models import Base
    Base.metadata.drop_all(bind=engine)
    print("数据库表删除完成")

if __name__ == "__main__":
    # 直接运行此文件时创建表
    create_tables()