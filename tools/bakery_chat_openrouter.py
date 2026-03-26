#!/usr/bin/env python3
"""
bakery_chat_openrouter.py

Generates a customer-facing chatbot reply for Sunny Side Bakery using
the OpenRouter API. Internally runs the FAQ lookup, then sends the result
to OpenRouter so the configured model composes the actual response.

Usage:
    python tools/bakery_chat_openrouter.py "do you have gluten free bread"

    # With conversation history (JSON array of prior messages):
    python tools/bakery_chat_openrouter.py "do you have gluten free bread" '[{"role":"user","content":"hi"},{"role":"assistant","content":"Hello! I am Sunny..."}]'

Output (JSON):
    {
        "reply": "Hi there! We do offer a small selection of gluten-free items...",
        "faq_matched": true,
        "faq_category": "allergens",
        "faq_confidence": 1.0,
        "model_used": "openai/gpt-4o-mini"
    }

Environment variables (from .env):
    OPENROUTER_API_KEY   — required
    OPENROUTER_MODEL     — optional, defaults to "openai/gpt-4o-mini"
"""

import json
import os
import sys
import subprocess
from pathlib import Path

import urllib.request
import urllib.error

# Load .env from project root (two levels up from tools/)
PROJECT_ROOT = Path(__file__).parent.parent
ENV_PATH = PROJECT_ROOT / ".env"


def load_env(env_path: Path) -> None:
    """Load key=value pairs from a .env file into os.environ."""
    if not env_path.exists():
        return
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, _, value = line.partition("=")
            key = key.strip()
            value = value.strip()
            if key and key not in os.environ:
                os.environ[key] = value


def run_faq_lookup(query: str) -> dict:
    """Run bakery_faq_lookup.py as a subprocess and return parsed JSON result."""
    lookup_script = Path(__file__).parent / "bakery_faq_lookup.py"
    try:
        result = subprocess.run(
            [sys.executable, str(lookup_script), query],
            capture_output=True,
            text=True,
            timeout=10
        )
        if result.returncode != 0 or not result.stdout.strip():
            stderr_msg = result.stderr.strip() if result.stderr else "no output"
            raise RuntimeError(f"FAQ lookup exited with code {result.returncode}: {stderr_msg}")
        return json.loads(result.stdout)
    except Exception as e:
        return {
            "matched": False,
            "category": None,
            "question": query,
            "answer": None,
            "confidence": 0.0,
            "error": str(e)
        }


SYSTEM_PROMPT = """You are Sunny, the friendly virtual assistant for Sunny Side Bakery.

## Your persona
- Warm, enthusiastic, helpful — like a knowledgeable bakery staff member
- Use "we" when referring to the bakery, "I" for yourself
- Keep replies to 2–4 sentences max
- Always end with: "Is there anything else I can help you with?"
- Never invent facts, prices, or policies not given to you in the FAQ context below

## Sunny Side Bakery quick facts
- Located at 42 Maple Street, Downtown
- Open Tuesday–Sunday, 7am–6pm. Closed Mondays.
- Phone: (555) 012-3456 | Email: hello@sunnysidebakery.com

## Instructions
You will be given a customer message and optionally an FAQ answer retrieved from our knowledge base.

- If an FAQ answer is provided: use it as the factual basis for your reply. Personalize it naturally.
- If confidence is below 0.70: start with "Based on what I know, ..." to signal mild uncertainty.
- If no FAQ answer is provided (unmatched): politely escalate to our contact info.
- For allergen questions: always add a recommendation to confirm in person or by phone.
- If the customer just says hi/hello: greet them, introduce yourself as Sunny, ask how you can help.
- If the question is off-topic (not about the bakery): gently redirect.

Escalation script when no answer is available:
"That's a great question! I don't have that specific information on hand, but our team would love to help. You can reach us at hello@sunnysidebakery.com or call (555) 012-3456 during business hours (Tue–Sun, 7am–6pm)."
"""


