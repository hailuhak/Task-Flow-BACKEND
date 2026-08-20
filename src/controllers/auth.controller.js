import {
  registerUser,
  loginUser,
  rotateRefreshToken,
  logoutUser,
} from "../services/auth.service.js";
import prisma from "../lib/prisma.js";

// Cookie security configuration
const COOKIE_OPTIONS = {
  httpOnly: true, // Prevents XSS attacks (client JavaScript cannot access)
  secure: process.env.NODE_ENV === "production", // Transmit over HTTPS only in production
  // FIX: Use 'lax' in development so the cookie passes between localhost ports (3000 -> 5001)
  sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax", 
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
};

// ==========================================
// REGISTER
// ==========================================
export const register = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await registerUser(req.body);

    // Set Refresh Token in HttpOnly cookie
    res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user,
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// LOGIN
// ==========================================
export const login = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await loginUser(req.body);

    // Set Refresh Token in HttpOnly cookie
    res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user,
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// REFRESH TOKEN
// ==========================================
export const refreshToken = async (req, res, next) => {
  try {
    // Extract refresh token from cookie or body fallback
    const rawRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!rawRefreshToken) {
      res.clearCookie("refreshToken", COOKIE_OPTIONS);
      const error = new Error("No refresh token provided");
      error.statusCode = 401;
      throw error;
    }

    const { accessToken, refreshToken: newRefreshToken } =
      await rotateRefreshToken(rawRefreshToken);

    // Set updated rotated Refresh Token cookie
    res.cookie("refreshToken", newRefreshToken, COOKIE_OPTIONS);

    return res.status(200).json({
      success: true,
      accessToken,
    });
  } catch (error) {
    // Clear the invalid/expired cookie so the browser stops spamming it
    res.clearCookie("refreshToken", COOKIE_OPTIONS);
    next(error);
  }
};

// ==========================================
// LOGOUT
// ==========================================
export const logout = async (req, res, next) => {
  try {
    const rawRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (rawRefreshToken) {
      // Revoke refresh token from database
      await logoutUser(rawRefreshToken);
    }

    // Clear client-side cookie
    res.clearCookie("refreshToken", COOKIE_OPTIONS);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    res.clearCookie("refreshToken", COOKIE_OPTIONS);
    next(error);
  }
};

// ==========================================
// GET CURRENT USER SESSION (ME)
// ==========================================
export const me = async (req, res, next) => {
  try {
    // req.user is populated by authMiddleware
    const userId = req.user?.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE USER PROFILE
// ==========================================
export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const { name } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { name: name.trim() },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      user: updatedUser,
      message: "Profile updated successfully",
    });
  } catch (error) {
    next(error);
  }
};