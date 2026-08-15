import * as attachmentService from "../services/attachment.service.js";

export const addAttachment = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const userId = req.user.id || req.user.userId;

    const attachment = await attachmentService.createAttachment(
      taskId,
      userId,
      req.body
    );

    res.status(201).json({
      success: true,
      data: attachment,
    });
  } catch (error) {
    next(error);
  }
};

export const getAttachments = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const attachments = await attachmentService.getTaskAttachments(taskId);

    res.status(200).json({
      success: true,
      data: attachments,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAttachment = async (req, res, next) => {
  try {
    const { attachmentId } = req.params;
    const userId = req.user.id || req.user.userId;

    const result = await attachmentService.deleteAttachment(attachmentId, userId);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};