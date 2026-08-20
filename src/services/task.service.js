import prisma from "../lib/prisma.js";
import { createNotification } from "./notification.service.js";

// Small helper so we don't repeat ourselves
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const normalizeStatus = (status) => {
  if (!status || typeof status !== "string") return status;
  const s = status.toUpperCase().trim();
  if (s === "DONE" || s === "COMPLETED") return "COMPLETED";
  if (s === "PENDING" || s === "TODO") return "TODO";
  if (s === "IN PROGRESS" || s === "IN_PROGRESS") return "IN_PROGRESS";
  if (s === "IN REVIEW" || s === "IN_REVIEW") return "IN_REVIEW";
  if (s === "CANCELLED" || s === "CANCELED") return "CANCELLED";
  return s;
};

const VALID_STATUSES = [
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "COMPLETED",
  "CANCELLED",
];

const VALID_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];

// ======================================================
// GET ALL TASKS
// ======================================================

export const getAllTasks = async (userId, query = {}) => {
  const { workspaceId, projectId, status } = query;

  const where = {
    project: {
      workspace: {
        members: {
          some: {
            userId,
          },
        },
      },
    },
  };

  if (projectId) {
    where.projectId = Number(projectId);
  } else if (workspaceId) {
    where.project.workspaceId = Number(workspaceId);
  }

  if (status) {
    where.status = normalizeStatus(status);
  }

  return await prisma.task.findMany({
    where,
    include: {
      project: true,
      creator: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      assignee: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

// ======================================================
// GET ONE TASK
// ======================================================

export const getTaskById = async (id, userId) => {
  const task = await prisma.task.findFirst({
    where: {
      id: Number(id),

      project: {
        workspace: {
          members: {
            some: {
              userId,
            },
          },
        },
      },
    },

    include: {
      project: true,

      creator: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },

      assignee: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!task) {
    throw createError("Task not found", 404);
  }

  return { task };
};

// ======================================================
// CREATE TASK
// ======================================================

export const createTask = async (data, userId) => {
  const { title, status, priority, projectId, assigneeId } = data;
  const normalizedStatus = normalizeStatus(status);

  // ----------------------------------------------------
  // Validate title
  // ----------------------------------------------------

  if (!title || typeof title !== "string") {
    throw createError("Title is required", 400);
  }

  // ----------------------------------------------------
  // Validate status
  // ----------------------------------------------------

  if (!normalizedStatus || typeof normalizedStatus !== "string") {
    throw createError("Status is required", 400);
  }

  // ----------------------------------------------------
  // Validate priority
  // ----------------------------------------------------

  if (!priority || typeof priority !== "string") {
    throw createError("Priority is required", 400);
  }

  // ----------------------------------------------------
  // Validate project
  // ----------------------------------------------------

  if (!projectId) {
    throw createError("Project ID is required", 400);
  }

  // ----------------------------------------------------
  // Validate status value
  // ----------------------------------------------------

  if (!VALID_STATUSES.includes(normalizedStatus)) {
    throw createError("Invalid status", 400);
  }

  // ----------------------------------------------------
  // Validate priority value
  // ----------------------------------------------------

  if (!VALID_PRIORITIES.includes(priority)) {
    throw createError("Invalid priority", 400);
  }

  // ----------------------------------------------------
  // Find project
  // ----------------------------------------------------

  const project = await prisma.project.findUnique({
    where: {
      id: Number(projectId),
    },
  });

  if (!project) {
    throw createError("Project not found", 404);
  }

  // ----------------------------------------------------
  // Check workspace membership
  // ----------------------------------------------------

  const member = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId: project.workspaceId,
      },
    },
  });

  if (!member) {
    throw createError("You are not a member of this workspace", 403);
  }

  // ----------------------------------------------------
  // Create task
  // ----------------------------------------------------

  const task = await prisma.task.create({
    data: {
      title: title.trim(),
      status: normalizedStatus,
      priority,

      projectId: Number(projectId),

      creatorId: userId,

      assigneeId: assigneeId ? Number(assigneeId) : null,
    },
  });

  return { task };
};

// ======================================================
// UPDATE TASK
// ======================================================

export const updateTask = async (id, updates, userId) => {
  const taskId = Number(id);

  // ----------------------------------------------------
  // Find task + workspace
  // ----------------------------------------------------

  const existingTask = await prisma.task.findFirst({
    where: {
      id: taskId,

      project: {
        workspace: {
          members: {
            some: {
              userId,
            },
          },
        },
      },
    },

    include: {
      project: true,
    },
  });

  if (!existingTask) {
    throw createError("Task not found", 404);
  }

  // ----------------------------------------------------
  // Check task ownership
  // ----------------------------------------------------

  const member = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId: existingTask.project.workspaceId,
      },
    },
  });

  if (!member) {
    throw createError("You are not a member of this workspace", 403);
  }

  // ----------------------------------------------------
  // MEMBER can only update own tasks
  // ----------------------------------------------------

  if (member.role === "MEMBER" && existingTask.creatorId !== userId) {
    throw createError("You can only update your own tasks", 403);
  }

  const { title, status, priority } = updates;
  const normalizedStatus = status !== undefined ? normalizeStatus(status) : undefined;

  // ----------------------------------------------------
  // Validate title
  // ----------------------------------------------------

  if (title !== undefined) {
    if (typeof title !== "string" || title.trim() === "") {
      throw createError("Title cannot be empty", 400);
    }
  }

  // ----------------------------------------------------
  // Validate status
  // ----------------------------------------------------

  if (normalizedStatus !== undefined && !VALID_STATUSES.includes(normalizedStatus)) {
    throw createError("Invalid status", 400);
  }

  // ----------------------------------------------------
  // Validate priority
  // ----------------------------------------------------

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    throw createError("Invalid priority", 400);
  }

  // ----------------------------------------------------
  // Update task
  // ----------------------------------------------------

  const task = await prisma.task.update({
    where: {
      id: taskId,
    },

    data: {
      ...(title !== undefined && {
        title: title.trim(),
      }),

      ...(normalizedStatus !== undefined && {
        status: normalizedStatus,
      }),

      ...(priority !== undefined && {
        priority,
      }),
    },
  });

  return { task };
};

