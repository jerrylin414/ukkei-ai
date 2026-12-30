from functools import lru_cache

from app.config import Settings, get_settings
from app.services.llm_client import LLMClient
from app.services.scam_checker import ScamChecker


@lru_cache
def get_cached_settings() -> Settings:
    """Settings 只读取一次环境变量，之后使用缓存。"""
    return get_settings()


def get_scam_checker() -> ScamChecker:
    """每次请求创建一个 checker，LLMClient 内部根据 settings 决定使用 mock 还是真实调用。"""
    return ScamChecker(LLMClient(get_cached_settings()))