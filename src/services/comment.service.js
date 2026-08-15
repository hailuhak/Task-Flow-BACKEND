import prisma from "../lib/prisma.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const addComment = async (taskId, content, userId) => {
  if (!content || !content.trim()) throw createError("Comment content is required", 400);

  const task = await prisma.task.findUnique({
    where: { id: Number(taskId) },
    include: { project: true },
  });

  if (!task) throw createError("Task not found", 404);

  return await prisma.taskComment.create({
    data: {
      content: content.trim(),
      taskId: Number(taskId),
      userId,
    },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
};

export const getTaskComments = async (taskId) => {
  return await prisma.taskComment.findMany({
    where: { taskId: Number(taskId) },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: "asc" },
  });
};