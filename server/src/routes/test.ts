import { Router } from "express";
import multer from "multer";
import {
  createTest,
  getAllTests,
  getTestById,
} from "../controllers/testController";

const router = Router();

// Store file in memory so we can forward the buffer directly to the bot
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB max
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed."));
    }
  },
});

/**
 * POST /api/tests
 * Body: multipart/form-data
 *   - file         (PDF)
 *   - num_questions (number, 1–50)
 */
router.post("/", upload.single("file"), createTest);

/** GET /api/tests — list all tests (questions omitted) */
router.get("/", getAllTests);

/** GET /api/tests/:id — full test with questions */
router.get("/:id", getTestById);

export default router;
