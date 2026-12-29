"""
Text cleaning pipeline for bilingual (Indonesian + English) job texts.

Order of operations
-------------------
1. Protect technical tokens → placeholders.
2. Remove HTML/markdown artifacts.
3. Normalize unicode and whitespace.
4. Lowercase (controlled — applied to placeholders too, but restore fixes case).
5. Remove punctuation EXCEPT inside placeholders.
6. Remove stopwords (bilingual list).
7. Restore protected tokens.

The pipeline preserves the original text in a separate field for audit.
"""

from __future__ import annotations

import re
import unicodedata

from app.engine.preprocessing.token_protection import protect_tokens, restore_tokens
from app.engine.preprocessing.stopwords import STOPWORDS_ID, STOPWORDS_EN

# Combined stopword set
_STOPWORDS: frozenset[str] = STOPWORDS_ID | STOPWORDS_EN

# Punctuation pattern — removes all punctuation except inside __TECH_n__ placeholders.
# We deliberately keep alphanumeric, spaces, and underscores (for placeholders).
_PUNCT_RE = re.compile(r"[^\w\s]", re.UNICODE)

# Multiple whitespace → single space
_WHITESPACE_RE = re.compile(r"\s+")

# HTML tag stripping (simple, not a full parser)
_HTML_RE = re.compile(r"<[^>]+>")

# Markdown bold/italic markers — deliberately excludes underscore to preserve placeholders
_MARKDOWN_RE = re.compile(r"[*~`#]")


def clean(text: str, *, keep_case: bool = False) -> str:
    """
    Full cleaning pipeline. Returns cleaned text with technical tokens preserved.

    Parameters
    ----------
    text : str
        Raw input text.
    keep_case : bool
        If True, skip lowercasing (useful when case was already normalised upstream).
    """
    if not text or not text.strip():
        return ""

    # 1. Protect technical tokens before any other transformation
    protected, restore_map = protect_tokens(text)

    # 2. Strip HTML
    protected = _HTML_RE.sub(" ", protected)

    # 3. Strip markdown markers
    protected = _MARKDOWN_RE.sub(" ", protected)

    # 4. Normalise unicode (NFC) — handles accented chars in Indonesian names
    protected = unicodedata.normalize("NFC", protected)

    # 5. Lowercase — but placeholders (__TECH_0__) must stay uppercase so restore works.
    # Strategy: lowercase the text, then uppercase only the __tech_n__ placeholders back.
    if not keep_case:
        protected = protected.lower()
        # Re-uppercase placeholders so restore_map keys still match
        import re as _re
        protected = _re.sub(r"(__tech_\d+__)", lambda m: m.group(1).upper(), protected)

    # 6. Remove punctuation (safe — placeholders only contain [A-Za-z0-9_])
    protected = _PUNCT_RE.sub(" ", protected)

    # 7. Normalise whitespace
    protected = _WHITESPACE_RE.sub(" ", protected).strip()

    # 8. Remove stopwords
    tokens = protected.split()
    filtered = [t for t in tokens if t not in _STOPWORDS and t.strip()]
    protected = " ".join(filtered)

    # 9. Restore technical tokens
    result = restore_tokens(protected, restore_map)

    return result


def clean_skills_text(skills_raw: str) -> list[str]:
    """
    Split a comma/pipe/newline-separated skills string and clean each skill name.
    Returns a deduplicated list preserving order.
    """
    separators = re.compile(r"[,|;\n]+")
    parts = separators.split(skills_raw)
    seen: set[str] = set()
    result: list[str] = []
    for part in parts:
        s = part.strip()
        if s and s.lower() not in seen:
            seen.add(s.lower())
            result.append(s)
    return result
