from pydantic import BaseModel
from typing import List


class MCQOption(BaseModel):
    id: str          # "a", "b", "c", "d"
    text: str


class MCQQuestion(BaseModel):
    question: str
    options: List[MCQOption]
    correct_option: str   # matches an MCQOption.id


class MCQResponse(BaseModel):
    questions: List[MCQQuestion]


class HealthResponse(BaseModel):
    status: str
    message: str
