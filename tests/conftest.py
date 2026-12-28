import sys
from pathlib import Path

# 俾 pytest 搵到 backend/app
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
