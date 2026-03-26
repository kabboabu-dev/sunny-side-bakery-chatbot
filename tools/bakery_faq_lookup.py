#!/usr/bin/env python3
"""
bakery_faq_lookup.py

Deterministic FAQ lookup tool for the Sunny Side Bakery chatbot.
Searches the FAQ knowledge base using keyword matching and returns
the best matching answer as JSON.

Usage:
    python tools/bakery_faq_lookup.py "what are your hours"

Output (JSON):
    {
        "matched": true,
        "category": "hours",
        "question": "What are your hours?",
        "answer": "We are open Tuesday through Sunday...",
        "confidence": 0.91
    }
"""

import json
import sys
import os
import re
from pathlib import Path


FAQ_DATA_PATH = Path(__file__).parent / "bakery_faq_data.json"
LOG_PATH = Path(__file__).parent.parent / ".tmp" / "unanswered_faq.log"


def normalize(text: str) -> str:
    """Lowercase, strip punctuation, collapse whitespace."""
    text = text.lower()
    text = re.sub(r"[^\w\s]", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def score_match(query_tokens: set, candidate_tokens: set) -> float:
    """
    Jaccard-style overlap score between query and candidate token sets.
    Returns a float between 0.0 and 1.0.
    """
    if not candidate_tokens:
        return 0.0
    intersection = query_tokens & candidate_tokens
    union = query_tokens | candidate_tokens
    return len(intersection) / len(union)


def find_best_match(query: str, faqs: list) -> dict:
    """
    Score every FAQ entry against the query and return the best match.
    """
    query_tokens = set(normalize(query).split())
    best_score = 0.0
    best_entry = None

    for entry in faqs:
        # Score against each trigger question in the entry
        for trigger in entry["questions"]:
            trigger_tokens = set(normalize(trigger).split())
            s = score_match(query_tokens, trigger_tokens)
            if s > best_score:
                best_score = s
                best_entry = entry

    return best_entry, best_score


def log_unanswered(query: str) -> None:
    """Append unanswered query to the log file for later review."""
    try:
        LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
        with open(LOG_PATH, "a", encoding="utf-8") as f:
            from datetime import datetime
            f.write(f"[{datetime.now().isoformat()}] {query}\n")
    except Exception:
        pass  # Logging failure should never crash the tool


def lookup(query: str) -> dict:
    """Main lookup function. Returns a result dict."""
    if not query or not query.strip():
        return {
            "matched": False,
            "category": None,
            "question": None,
            "answer": None,
            "confidence": 0.0,
            "error": "Empty query provided."
        }

    # Load FAQ data
    if not FAQ_DATA_PATH.exists():
        return {
            "matched": False,
            "category": None,
            "question": None,
            "answer": None,
            "confidence": 0.0,
            "error": f"FAQ data file not found: {FAQ_DATA_PATH}"
        }

    with open(FAQ_DATA_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    faqs = data.get("faqs", [])
    if not faqs:
        return {
            "matched": False,
            "category": None,
            "question": None,
            "answer": None,
            "confidence": 0.0,
            "error": "FAQ data is empty."
        }

    best_entry, best_score = find_best_match(query, faqs)

    CONFIDENCE_THRESHOLD = 0.15  # minimum to count as a match

    if best_entry and best_score >= CONFIDENCE_THRESHOLD:
        return {
            "matched": True,
            "category": best_entry["category"],
            "question": best_entry["questions"][0],
            "answer": best_entry["answer"],
            "confidence": round(best_score, 4)
        }
    else:
        log_unanswered(query)
        return {
            "matched": False,
            "category": None,
            "question": query,
            "answer": None,
            "confidence": round(best_score, 4) if best_entry else 0.0
        }


def main():
    if len(sys.argv) < 2:
        print(json.dumps({
            "matched": False,
            "error": "Usage: python bakery_faq_lookup.py \"<customer question>\""
        }))
        sys.exit(1)

    query = " ".join(sys.argv[1:])
    result = lookup(query)
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
