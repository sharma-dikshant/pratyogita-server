import io
import json
import re
import logging

import google.generativeai as genai
from pypdf import PdfReader

from app.config import GEMINI_API_KEY
from app.models import MCQQuestion, MCQOption

logger = logging.getLogger(__name__)

# Configure Gemini client once at import time
genai.configure(api_key=GEMINI_API_KEY)
_model = genai.GenerativeModel("gemini-1.5-flash")


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """Extract plain text from a PDF file given its raw bytes."""
    reader = PdfReader(io.BytesIO(pdf_bytes))
    text_parts = [page.extract_text() or "" for page in reader.pages]
    return "\n".join(text_parts).strip()


def _build_prompt(text: str, num_questions: int) -> str:
    return f"""
You are an expert quiz creator. Based on the content below, generate exactly {num_questions} multiple-choice questions (MCQs).

Rules:
- Each question must have exactly 4 options labeled "a", "b", "c", and "d".
- The correct_option field must be one of: "a", "b", "c", or "d".
- Questions must be based strictly on the provided content.
- Return ONLY valid JSON in the exact structure shown below — no extra text, no markdown fences.

Required JSON structure:
{{
  "questions": [
    {{
      "question": "Question text here?",
      "options": [
        {{"id": "a", "text": "Option A text"}},
        {{"id": "b", "text": "Option B text"}},
        {{"id": "c", "text": "Option C text"}},
        {{"id": "d", "text": "Option D text"}}
      ],
      "correct_option": "a"
    }}
  ]
}}

Content:
\"\"\"
{text}
\"\"\"
"""


def _parse_gemini_response(raw: str) -> list[MCQQuestion]:
    """
    Parse Gemini's response text into a list of MCQQuestion objects.
    Strips markdown code fences if present before parsing JSON.
    """
    # Remove ```json ... ``` or ``` ... ``` wrappers Gemini sometimes adds
    cleaned = re.sub(r"^```(?:json)?\s*", "", raw.strip(), flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned.strip())

    data = json.loads(cleaned)
    questions: list[MCQQuestion] = []

    for item in data.get("questions", []):
        options = [MCQOption(id=opt["id"], text=opt["text"]) for opt in item["options"]]
        questions.append(
            MCQQuestion(
                question=item["question"],
                options=options,
                correct_option=item["correct_option"],
            )
        )

    return questions


async def generate_mcqs(pdf_bytes: bytes, num_questions: int) -> list[MCQQuestion]:
    """
    Full pipeline: extract text from PDF → prompt Gemini → parse & return MCQs.
    """
    text = extract_text_from_pdf(pdf_bytes)

    if not text:
        raise ValueError("Could not extract any text from the provided PDF.")

    prompt = _build_prompt(text, num_questions)

    logger.info("Sending request to Gemini for %d MCQ(s)...", num_questions)
    response = await _model.generate_content_async(prompt)
    raw_text: str = response.text

    logger.debug("Raw Gemini response: %s", raw_text)

    return _parse_gemini_response(raw_text)
