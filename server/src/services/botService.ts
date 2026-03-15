import axios from "axios";
import FormData from "form-data";
import env from "../config/env";
import { BotGenerateResponse, MCQQuestion } from "../types";

/**
 * Sends the PDF buffer to the FastAPI bot's /mcq/generate endpoint
 * and returns the generated MCQ questions.
 */
export const generateMCQsFromBot = async (
  pdfBuffer: Buffer,
  filename: string,
  numQuestions: number
): Promise<MCQQuestion[]> => {
  const form = new FormData();
  form.append("file", pdfBuffer, {
    filename,
    contentType: "application/pdf",
  });
  form.append("num_questions", String(numQuestions));

  const response = await axios.post<BotGenerateResponse>(
    `${env.BOT_BASE_URL}/mcq/generate`,
    form,
    {
      headers: form.getHeaders(),
      // Give Gemini enough time to respond for larger PDFs
      timeout: 120_000,
    }
  );

  return response.data.questions;
};
