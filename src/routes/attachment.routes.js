import express from "express";
import {
  addAttachment,
  getAttachments,
  deleteAttachment,
} from "../controllers/attachment.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authMiddleware);

// POST /api/attachments/task/:taskId - Add an attachment to a task
router.post("/task/:taskId", addAttachment);

// GET /api/attachments/task/:taskId - Get all attachments for a task
router.get("/task/:taskId", getAttachments);

// DELETE /api/attachments/:attachmentId - Delete an attachment
router.delete("/:attachmentId", deleteAttachment);

export default router;