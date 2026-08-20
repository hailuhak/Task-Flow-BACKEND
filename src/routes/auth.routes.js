import express from "express";
import { register, login, refreshToken, logout, me, updateProfile } from "../controllers/auth.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refreshToken);
router.post("/logout", logout);
router.get("/me", authMiddleware, me);
router.patch("/profile", authMiddleware, updateProfile);

export default router;