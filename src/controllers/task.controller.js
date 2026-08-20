import {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} from "../services/task.service.js";


// ======================================================
// GET ALL TASKS
// ======================================================

export const getTasksController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const tasks = await getAllTasks(userId, req.query);
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};


// ======================================================
// GET ONE TASK
// ======================================================

export const getTaskController = async (req, res, next) => {
  try {

    const { id } = req.params;

    const userId = req.user.id;

    const result = await getTaskById(
      id,
      userId,
    );


    if (result.error) {

      return res.status(
        result.statusCode ||
        (result.error === "Task not found"
          ? 404
          : 400)
      ).json({
        message: result.error,
      });

    }


    res.status(200).json(result.task);

  } catch (error) {
    next(error);
  }
};


// ======================================================
// CREATE TASK
// ======================================================

export const createTaskController = async (
  req,
  res,
  next,
) => {
  try {

    const userId = req.user.id;

    const result = await createTask(
      req.body,
      userId,
    );


    if (result.error) {

      return res.status(
        result.statusCode || 400
      ).json({
        message: result.error,
      });

    }


    res.status(201).json(result.task);

  } catch (error) {
    next(error);
  }
};


// ======================================================
// UPDATE TASK
// ======================================================

export const updateTaskController = async (
  req,
  res,
  next,
) => {
  try {

    const { id } = req.params;

    const userId = req.user.id;

    const result = await updateTask(
      id,
      req.body,
      userId,
    );


    if (result.error) {

      return res.status(
        result.statusCode ||
        (result.error === "Task not found"
          ? 404
          : 400)
      ).json({
        message: result.error,
      });

    }


    res.status(200).json(result.task);

  } catch (error) {
    next(error);
  }
};


// ======================================================
// DELETE TASK
// ======================================================

export const deleteTaskController = async (
  req,
  res,
  next,
) => {
  try {

    const { id } = req.params;

    const userId = req.user.id;

    const result = await deleteTask(
      id,
      userId,
    );


    if (result.error) {

      return res.status(
        result.statusCode ||
        (result.error === "Task not found"
          ? 404
          : 400)
      ).json({
        message: result.error,
      });

    }


    res.status(200).json({
      message: "Task deleted successfully",
      task: result.task,
    });

  } catch (error) {
    next(error);
  }
};