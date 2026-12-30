import os
from dataclasses import dataclass


@dataclass
class Settings:
    api_key: str
    model: str
    base_url: str
    mock: bool


def get_settings() -> Settings:
    api_key = os.getenv("LONG_CAT_KEY_20261228", "")
    return Settings(
        api_key=api_key,
        model=os.getenv("LONGCAT_MODEL", "LongCat-2.6-Flash-Preview"),
        base_url=os.getenv("LONGCAT_BASE_URL", "https://api.longcat.chat/openai"),
        # 无 key 时自动进入 mock 模式，方便本地开发与测试
        mock=os.getenv("UKKEI_MOCK") == "1" or not api_key,
    )
