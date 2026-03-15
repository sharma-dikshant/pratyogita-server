import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import health, mcq

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)

app = FastAPI(
    title="Pratyogita Bot API",
    description=(
        "A FastAPI server that uses Google Gemini to generate MCQ questions "
        "from uploaded PDF documents."
    ),
    version="1.0.0",
)

# ---------------------------------------------------------------------------
# CORS — adjust origins as needed for your frontend
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Routers
# ---------------------------------------------------------------------------
app.include_router(health.router)
app.include_router(mcq.router)


@app.get("/", include_in_schema=False)
async def root():
    return {"message": "Pratyogita Bot API is running. Visit /docs for the API reference."}