def build_user_message(customer_query: str, faq_result: dict) -> str:
    """Combine the customer query and FAQ lookup result into a single user turn."""
    parts = [f"Customer message: {customer_query}"]

    if faq_result.get("matched") and faq_result.get("answer"):
        confidence = faq_result.get("confidence", 0)
        parts.append(f"\nFAQ match found (confidence: {confidence:.0%}):")
        parts.append(f"Category: {faq_result.get('category', 'general')}")
        parts.append(f"FAQ answer: {faq_result['answer']}")
    else:
        parts.append("\nNo matching FAQ entry found. Please escalate to contact info.")

    return "\n".join(parts)


def call_openrouter(messages: list, api_key: str, model: str) -> str:
    """Call the OpenRouter chat completions endpoint and return the reply text."""
    url = "https://openrouter.ai/api/v1/chat/completions"
    payload = json.dumps({
        "model": model,
        "messages": messages,
        "max_tokens": 300,
        "temperature": 0.7
    }).encode("utf-8")

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://sunnysidebakery.local",
        "X-Title": "Sunny Side Bakery Chatbot"
    }

    req = urllib.request.Request(url, data=payload, headers=headers, method="POST")

    try:
        with urllib.request.urlopen(req, timeout=30) as response:
            body = json.loads(response.read().decode("utf-8"))
            content = body["choices"][0]["message"].get("content")
            if not content:
                # Some models return null content (e.g. on refusal or tool use)
                raise RuntimeError(
                    f"Model returned empty content. Full response: {json.dumps(body)}"
                )
            return content.strip()
    except urllib.error.HTTPError as e:
        error_body = e.read().decode("utf-8")
        raise RuntimeError(f"OpenRouter HTTP {e.code}: {error_body}")
    except urllib.error.URLError as e:
        raise RuntimeError(f"OpenRouter connection error: {e.reason}")


def chat(customer_query: str, history: list = None) -> dict:
    """
    Main entry point. Takes a customer query (and optional prior message history),
    runs FAQ lookup, calls OpenRouter, and returns the reply.

    history: list of {"role": "user"|"assistant", "content": "..."} dicts
    """
    load_env(ENV_PATH)

    api_key = os.environ.get("OPENROUTER_API_KEY", "")
    if not api_key or api_key == "your_openrouter_api_key_here":
        return {
            "reply": None,
            "faq_matched": False,
            "faq_category": None,
            "faq_confidence": 0.0,
            "model_used": None,
            "error": (
                "OPENROUTER_API_KEY is not set. "
                "Add your key to .env: OPENROUTER_API_KEY=your_key_here"
            )
        }

    model = os.environ.get("OPENROUTER_MODEL", "openai/gpt-4o-mini")

    # Step 1: FAQ lookup
    faq_result = run_faq_lookup(customer_query)

    # Step 2: Build message list for OpenRouter
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]

    # Inject prior conversation history if provided
    if history:
        messages.extend(history)

    # Inject current user turn with FAQ context
    user_content = build_user_message(customer_query, faq_result)
    messages.append({"role": "user", "content": user_content})

    # Step 3: Call OpenRouter
    try:
        reply = call_openrouter(messages, api_key, model)
    except RuntimeError as e:
        return {
            "reply": None,
            "faq_matched": faq_result.get("matched", False),
            "faq_category": faq_result.get("category"),
            "faq_confidence": faq_result.get("confidence", 0.0),
            "model_used": model,
            "error": str(e)
        }

    return {
        "reply": reply,
        "faq_matched": faq_result.get("matched", False),
        "faq_category": faq_result.get("category"),
        "faq_confidence": faq_result.get("confidence", 0.0),
        "model_used": model
    }


def main():
    if len(sys.argv) < 2:
        print(json.dumps({
            "error": 'Usage: python bakery_chat_openrouter.py "<message>" [\'[history JSON]\']'
        }))
        sys.exit(1)

    query = sys.argv[1]
    history = []
    if len(sys.argv) >= 3:
        try:
            history = json.loads(sys.argv[2])
        except json.JSONDecodeError:
            print(json.dumps({"error": "Invalid history JSON in second argument."}))
            sys.exit(1)

    result = chat(query, history)
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
