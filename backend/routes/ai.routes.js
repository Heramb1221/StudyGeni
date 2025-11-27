import express from "express";
import { generateQuizFromDescription, getFileSummary } from "../controller/ai.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/:id/summary", protectRoute, getFileSummary);
router.get("/:id/quiz", protectRoute, generateQuizFromDescription);

export default router;