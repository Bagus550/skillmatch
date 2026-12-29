"""
Bilingual stopword sets for Indonesian and English.

These are hand-curated minimal lists. Extend from NLTK or a custom corpus
when available, but only after verifying that technical terms are not affected.
"""

from __future__ import annotations

STOPWORDS_ID: frozenset[str] = frozenset({
    "dan", "di", "ke", "dari", "yang", "untuk", "dengan", "pada", "ini",
    "itu", "atau", "juga", "dalam", "tidak", "adalah", "akan", "sudah",
    "bisa", "ada", "saya", "kami", "kita", "mereka", "anda", "telah",
    "oleh", "sebuah", "lebih", "dapat", "harus", "seperti", "sebagai",
    "bahwa", "karena", "jika", "maka", "serta", "namun", "namun",
    "antara", "setiap", "semua", "nya", "pun", "pula", "saja", "lain",
    "yaitu", "yakni", "sampai", "selama", "setelah", "sebelum",
    "terhadap", "tentang", "melalui", "hal", "cara", "tahun",
})

STOPWORDS_EN: frozenset[str] = frozenset({
    "a", "an", "the", "and", "or", "but", "in", "on", "at", "to",
    "for", "of", "with", "by", "from", "is", "are", "was", "were",
    "be", "been", "being", "have", "has", "had", "do", "does", "did",
    "will", "would", "could", "should", "may", "might", "must",
    "that", "this", "these", "those", "it", "its", "we", "our",
    "you", "your", "they", "their", "he", "she", "his", "her",
    "not", "no", "nor", "so", "yet", "both", "either", "neither",
    "each", "every", "any", "all", "some", "few", "more", "most",
    "other", "such", "than", "too", "very", "just", "as", "if",
    "then", "because", "while", "although", "however", "therefore",
    "about", "above", "after", "before", "between", "during",
    "through", "without", "within", "along", "following", "across",
    "into", "onto", "upon", "up", "down", "out", "over", "under",
    "back", "around", "per",
    # Common job-posting filler words
    "responsible", "ability", "skills", "skill", "experience",
    "knowledge", "understanding", "strong", "good", "excellent",
    "required", "preferred", "plus", "including", "include",
    "work", "working", "team", "us", "join", "looking",
})
