import express from "express";
import { addComment, getComments } from "../controllers/comment.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();
router.use(authMiddleware);

router.post("/task/:taskId", addComment);
router.get("/task/:taskId", getComments);

export default router;