import * as labelService from "../services/label.service.js";

export const createLabel = async (req, res, next) => {
  try {
    const { workspaceId, name, color } = req.body;
    const userId = req.user.id || req.user.userId;
    const label = await labelService.createLabel(workspaceId, name, color, userId);
    res.status(201).json({ success: true, data: label });
  } catch (err) { next(err); }
};

export const getWorkspaceLabels = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user.userId;
    const labels = await labelService.getWorkspaceLabels(req.params.workspaceId, userId);
    res.json({ success: true, data: labels });
  } catch (err) { next(err); }
};

export const attachLabel = async (req, res, next) => {
  try {
    const { taskId, labelId } = req.body;
    const taskLabel = await labelService.attachLabelToTask(taskId, labelId);
    res.status(201).json({ success: true, data: taskLabel });
  } catch (err) { next(err); }
};