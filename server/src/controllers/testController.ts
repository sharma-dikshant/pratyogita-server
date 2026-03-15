import { Request, Response, NextFunction } from "express";
import { Test } from "../models/Test";
import { generateMCQsFromBot } from "../services/botService";
import path from "path";

// ── POST /api/tests ──────────────────────────────────────────────────────────

export const createTest = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: "PDF file is required." });
      return;
    }

    const numQuestions = parseInt(req.body.num_questions, 10);
    if (isNaN(numQuestions) || numQuestions < 1 || numQuestions > 50) {
      res.status(400).json({
        success: false,
        message: "num_questions must be a number between 1 and 50.",
      });
      return;
    }

    const originalName = req.file.originalname;
    const title = path.basename(originalName, path.extname(originalName));

    // Forward PDF to the FastAPI bot
    const questions = await generateMCQsFromBot(
      req.file.buffer,
      originalName,
      numQuestions
    );

    // Persist to MongoDB
    const test = await Test.create({
      title,
      pdf_filename: originalName,
      num_questions: numQuestions,
      questions,
    });

    res.status(201).json({ success: true, data: test });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/tests ───────────────────────────────────────────────────────────

export const getAllTests = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const tests = await Test.find()
      .select("-questions") // omit questions array in list view for brevity
      .sort({ created_at: -1 });

    res.json({ success: true, count: tests.length, data: tests });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/tests/:id ───────────────────────────────────────────────────────

export const getTestById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const test = await Test.findById(req.params.id);

    if (!test) {
      res.status(404).json({ success: false, message: "Test not found." });
      return;
    }

    res.json({ success: true, data: test });
  } catch (err) {
    next(err);
  }
};
