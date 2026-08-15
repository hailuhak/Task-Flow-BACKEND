import {
  registerUser,
  loginUser,
  rotateRefreshToken,
  logoutUser,
} from "../services/auth.service.js";

// Cookie security configuration
const COOKIE_OPTIONS = {
  httpOnly: true, // Prevents XSS attacks (client JavaScript cannot access)
  secure: process.env.NODE_ENV === "production", // Transmit over HTTPS only in production
  sameSite: "strict", // Protects against CSRF attacks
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
    const rawRefreshToken = req.cookies?.refreshToken || req.body.refreshToken;

    const { accessToken, refreshToken: newRefreshToken } =
      await rotateRefreshToken(rawRefreshToken);

    // Set updated rotated Refresh Token cookie
    res.cookie("refreshToken", newRefreshToken, COOKIE_OPTIONS);

    return res.status(200).json({
      success: true,
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// LOGOUT
// ==========================================
export const logout = async (req, res, next) => {
  try {
    const rawRefreshToken = req.cookies?.refreshToken || req.body.refreshToken;

    // Revoke refresh token from database
    await logoutUser(rawRefreshToken);

    // Clear client-side cookie
    res.clearCookie("refreshToken", COOKIE_OPTIONS);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};