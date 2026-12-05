from collections import defaultdict, deque
from time import monotonic

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

from .. import ai as ai_service

router = APIRouter(prefix="/api/ai", tags=["AI"])
requests_by_client: dict[str, deque[float]] = defaultdict(deque)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=8000)
    history: list[dict[str, str]] = Field(default_factory=list, max_length=12)


class GenerateRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=8000)
    context: str | None = Field(default=None, max_length=12000)
    mode: str = Field(default="helpful assistant", max_length=80)


def check_rate_limit(request: Request):
    client = request.client.host if request.client else "unknown"
    now = monotonic()
    events = requests_by_client[client]
    while events and now - events[0] > 60:
        events.popleft()
    if len(events) >= 20:
        raise HTTPException(status_code=429, detail="AI request limit reached. Try again in a minute.")
    events.append(now)


@router.get("/status")
async def status():
    return await ai_service.model_status()


@router.post("/chat")
async def chat(payload: ChatRequest, request: Request):
    check_rate_limit(request)
    history = []
    for item in payload.history:
        role = item.get("role")
        content = item.get("content", "")
        if role in {"user", "assistant"} and isinstance(content, str) and content:
            history.append({"role": role, "content": content[:8000]})
    try:
        answer = await ai_service.generate(
            history + [{"role": "user", "content": payload.message}],
            "You are LifeEase AI, a helpful assistant. Be clear, accurate, and concise. Support English and Urdu.",
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return {"response": answer}


@router.post("/generate")
async def generate(payload: GenerateRequest, request: Request):
    check_rate_limit(request)
    prompt = payload.prompt
    if payload.context:
        prompt += f"\n\nReference material:\n{payload.context}"
    try:
        answer = await ai_service.generate(
            [{"role": "user", "content": prompt}],
            f"You are LifeEase AI, a {payload.mode}. Make the output practical and well-structured.",
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return {"response": answer}
