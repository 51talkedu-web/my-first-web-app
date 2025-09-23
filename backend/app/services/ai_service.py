import os
import json
import requests
from typing import List, Dict, Any, Optional
import numpy as np
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

class AIService:
    """AI服务类，处理所有AI相关功能"""
    
    def __init__(self):
        self.api_key = os.getenv("OPENROUTER_API_KEY")
        self.base_url = os.getenv("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1")
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:5173",
            "X-Title": "AI智能记事本"
        }
        
        # 默认模型配置
        self.chat_model = "anthropic/claude-3-5-sonnet-20241022"  # 用于AI对话、文本润色和标签生成
        self.embedding_model = "openai/text-embedding-ada-002"  # 用于向量嵌入
    
    def _make_request(self, endpoint: str, data: Dict[str, Any]) -> Dict[str, Any]:
        """发送API请求的通用方法"""
        try:
            response = requests.post(
                f"{self.base_url}/{endpoint}",
                headers=self.headers,
                json=data,
                timeout=30
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            raise Exception(f"API请求失败: {str(e)}")
        except json.JSONDecodeError as e:
            raise Exception(f"API响应解析失败: {str(e)}")
    
    def rewrite_text(self, text: str) -> str:
        """文本润色功能"""
        if not text.strip():
            raise ValueError("输入文本不能为空")
        
        prompt = f"""请帮我润色和改写以下文字，使其更加流畅、准确和优雅。保持原意不变，但提升表达质量：

原文：
{text}

请直接返回润色后的文字，不要添加任何解释或说明。"""
        
        data = {
            "model": self.chat_model,
            "messages": [
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "temperature": 0.7,
            "max_tokens": 2000
        }
        
        try:
            response = self._make_request("chat/completions", data)
            rewritten_text = response["choices"][0]["message"]["content"].strip()
            return rewritten_text
        except Exception as e:
            raise Exception(f"文本润色失败: {str(e)}")
    
    def generate_tags(self, content: str) -> List[str]:
        """自动生成标签功能"""
        if not content.strip():
            return []
        
        prompt = f"""请为以下笔记内容生成3-5个最相关的关键词标签。标签应该简洁明了，能够准确概括内容的主题和要点。

笔记内容：
{content}

请以JSON数组格式返回标签，例如：["标签1", "标签2", "标签3"]
只返回JSON数组，不要添加任何其他文字。"""
        
        data = {
            "model": self.chat_model,
            "messages": [
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "temperature": 0.5,
            "max_tokens": 200
        }
        
        try:
            response = self._make_request("chat/completions", data)
            tags_text = response["choices"][0]["message"]["content"].strip()
            
            # 尝试解析JSON
            try:
                tags = json.loads(tags_text)
                if isinstance(tags, list) and all(isinstance(tag, str) for tag in tags):
                    # 限制标签数量和长度
                    return [tag.strip()[:20] for tag in tags[:5] if tag.strip()]
                else:
                    raise ValueError("标签格式不正确")
            except json.JSONDecodeError:
                # 如果JSON解析失败，尝试从文本中提取标签
                return self._extract_tags_from_text(tags_text)
                
        except Exception as e:
            print(f"标签生成失败: {str(e)}")
            return []
    
    def _extract_tags_from_text(self, text: str) -> List[str]:
        """从文本中提取标签的备用方法"""
        # 简单的文本处理，提取可能的标签
        import re
        
        # 移除常见的标点符号和格式
        cleaned_text = re.sub(r'[\[\]"\',，。！？；：]', ' ', text)
        words = cleaned_text.split()
        
        # 过滤和清理标签
        tags = []
        for word in words:
            word = word.strip()
            if len(word) >= 2 and len(word) <= 10 and word.isalnum():
                tags.append(word)
                if len(tags) >= 5:
                    break
        
        return tags[:5]
    
    def get_embedding(self, text: str) -> List[float]:
        """获取文本的向量嵌入"""
        if not text.strip():
            raise ValueError("输入文本不能为空")
        
        data = {
            "model": self.embedding_model,
            "input": text
        }
        
        try:
            response = self._make_request("embeddings", data)
            embedding = response["data"][0]["embedding"]
            return embedding
        except Exception as e:
            raise Exception(f"向量嵌入生成失败: {str(e)}")
    
    def calculate_similarity(self, embedding1: List[float], embedding2: List[float]) -> float:
        """计算两个向量的余弦相似度"""
        try:
            # 转换为numpy数组
            vec1 = np.array(embedding1)
            vec2 = np.array(embedding2)
            
            # 计算余弦相似度
            dot_product = np.dot(vec1, vec2)
            norm1 = np.linalg.norm(vec1)
            norm2 = np.linalg.norm(vec2)
            
            if norm1 == 0 or norm2 == 0:
                return 0.0
            
            similarity = dot_product / (norm1 * norm2)
            return float(similarity)
        except Exception as e:
            print(f"相似度计算失败: {str(e)}")
            return 0.0
    
    def semantic_search(self, query: str, note_embeddings: List[Dict[str, Any]], limit: int = 10) -> List[Dict[str, Any]]:
        """语义搜索功能"""
        if not query.strip():
            return []
        
        try:
            # 获取查询的向量嵌入
            query_embedding = self.get_embedding(query)
            
            # 计算与所有笔记的相似度
            results = []
            for note_data in note_embeddings:
                try:
                    note_embedding = json.loads(note_data["embedding"])
                    similarity = self.calculate_similarity(query_embedding, note_embedding)
                    
                    results.append({
                        "id": note_data["id"],
                        "title": note_data["title"],
                        "content": note_data["content"],
                        "similarity_score": similarity
                    })
                except Exception as e:
                    print(f"处理笔记 {note_data.get('id', 'unknown')} 时出错: {str(e)}")
                    continue
            
            # 按相似度排序并返回前N个结果
            results.sort(key=lambda x: x["similarity_score"], reverse=True)
            return results[:limit]
            
        except Exception as e:
            raise Exception(f"语义搜索失败: {str(e)}")
    
    def chat_with_ai(self, message: str, history: Optional[List[Dict[str, str]]] = None) -> str:
        """AI聊天对话功能"""
        if not message.strip():
            raise ValueError("消息内容不能为空")
        
        # 构建对话历史
        messages = []
        
        # 添加系统提示
        messages.append({
            "role": "system",
            "content": "你是一个智能助手，专门帮助用户管理笔记和提供各种帮助。请用友好、专业的语气回答用户的问题。如果用户询问笔记相关的问题，你可以提供建议和指导。"
        })
        
        # 添加历史对话（最多保留最近10轮对话）
        if history:
            recent_history = history[-20:]  # 保留最近20条消息（10轮对话）
            for msg in recent_history:
                if msg.get("role") in ["user", "assistant"] and msg.get("content"):
                    messages.append({
                        "role": msg["role"],
                        "content": msg["content"]
                    })
        
        # 添加当前用户消息
        messages.append({
            "role": "user",
            "content": message
        })
        
        data = {
            "model": self.chat_model,
            "messages": messages,
            "temperature": 0.7,
            "max_tokens": 1000
        }
        
        try:
            response = self._make_request("chat/completions", data)
            ai_response = response["choices"][0]["message"]["content"].strip()
            return ai_response
        except Exception as e:
            raise Exception(f"AI对话失败: {str(e)}")

# 创建AI服务实例
ai_service = AIService()