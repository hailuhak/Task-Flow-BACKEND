import * as projectService from "../services/project.service.js";

export const createProject = async (req, res, next) => {
  try {
    const project = await projectService.createProject(req.body, req.user.id);
    res.status(201).json({ success: true, project, data: project });
  } catch (err) { next(err); }
};

export const getProjects = async (req, res, next) => {
  try {
    const projects = await projectService.getProjectsByWorkspace(req.params.workspaceId, req.user.id);
    res.json({ success: true, projects, data: projects });
  } catch (err) { next(err); }
};