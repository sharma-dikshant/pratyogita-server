from fastapi import APIRouter
from app.models import HealthResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse, summary="Health check")
async def health_check() -> HealthResponse:
    """Returns the health status of the server."""
    return HealthResponse(status="ok", message="Server is running healthy.")
