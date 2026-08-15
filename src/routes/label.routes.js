import express from "express";
import { createLabel, getWorkspaceLabels, attachLabel } from "../controllers/label.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();
router.use(authMiddleware);

router.post("/", createLabel);
router.get("/workspace/:workspaceId", getWorkspaceLabels);
router.post("/attach", attachLabel);

export default router;