from fastapi import APIRouter, File, Form, UploadFile, HTTPException
from app.models import MCQResponse
from app.services.gemini_service import generate_mcqs

router = APIRouter(prefix="/mcq", tags=["MCQ"])


@router.post(
    "/generate",
    response_model=MCQResponse,
    summary="Generate MCQ questions from a PDF",
    description=(
        "Upload a PDF file and specify the number of MCQ questions to generate. "
        "The server extracts the text from the PDF, sends it to the Gemini model, "
        "and returns a structured list of multiple-choice questions with options and the correct answer."
    ),
)
async def generate_mcq(
    file: UploadFile = File(..., description="PDF file to extract content from"),
    num_questions: int = Form(..., ge=1, le=50, description="Number of MCQ questions to generate (1–50)"),
) -> MCQResponse:
    if file.content_type not in ("application/pdf",):
        raise HTTPException(
            status_code=400,
            detail="Invalid file type. Please upload a PDF file.",
        )

    pdf_bytes = await file.read()

    if not pdf_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    try:
        questions = await generate_mcqs(pdf_bytes, num_questions)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate MCQs: {str(exc)}",
        ) from exc

    return MCQResponse(questions=questions)
