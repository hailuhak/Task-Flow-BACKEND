import prisma from "../lib/prisma.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// ==========================================
// CREATE ATTACHMENT
// ==========================================
export const createAttachment = async (taskId, userId, fileData) => {
  const tId = Number(taskId);
  const uId = Number(userId);

  const { fileName, fileUrl, fileType, fileSize } = fileData;

  if (!fileName || !fileUrl) {
    throw createError("fileName and fileUrl are required", 400);
  }

  // 1. Verify task exists
  const task = await prisma.task.findUnique({
    where: { id: tId },
  });

  if (!task) {
    throw createError("Task not found", 404);
  }

  // 2. Create attachment record
  return await prisma.taskAttachment.create({
    data: {
      fileName: fileName.trim(),
      fileUrl: fileUrl.trim(),
      fileType: fileType ? fileType.trim() : null,
      fileSize: fileSize ? Number(fileSize) : null,
      taskId: tId,
      userId: uId,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

// ==========================================
// GET ATTACHMENTS FOR A TASK
// ==========================================
export const getTaskAttachments = async (taskId) => {
  const tId = Number(taskId);

  if (isNaN(tId)) {
    throw createError("Invalid task ID", 400);
  }

  return await prisma.taskAttachment.findMany({
    where: { taskId: tId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};

// ==========================================
// DELETE ATTACHMENT
// ==========================================
export const deleteAttachment = async (attachmentId, userId) => {
  const aId = Number(attachmentId);
  const uId = Number(userId);

  const attachment = await prisma.taskAttachment.findUnique({
    where: { id: aId },
  });

  if (!attachment) {
    throw createError("Attachment not found", 404);
  }

  // Only the uploader can delete their attachment
  if (attachment.userId !== uId) {
    throw createError("You are not authorized to delete this attachment", 403);
  }

  await prisma.taskAttachment.delete({
    where: { id: aId },
  });

  return { message: "Attachment deleted successfully" };
};