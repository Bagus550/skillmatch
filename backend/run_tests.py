"""Run pytest programmatically to avoid PowerShell path issues."""
import sys
import os

os.chdir(os.path.dirname(__file__))
sys.path.insert(0, os.path.dirname(__file__))

import pytest
result = pytest.main([
    "tests/unit",
    "-v",
    "--tb=short",
    "--no-header",
])
sys.exit(result)
