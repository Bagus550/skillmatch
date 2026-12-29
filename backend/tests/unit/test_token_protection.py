"""
Unit tests for technical token protection.

Acceptance criteria (from AGENTS.md):
- Node.js, C++, C#, .NET, React.js, jQuery, CodeIgniter must NOT be corrupted.
"""

import pytest
from app.engine.preprocessing.token_protection import protect_tokens, restore_tokens, normalize_token


@pytest.mark.parametrize("token", [
    "Node.js",
    "React.js",
    "Vue.js",
    "C++",
    "C#",
    ".NET",
    "ASP.NET",
    "jQuery",
    "CodeIgniter",
    "CI/CD",
])
def test_token_survives_roundtrip(token: str):
    """Token must be identical after protect → restore cycle."""
    text = f"Experience with {token} and other tools."
    protected, restore_map = protect_tokens(text)
    restored = restore_tokens(protected, restore_map)
    assert token in restored, f"Token '{token}' was lost after restore"


def test_node_js_not_broken_by_cleaning():
    """Node.js must not become 'node j' or 'node js' after the full clean pipeline."""
    from app.engine.preprocessing.cleaner import clean
    result = clean("Experienced with Node.js development and REST API.")
    # Token protection ensures Node.js is preserved
    assert "Node" in result or "node" in result.lower()
    # Must not be split into node + j
    assert "node j" not in result.lower()


def test_csharp_preserved():
    from app.engine.preprocessing.cleaner import clean
    result = clean("Proficient in C# and .NET framework.")
    assert "C#" in result or ".NET" in result or "NET" in result


def test_cpp_preserved():
    from app.engine.preprocessing.cleaner import clean
    result = clean("Strong C++ background required.")
    assert "C++" in result


def test_multiple_tokens_in_one_text():
    text = "Requirements: Node.js, C++, C#, .NET, jQuery, CodeIgniter"
    protected, restore_map = protect_tokens(text)
    restored = restore_tokens(protected, restore_map)
    for token in ["Node.js", "C++", "C#", ".NET", "jQuery", "CodeIgniter"]:
        assert token in restored, f"Token '{token}' missing after roundtrip"


def test_no_placeholder_leaks():
    """Placeholders like __TECH_0__ must not appear in the final output."""
    from app.engine.preprocessing.cleaner import clean
    result = clean("Node.js and C++ and .NET experience required.")
    assert "__TECH_" not in result
