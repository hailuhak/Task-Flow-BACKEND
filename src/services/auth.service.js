import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import prisma from "../lib/prisma.js";

// Helper to standardise error handling
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Helper to hash raw tokens before DB storage
const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

// Helper to generate access and refresh token pair
const generateTokens = async (userId, email) => {
  // 1. Short-lived Access Token (15 minutes)
  const accessToken = jwt.sign(
    { userId, email },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  // 2. Cryptographically strong random string for Refresh Token
  const rawRefreshToken = crypto.randomBytes(40).toString("hex");
  const tokenHash = hashToken(rawRefreshToken);

  // 3. Expiration date (7 days from now)
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  // 4. Save hashed refresh token to database
  await prisma.refreshToken.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
    },
  });

  return { accessToken, refreshToken: rawRefreshToken };
};

// ==========================================
// REGISTER USER
// ==========================================

export const registerUser = async ({
  name,
  email,
  password,
  confirmPassword,
}) => {
  // 1. Check required fields
  if (!name || !email || !password || !confirmPassword) {
    throw createError(
      "Name, email, password and confirm password are required",
      400
    );
  }

  // 2. Clean input
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  // 3. Validate name
  if (cleanName.length < 2) {
    throw createError("Name must be at least 2 characters", 400);
  }

  // 4. Validate password length
  if (password.length < 8) {
    throw createError("Password must be at least 8 characters", 400);
  }

  // 5. Confirm password
  if (password !== confirmPassword) {
    throw createError("Passwords do not match", 400);
  }

  // 6. Check if email already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: cleanEmail },
  });

  if (existingUser) {
    throw createError("Email is already registered", 409);
  }

  // 7. Hash password
  const passwordHash = await bcrypt.hash(password, 12);

  // 8. Create user
  const user = await prisma.user.create({
    data: {
      name: cleanName,
      email: cleanEmail,
      passwordHash,
    },
  });

  // 9. Generate token pair
  const { accessToken, refreshToken } = await generateTokens(
    user.id,
    user.email
  );

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
    accessToken,
    refreshToken,
  };
};

// ==========================================
// LOGIN USER
// ==========================================

export const loginUser = async ({ email, password }) => {
  // 1. Check required fields
  if (!email || !password) {
    throw createError("Email and password are required", 400);
  }

  // 2. Clean email
  const cleanEmail = email.trim().toLowerCase();

  // 3. Find user
  const user = await prisma.user.findUnique({
    where: { email: cleanEmail },
  });

  // 4. User doesn't exist or wrong password (generic message prevents enumeration)
  if (!user) {
    throw createError("Invalid email or password", 401);
  }

  // 5. Compare password with stored hash
  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    throw createError("Invalid email or password", 401);
  }

  // 6. Generate token pair
  const { accessToken, refreshToken } = await generateTokens(
    user.id,
    user.email
  );

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    accessToken,
    refreshToken,
  };
};

// ==========================================
// ROTATE REFRESH TOKEN
// ==========================================

export const rotateRefreshToken = async (rawRefreshToken) => {
  if (!rawRefreshToken) {
    throw createError("Refresh token required", 401);
  }

  const tokenHash = hashToken(rawRefreshToken);

  // 1. Find token in database
  const storedToken = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  // 2. Validate token existence and expiration
  if (!storedToken || storedToken.expiresAt < new Date()) {
    if (storedToken) {
      await prisma.refreshToken.delete({ where: { id: storedToken.id } });
    }
    throw createError("Invalid or expired refresh token", 401);
  }

  // 3. Delete old refresh token (Rotation)
  await prisma.refreshToken.delete({
    where: { id: storedToken.id },
  });

  // 4. Generate new pair
  return await generateTokens(storedToken.user.id, storedToken.user.email);
};

// ==========================================
// LOGOUT USER (REVOKE REFRESH TOKEN)
// ==========================================

export const logoutUser = async (rawRefreshToken) => {
  if (!rawRefreshToken) return;

  const tokenHash = hashToken(rawRefreshToken);

  // Remove refresh token from database to prevent further access
  await prisma.refreshToken.deleteMany({
    where: { tokenHash },
  });
};