// ======================================================
// DELETE TASK
// ======================================================

export const deleteTask = async (id, userId) => {
  const taskId = Number(id);

  // ----------------------------------------------------
  // Find task
  // ----------------------------------------------------

  const existingTask = await prisma.task.findFirst({
    where: {
      id: taskId,

      project: {
        workspace: {
          members: {
            some: {
              userId,
            },
          },
        },
      },
    },

    include: {
      project: true,
    },
  });

  if (!existingTask) {
    throw createError("Task not found", 404);
  }

  // ----------------------------------------------------
  // Get workspace membership
  // ----------------------------------------------------

  const member = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId: existingTask.project.workspaceId,
      },
    },
  });

  if (!member) {
    throw createError("You are not a member of this workspace", 403);
  }

  // ----------------------------------------------------
  // Only OWNER and ADMIN can delete
  // ----------------------------------------------------

  if (member.role !== "OWNER" && member.role !== "ADMIN") {
    throw createError("You do not have permission to delete tasks", 403);
  }

  // ----------------------------------------------------
  // Delete
  // ----------------------------------------------------

  const task = await prisma.task.delete({
    where: {
      id: taskId,
    },
  });

  return { task };
};

export const assignTask = async (taskId, assigneeId, assignerId) => {
  const updatedTask = await prisma.task.update({
    where: { id: Number(taskId) },
    data: { assigneeId: Number(assigneeId) },
    include: { project: true },
  });

  // Automatically create a notification for the newly assigned user
  if (assigneeId && assigneeId !== assignerId) {
    await createNotification(
      assigneeId,
      "TASK_ASSIGNED",
      `You were assigned to task: "${updatedTask.title}"`
    );
  }

  return updatedTask;
};