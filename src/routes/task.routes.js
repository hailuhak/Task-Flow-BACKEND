import express from "express";

import {
  getTasksController,
  getTaskController,
  createTaskController,
  updateTaskController,
  deleteTaskController,
} from "../controllers/task.controller.js";

import { authMiddleware } from "../middleware/auth.middleware.js";


const router = express.Router();


router.get(
  "/",
  authMiddleware,
  getTasksController
);


router.get(
  "/:id",
  authMiddleware,
  getTaskController
);


router.post(
  "/",
  authMiddleware,
  createTaskController
);


router.patch(
  "/:id",
  authMiddleware,
  updateTaskController
);


router.delete(
  "/:id",
  authMiddleware,
  deleteTaskController
);


export default router;