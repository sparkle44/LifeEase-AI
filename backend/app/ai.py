import os
from pathlib import Path
from typing import Any

import httpx
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434").rstrip("/")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "gemma3:1b")


async def model_status() -> dict[str, Any]:
    try:
        async with httpx.AsyncClient(timeout=4) as client:
            response = await client.get(f"{OLLAMA_BASE_URL}/api/tags")
            response.raise_for_status()
            models = response.json().get("models", [])
    except (httpx.HTTPError, ValueError):
        return {
            "connected": False,
            "model_available": False,
            "model": OLLAMA_MODEL,
            "message": "Ollama is not reachable. Start Ollama and keep it running locally.",
        }

    available = any(model.get("name") == OLLAMA_MODEL for model in models)
    return {
        "connected": True,
        "model_available": available,
        "model": OLLAMA_MODEL,
        "message": "Gemma is ready." if available else f"{OLLAMA_MODEL} is not installed. Run: ollama pull {OLLAMA_MODEL}",
    }


async def generate(messages: list[dict[str, str]], system: str | None = None) -> str:
    status = await model_status()
    if not status["connected"]:
        raise RuntimeError(status["message"])
    if not status["model_available"]:
        raise RuntimeError(status["message"])

    conversation = []
    if system:
        conversation.append({"role": "system", "content": system})
    conversation.extend(messages)
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(120, connect=5)) as client:
            response = await client.post(
                f"{OLLAMA_BASE_URL}/api/chat",
                json={"model": OLLAMA_MODEL, "messages": conversation, "stream": False},
            )
            response.raise_for_status()
            content = response.json().get("message", {}).get("content", "").strip()
            if not content:
                raise RuntimeError("The local model returned an empty response.")
            return content
    except httpx.TimeoutException as exc:
        raise RuntimeError("The local model took too long to respond. Try a shorter prompt.") from exc
    except httpx.HTTPError as exc:
        raise RuntimeError("Could not get a response from Ollama. Check the local service and model.") from exc
