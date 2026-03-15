import { Schema, model, Document } from "mongoose";
import { MCQOption, MCQQuestion } from "../types";

// ── Sub-schemas ─────────────────────────────────────────────────────────────

const MCQOptionSchema = new Schema<MCQOption>(
  {
    id: { type: String, required: true },
    text: { type: String, required: true },
  },
  { _id: false }
);

const MCQQuestionSchema = new Schema<MCQQuestion>(
  {
    question: { type: String, required: true },
    options: { type: [MCQOptionSchema], required: true },
    correct_option: { type: String, required: true },
  },
  { _id: false }
);

// ── Main Test document ───────────────────────────────────────────────────────

export interface ITest extends Document {
  title: string;           // derived from the uploaded PDF filename
  pdf_filename: string;    // original PDF filename
  num_questions: number;
  questions: MCQQuestion[];
  created_at: Date;
}

const TestSchema = new Schema<ITest>(
  {
    title: { type: String, required: true },
    pdf_filename: { type: String, required: true },
    num_questions: { type: Number, required: true },
    questions: { type: [MCQQuestionSchema], required: true },
    created_at: { type: Date, default: () => new Date() },
  },
  { timestamps: false, versionKey: false }
);

export const Test = model<ITest>("Test", TestSchema);
