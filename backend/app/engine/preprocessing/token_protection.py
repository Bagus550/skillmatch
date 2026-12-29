"""
Technical token protection.

Identifies and preserves technical tokens (Node.js, C++, C#, .NET, etc.)
before punctuation stripping so they cannot be corrupted by generic regex cleaning.

Strategy
--------
1. Scan the raw text for all protected tokens (longest-match first).
2. Replace each occurrence with a stable placeholder: __TECH_0__, __TECH_1__, …
3. Run the rest of the preprocessing pipeline on the placeholder text.
4. Restore the original tokens from the placeholders before returning.

This keeps token integrity while still allowing normal cleaning on surrounding text.
"""

from __future__ import annotations

import re

# ---------------------------------------------------------------------------
# Protected token list — extend as needed from dataset inspection.
# Order matters: longer / more specific tokens must come before shorter ones
# so "Node.js" is matched before "js", "React.js" before "js", etc.
# ---------------------------------------------------------------------------
PROTECTED_TOKENS: list[str] = [
    # Versioned / dotted names
    "Node.js",
    "React.js",
    "Vue.js",
    "Next.js",
    "Nuxt.js",
    "Express.js",
    "Angular.js",
    "Nest.js",
    "Three.js",
    # .NET family
    "ASP.NET",
    "ADO.NET",
    ".NET",
    # C variants — C++ and C# before bare "C"
    "C++",
    "C#",
    "F#",
    "Objective-C",
    # Slash/hyphenated tokens
    "CI/CD",
    "DevOps",
    "CodeIgniter",
    "jQuery",
    # Short single-letter languages — protect only the standalone form
    # Matched as word boundary below
]

# Build a lookup dict keyed by lowercased token for normalisation
_LOWER_MAP: dict[str, str] = {t.lower(): t for t in PROTECTED_TOKENS}

# Regex: match each protected token as a whole token (word boundaries where safe).
# We escape the token to handle dots, plus signs, hashes, and slashes.
_PATTERN = re.compile(
    r"(?<!\w)(" + "|".join(re.escape(t) for t in PROTECTED_TOKENS) + r")(?!\w)",
    re.IGNORECASE,
)

_PLACEHOLDER_PREFIX = "__TECH_"
_PLACEHOLDER_SUFFIX = "__"


def protect_tokens(text: str) -> tuple[str, dict[str, str]]:
    """
    Replace protected technical tokens in *text* with stable placeholders.

    Returns
    -------
    protected_text : str
        Text with tokens replaced by placeholders.
    restore_map : dict[str, str]
        Maps placeholder → original token text (preserving original case).
    """
    restore_map: dict[str, str] = {}
    counter = 0

    def replace(match: re.Match) -> str:
        nonlocal counter
        placeholder = f"{_PLACEHOLDER_PREFIX}{counter}{_PLACEHOLDER_SUFFIX}"
        restore_map[placeholder] = match.group(0)
        counter += 1
        return placeholder

    protected_text = _PATTERN.sub(replace, text)
    return protected_text, restore_map


def restore_tokens(text: str, restore_map: dict[str, str]) -> str:
    """Restore placeholders back to their original token text."""
    for placeholder, original in restore_map.items():
        text = text.replace(placeholder, original)
    return text


def normalize_token(token: str) -> str:
    """
    Return the canonical form of a technical token.
    Falls back to the input unchanged if not in the protected list.
    """
    return _LOWER_MAP.get(token.lower(), token)
