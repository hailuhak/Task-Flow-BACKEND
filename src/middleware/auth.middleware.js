import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
  try {
    // 1. Verify server environment configuration
    if (!process.env.JWT_SECRET) {
      console.error("JWT Auth Error: JWT_SECRET environment variable is missing.");
      return res.status(500).json({
        statusCode: 500,
        message: "Internal server error",
      });
    }

    // 2. Validate Authorization header format
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        statusCode: 401,
        message: "Authentication required or invalid token format",
      });
    }

    // 3. Extract token string
    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({
        statusCode: 401,
        message: "Access token missing",
      });
    }

    // 4. Verify token signature
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 5. Attach decoded user (supports 'id', 'userId', or 'sub' payload properties)
    req.user = {
      id: decoded.id || decoded.userId || decoded.sub,
      email: decoded.email,
    };

    next();
  } catch (error) {
    // Log exact error to server terminal for debugging
    console.error("JWT Verification Failure:", error.message);

    return res.status(401).json({
      statusCode: 401,
      message: "Invalid or expired token",
    });
  }
};