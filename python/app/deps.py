from functools import lru_cache

from app.config import Settings, get_settings
from app.services.llm_client import LLMClient
from app.services.scam_checker import ScamChecker


@lru_cache
def get_cached_settings() -> Settings:
    """Settings 只讀一次環境變量，之後 cache 住。"""
    return get_settings()


def get_scam_checker() -> ScamChecker:
    """每次請求建一個 checker（LLMClient 內部會用 settings 決定 mock 定真調用）。"""
    return ScamChecker(LLMClient(get_cached_settings()))