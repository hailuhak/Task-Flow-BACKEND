import express from "express";
import { createProject, getProjects } from "../controllers/project.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();
router.use(authMiddleware);

router.post("/", createProject);
router.get("/workspace/:workspaceId", getProjects);

export default router;