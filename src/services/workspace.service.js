import prisma from "../lib/prisma.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// ======================================================
// GET USER WORKSPACES
// ======================================================
export const getUserWorkspaces = async (userId) => {
  const numericUserId = Number(userId);
  return await prisma.workspace.findMany({
    where: {
      members: {
        some: { userId: numericUserId },
      },
    },
    include: {
      members: {
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      },
      _count: {
        select: { projects: true },
      },
    },
  });
};

// ======================================================
// CREATE WORKSPACE
// ======================================================
// src/services/workspace.service.js

export const createWorkspace = async (data, userId) => {
  const { name, description } = data;
  const numericUserId = Number(userId);

  if (!name || typeof name !== "string" || name.trim() === "") {
    throw createError("Workspace name is required", 400);
  }

  // Create workspace with ownerId and owner membership record
  return await prisma.workspace.create({
    data: {
      name: name.trim(),
      description: description ? description.trim() : null,
      ownerId: numericUserId,
      members: {
        create: {
          userId: numericUserId,
          role: "OWNER",
        },
      },
    },
    include: {
      members: true,
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

// src/services/workspace.service.js

export const addMember = async (workspaceId, targetUserId, role, currentUserId) => {
  const wId = Number(workspaceId);
  const uId = Number(targetUserId);

  // Validate that both IDs are valid numbers
  if (isNaN(wId) || isNaN(uId)) {
    throw createError("Invalid workspace ID or user ID", 400);
  }

  // 1. Verify requester is OWNER or ADMIN
  const requester = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: { 
        userId: Number(currentUserId), 
        workspaceId: wId 
      },
    },
  });

  if (!requester || (requester.role !== "OWNER" && requester.role !== "ADMIN")) {
    throw createError("Only owners or admins can add members", 403);
  }

  // 2. Check if target user is already a member
  const existingMember = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: { 
        userId: uId, 
        workspaceId: wId 
      },
    },
  });

  if (existingMember) {
    throw createError("User is already a member of this workspace", 400);
  }

  // 3. Add new member
  return await prisma.workspaceMember.create({
    data: {
      workspaceId: wId,
      userId: uId,
      role: role || "MEMBER",
    },
  });
};