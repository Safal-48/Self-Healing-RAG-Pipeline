import sys
import os

# Override sqlite3 for ChromaDB compatibility on Vercel
try:
    import pysqlite3
    sys.modules["sqlite3"] = sys.modules.pop("pysqlite3")
except ImportError:
    pass

# Ensure api directory is in Python path for Vercel
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.main import app
