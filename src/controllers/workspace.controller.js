import * as workspaceService from "../services/workspace.service.js";

export const getWorkspaces = async (req, res, next) => {
  try {
    const workspaces = await workspaceService.getUserWorkspaces(req.user.id);
    res.json({ success: true, data: workspaces });
  } catch (error) {
    next(error);
  }
};

export const createWorkspace = async (req, res, next) => {
  try {
    const workspace = await workspaceService.createWorkspace(req.body, req.user.id);
    res.status(201).json({ success: true, data: workspace });
  } catch (error) {
    next(error);
  }
};

export const addWorkspaceMember = async (req, res, next) => {
  try {
    const { workspaceId } = req.params;
    const { userId, role } = req.body;

    const member = await workspaceService.addMember(
      workspaceId,
      userId,
      role,
      req.user.id
    );
    res.status(201).json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
};