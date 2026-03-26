import express from "express";
import { reviewCode } from "../controllers/reviewController.js";

const router = express.Router();

// POST /api/review
router.post("/", reviewCode);

export default router;