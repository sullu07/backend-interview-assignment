import { Request, Response } from "express";
import { Task } from "../models/Task";
import { SyncQueue } from "../models/SyncQueue";



export class TaskController {
  // ✅ Create Task
  static async createTask(req: Request, res: Response) {
    try {
      console.log("📥 Incoming data:", req.body);

      const task = await Task.create(req.body);
      console.log("✅ Task created:", task);

      // Add to sync queue
      await SyncQueue.create({
        operation: "create",
        taskId: task._id.toString(),
        taskData: task,
      });

      res.status(201).json(task);
    } catch (error) {
      console.error("❌ Error creating task:", error);
      res.status(500).json({ error: "Failed to create task" });
    }
  }
  static async getAllTasks(req: Request, res: Response) {
    console.log("📥 Incoming GET /api/tasks request"); // Add this

    try {
      const tasks = await Task.find();
      console.log("✅ Tasks fetched:", tasks.length);
      res.status(200).json(tasks);
    } catch (error) {
      console.error("❌ Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  }

  // ✅ Get Single Task
  static async getTaskById(req: Request, res: Response) {
    try {
      const task = await Task.findById(req.params.id);
      if (!task) return res.status(404).json({ error: "Task not found" });
      res.json(task);
    } catch (error) {
      console.error("❌ Error fetching single task:", error);
      res.status(500).json({ error: "Failed to fetch task" });
    }
  }

  // ✅ Update Task
  static async updateTask(req: Request, res: Response) {
    try {
      const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
      });
      if (!task) return res.status(404).json({ error: "Task not found" });

      await SyncQueue.create({
        operation: "update",
        taskId: task._id.toString(),
        taskData: task,
      });

      res.json(task);
    } catch (error) {
      console.error("❌ Error updating task:", error);
      res.status(500).json({ error: "Failed to update task" });
    }
  }

  // ✅ Soft Delete Task
  static async deleteTask(req: Request, res: Response) {
    try {
      const task = await Task.findByIdAndUpdate(
        req.params.id,
        { is_deleted: true },
        { new: true }
      );
      if (!task) return res.status(404).json({ error: "Task not found" });

      await SyncQueue.create({
        operation: "delete",
        taskId: task._id.toString(),
        taskData: task,
      });

      res.json({ message: "Task deleted successfully" });
    } catch (error) {
      console.error("❌ Error deleting task:", error);
      res.status(500).json({ error: "Failed to delete task" });
    }
  }
}
