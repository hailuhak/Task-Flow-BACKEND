import express from "express";
import { getNotifications, markRead } from "../controllers/notification.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();
router.use(authMiddleware);

router.get("/", getNotifications);
router.patch("/:id/read", markRead);

export default router;