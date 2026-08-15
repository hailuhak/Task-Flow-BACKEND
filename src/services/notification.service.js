import prisma from "../lib/prisma.js";

export const createNotification = async (userId, type, message) => {
  return await prisma.notification.create({
    data: {
      userId: Number(userId),
      type, // TASK_ASSIGNED, TASK_UPDATED, COMMENT_ADDED, DEADLINE_APPROACHING
      message,
    },
  });
};

export const getUserNotifications = async (userId) => {
  return await prisma.notification.findMany({
    where: { userId: Number(userId) },
    orderBy: { createdAt: "desc" },
  });
};

export const markAsRead = async (notificationId, userId) => {
  return await prisma.notification.updateMany({
    where: { id: Number(notificationId), userId: Number(userId) },
    data: { isRead: true },
  });
};