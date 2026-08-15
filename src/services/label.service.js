import prisma from "../lib/prisma.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const createLabel = async (workspaceId, name, color, userId) => {
  const wId = Number(workspaceId);

  // Check workspace membership
  const member = await prisma.workspaceMember.findUnique({
    where: { userId_workspaceId: { userId, workspaceId: wId } },
  });

  if (!member) throw createError("Not a member of this workspace", 403);

  return await prisma.label.create({
    data: { workspaceId: wId, name: name.trim(), color: color.trim() },
  });
};

export const getWorkspaceLabels = async (workspaceId, userId) => {
  const wId = Number(workspaceId);

  const member = await prisma.workspaceMember.findUnique({
    where: { userId_workspaceId: { userId, workspaceId: wId } },
  });

  if (!member) throw createError("Not a member of this workspace", 403);

  return await prisma.label.findMany({ where: { workspaceId: wId } });
};

export const attachLabelToTask = async (taskId, labelId) => {
  return await prisma.taskLabel.create({
    data: {
      taskId: Number(taskId),
      labelId: Number(labelId),
    },
  });
};