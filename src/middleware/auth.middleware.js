import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
  try {
    // 1. Get Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        statusCode: 401,
        message: "Authentication required",
      });
    }

    // 2. Check Bearer format
    const parts = authHeader.split(" ");

    if (parts.length !== 2 || parts[0] !== "Bearer") {
      return res.status(401).json({
        statusCode: 401,
        message: "Invalid authorization format",
      });
    }

    const token = parts[1];

    // 3. Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // 4. Store authenticated user information
    req.user = {
      id: decoded.userId,
      email: decoded.email,
    };

    // 5. Continue
    next();
  } catch (error) {
    return res.status(401).json({
      statusCode: 401,
      message: "Invalid or expired token",
    });
  }
};