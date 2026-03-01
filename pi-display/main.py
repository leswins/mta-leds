from __future__ import annotations

import os
import time
from typing import Any

import requests
from dotenv import load_dotenv

from render import MatrixRenderer


def env_int(name: str, default: int) -> int:
    raw = os.getenv(name, "").strip()
    if not raw:
        return default
    try:
        return int(raw)
    except ValueError:
        return default


def fetch_payload(api_url: str, api_token: str | None, timeout_seconds: int) -> dict[str, Any]:
    headers = {}
    if api_token:
        headers["Authorization"] = f"Bearer {api_token}"

    response = requests.get(api_url, headers=headers, timeout=timeout_seconds)
    response.raise_for_status()
    return response.json()


def main() -> None:
    load_dotenv()

    api_url = os.getenv("DISPLAY_API_URL", "").strip()
    if not api_url:
        raise RuntimeError("DISPLAY_API_URL is required")

    api_token = os.getenv("DISPLAY_API_TOKEN", "").strip() or None
    poll_seconds = env_int("POLL_SECONDS", 10)
    timeout_seconds = env_int("HTTP_TIMEOUT_SECONDS", 8)
    brightness = env_int("LED_BRIGHTNESS", 10)

    renderer = MatrixRenderer(brightness=brightness, rows=32, cols=64, chain_length=2)

    print("MTA LED renderer started")
    while True:
        try:
            payload = fetch_payload(api_url, api_token, timeout_seconds)
            renderer.render(payload)
        except Exception as exc:  # broad catch keeps service alive
            print(f"[warn] update failed: {exc}")
            renderer.render(
                {
                    "rows": [
                        {
                            "routeId": "?",
                            "directionLabel": "API",
                            "arrivalsMin": [],
                            "stationName": "Unavailable",
                            "status": "error",
                        },
                        {
                            "routeId": "?",
                            "directionLabel": "Retrying",
                            "arrivalsMin": [],
                            "stationName": "Unavailable",
                            "status": "error",
                        },
                    ]
                }
            )

        time.sleep(max(3, poll_seconds))


if __name__ == "__main__":
    main()
