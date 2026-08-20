// src/routes/workspace.routes.js
import express from "express";
import { 
   getWorkspaces, 
   createWorkspace, 
   addWorkspaceMember 
} from "../controllers/workspace.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { 
   requireWorkspaceMember, 
   requireWorkspaceRole 
} from "../middleware/workspace.middleware.js";

const router = express.Router();

router.use(authMiddleware);

// GET /api/workspaces - Fetch all workspaces for the authenticated user
router.get("/", getWorkspaces);

// POST /api/workspaces - Create a new workspace
router.post("/", createWorkspace);

// Only OWNER or ADMIN can add members
router.post(
   "/:workspaceId/members",
   requireWorkspaceMember,
   requireWorkspaceRole("OWNER", "ADMIN"),
   addWorkspaceMember
);

export default router;