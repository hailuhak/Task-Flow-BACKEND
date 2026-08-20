import prisma from "../lib/prisma.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const createProject = async (data, userId) => {
  const { name, description, workspaceId } = data;
  const numUserId = Number(userId);
  const numWorkspaceId = Number(workspaceId);

  if (!name || !workspaceId) {
    throw createError("Name and workspaceId are required", 400);
  }

  // Ensure user is in the workspace
  const member = await prisma.workspaceMember.findUnique({
    where: { userId_workspaceId: { userId: numUserId, workspaceId: numWorkspaceId } },
  });

  if (!member) throw createError("Not a workspace member", 403);

  return await prisma.project.create({
    data: {
      name: name.trim(),
      description: description ? description.trim() : null,
      workspaceId: numWorkspaceId,
    },
  });
};

export const getProjectsByWorkspace = async (workspaceId, userId) => {
  const numUserId = Number(userId);
  const numWorkspaceId = Number(workspaceId);

  const member = await prisma.workspaceMember.findUnique({
    where: { userId_workspaceId: { userId: numUserId, workspaceId: numWorkspaceId } },
  });

  if (!member) throw createError("Not a workspace member", 403);

  return await prisma.project.findMany({
    where: { workspaceId: numWorkspaceId },
    include: { _count: { select: { tasks: true } } },
  });
};