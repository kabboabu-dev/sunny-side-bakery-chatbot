"""
Example tool — replace with real implementation.
All tools should:
  - Load credentials from .env (never hardcode secrets)
  - Accept inputs via argparse or direct function call
  - Print clear output or return structured data
  - Exit with non-zero code on failure
"""

import os
from dotenv import load_dotenv

load_dotenv()


def run():
    # Replace with actual logic
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise EnvironmentError("ANTHROPIC_API_KEY not set in .env")
    print("Tool executed successfully.")


if __name__ == "__main__":
    run()
