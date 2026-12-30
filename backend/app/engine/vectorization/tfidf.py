"""
TF-IDF vectorizer factory.

One vectorizer is created per field (skills, position, experience, location).
Each vectorizer is fitted on a combined corpus of both candidate and job texts
to ensure consistent vocabulary and IDF values.

Design decisions (per AGENTS.md)
---------------------------------
- token_pattern: custom regex preserving technical tokens (hyphens, dots, plus, hash)
- lowercase=False: lowercasing is handled upstream in the cleaner with token protection
- ngram_range=(1, 2): captures bigrams like "data analyst", "machine learning"
- sublinear_tf=True: dampens effect of repeated terms
- norm="l2": standard cosine-compatible normalisation
- min_df=1: appropriate for small corpora; raise for large corpora
"""

from __future__ import annotations

from sklearn.feature_extraction.text import TfidfVectorizer

# Token pattern that keeps:
#   - normal words: \w+
#   - dotted tokens: Node.js, React.js, .NET (via \w*\.\w+)
#   - C++ and similar: \w+\+\+
#   - C# and F#: \w+#
#   - __TECH_n__ placeholders: __\w+__
_TOKEN_PATTERN = (
    r"(?:"
    r"__\w+__"          # __TECH_0__ placeholders
    r"|\w+\+\+"         # C++
    r"|\w+#"            # C#, F#
    r"|\.\w+"           # .NET
    r"|\w+\.\w+"        # Node.js, React.js
    r"|\w+"             # normal words
    r")"
)


def make_tfidf_vectorizer(**kwargs) -> TfidfVectorizer:
    """
    Return a TfidfVectorizer configured for bilingual job text.

    Extra kwargs override defaults (useful in experiments to test ngram_range, etc.).
    """
    defaults = dict(
        token_pattern=_TOKEN_PATTERN,
        lowercase=False,          # cleaner handles this with token protection
        ngram_range=(1, 2),
        sublinear_tf=True,
        norm="l2",
        min_df=1,
        max_features=20_000,
    )
    defaults.update(kwargs)
    return TfidfVectorizer(**defaults)
