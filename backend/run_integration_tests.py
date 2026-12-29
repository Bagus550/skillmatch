import sys, os
os.chdir(os.path.dirname(__file__))
sys.path.insert(0, os.path.dirname(__file__))
import pytest
sys.exit(pytest.main(["tests/integration", "-v", "--tb=short", "--no-header"]))
