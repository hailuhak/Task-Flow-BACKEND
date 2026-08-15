import * as notificationService from "../services/notification.service.js";

export const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user.userId;
    const notifications = await notificationService.getUserNotifications(userId);
    res.json({ success: true, data: notifications });
  } catch (err) { next(err); }
};

export const markRead = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user.userId;
    await notificationService.markAsRead(req.params.id, userId);
    res.json({ success: true, message: "Notification marked as read" });
  } catch (err) { next(err); }
};
