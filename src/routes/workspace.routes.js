// src/routes/workspace.routes.js
import express from "express";
import { addWorkspaceMember } from "../controllers/workspace.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { 
  requireWorkspaceMember, 
  requireWorkspaceRole 
} from "../middleware/workspace.middleware.js";

const router = express.Router();

router.use(authMiddleware);

// Only OWNER or ADMIN can add members
router.post(
  "/:workspaceId/members",
  requireWorkspaceMember,
  requireWorkspaceRole("OWNER", "ADMIN"),
  addWorkspaceMember
);

export default router;