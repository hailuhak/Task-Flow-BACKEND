import prisma from "../lib/prisma.js";

export const requireWorkspaceMember = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        statusCode: 401,
        message: "Authentication required",
      });
    }

    // Fallback to support both req.user.id and req.user.userId
    const userId = Number(req.user.id || req.user.userId);
    const workspaceId = Number(req.params.workspaceId);

    // Validate both numeric IDs
    if (Number.isNaN(workspaceId) || Number.isNaN(userId)) {
      return res.status(400).json({
        statusCode: 400,
        message: "Valid user ID and workspace ID are required",
      });
    }

    // Query Prisma safely
    const member = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId,
          workspaceId,
        },
      },
    });

    if (!member) {
      return res.status(403).json({
        statusCode: 403,
        message: "You are not a member of this workspace",
      });
    }

    // Attach membership details for downstream handlers
    req.workspaceMember = member;

    next();
  } catch (error) {
    next(error);
  }
};

export const requireWorkspaceRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.workspaceMember) {
      return res.status(403).json({
        statusCode: 403,
        message: "Workspace membership required",
      });
    }

    const userRole = req.workspaceMember.role;

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        statusCode: 403,
        message: "You do not have permission to perform this action",
      });
    }

    next();
  };
};