import * as commentService from "../services/comment.service.js";

export const addComment = async (req, res, next) => {
  try {
    const comment = await commentService.addComment(req.params.taskId, req.body.content, req.user.id);
    res.status(201).json({ success: true, data: comment });
  } catch (err) { next(err); }
};

export const getComments = async (req, res, next) => {
  try {
    const comments = await commentService.getTaskComments(req.params.taskId);
    res.json({ success: true, data: comments });
  } catch (err) { next(err); }
};